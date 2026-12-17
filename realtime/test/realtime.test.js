// Runs against a throwaway database on your local MongoDB, never RoomRental.
import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { io as connect } from "socket.io-client";

Object.assign(process.env, { ACCESS_TOKEN_SECRET: "test-access", REALTIME_SECRET: "test-realtime" });
const { createApp } = await import("../src/app.js");
const { Booking, Conversation, Message, Property, User } = await import("../src/models.js");

const { server, io } = createApp();
const sockets = [];
let base, owner, tenant, stranger, flat;

const open = async (user, options = {}) => {
  const token = options.token ?? jwt.sign({ _id: user._id }, "test-access", { expiresIn: options.expiresIn ?? "1h" });
  const socket = connect(base, { transports: ["websocket"], forceNew: true, reconnection: false, auth: { token } });
  sockets.push(socket);
  await Promise.race([
    once(socket, "connect"),
    once(socket, "connect_error").then(([error]) => Promise.reject(error)),
  ]);
  return socket;
};
const ask = (socket, event, payload = {}) => socket.timeout(3000).emitWithAck(event, payload);
const send = (socket, conversationId, text, clientId = crypto.randomUUID()) =>
  ask(socket, "message:send", { conversationId, text, clientId });
const openChat = async (socket, payload) => (await ask(socket, "conversation:open", payload)).data;

before(async () => {
  await mongoose.connect(process.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27017", {
    dbName: `RoomRental_test_rt_${process.pid}_${Date.now()}`,
    serverSelectionTimeoutMS: 5000,
  });
  await Promise.all([Conversation.init(), Message.init()]);
  [owner, tenant, stranger] = await User.create([{ fullName: "Olive" }, { fullName: "Tara" }, { fullName: "Sam" }], { ordered: true });
  flat = await Property.create({ title: "Flat", status: "active", owner: owner._id, images: [{ url: "https://img.test/a.jpg" }] });
  server.listen(0);
  await once(server, "listening");
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  sockets.forEach((socket) => socket.disconnect());
  await io.close();
  if (mongoose.connection.name?.startsWith("RoomRental_test_")) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test("only signed-in users can connect, and only until their token expires", async () => {
  await assert.rejects(open(tenant, { token: "nonsense" }), /Unauthorized/);
  await assert.rejects(open({ _id: new mongoose.Types.ObjectId() }), /Unauthorized/);
  const socket = await open(tenant, { expiresIn: "2s" });
  const [reason] = await once(socket, "disconnect");
  assert.equal(reason, "io server disconnect");
});

test("a long-lived token is not cut off early", async () => {
  const socket = await open(tenant, { expiresIn: "60d" });
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(socket.connected, true);
});

test("a notification reaches every tab of one user and nobody else", async () => {
  const [tab1, tab2, other] = [await open(owner), await open(owner), await open(stranger)];
  let leaked = false;
  other.on("notification", () => (leaked = true));
  const received = Promise.all([once(tab1, "notification"), once(tab2, "notification")]);

  const notify = (secret) =>
    fetch(`${base}/internal/notify`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}` },
      body: JSON.stringify({ userId: owner.id, notification: { title: "New booking request" } }),
    });
  assert.equal((await notify("wrong")).status, 401);
  assert.equal((await notify("test-realtime")).status, 204);

  for (const [notification] of await received) assert.equal(notification.title, "New booking request");
  assert.equal(leaked, false);
});

test("a tenant and an owner can chat live", async () => {
  const [t, o] = [await open(tenant), await open(owner)];
  const chat = await openChat(t, { propertyId: flat.id });
  assert.equal(chat.other.fullName, "Olive");
  assert.deepEqual((await ask(o, "conversation:list")).data, [], "an empty chat stays hidden from the owner");

  const atOwner = once(o, "message:new");
  assert.equal((await send(t, chat._id, "  Is it free?  ")).data.text, "Is it free?");
  const [{ message, conversation }] = await atOwner;
  assert.equal(message.text, "Is it free?");
  assert.equal(conversation.other.fullName, "Tara");
  assert.equal(conversation.unread, 1);

  const seen = once(t, "conversation:updated");
  await ask(o, "conversation:read", { conversationId: chat._id });
  assert.equal((await seen)[0].seenByOther, true);

  const atTenant = once(t, "message:new");
  await send(o, chat._id, "Yes!");
  assert.equal((await atTenant)[0].message.text, "Yes!");
  const { data } = await ask(t, "message:list", { conversationId: chat._id });
  assert.deepEqual(data.messages.map((m) => m.text), ["Is it free?", "Yes!"]);
});

test("nobody else can read or write in a chat", async () => {
  const [t, s] = [await open(tenant), await open(stranger)];
  const { _id } = await openChat(t, { propertyId: flat.id });
  for (const answer of [
    await ask(s, "message:list", { conversationId: _id }),
    await send(s, _id, "hi"),
    await ask(s, "conversation:read", { conversationId: _id }),
    await ask(s, "message:list", { conversationId: { $ne: null } }),
  ]) assert.equal(answer.ok, false);
  assert.deepEqual((await ask(s, "conversation:list")).data, []);
});

test("an owner can only start a chat with someone who has booked", async () => {
  const o = await open(owner);
  const payload = { propertyId: flat.id, tenantId: stranger.id };
  assert.equal((await ask(o, "conversation:open", payload)).ok, false);
  await Booking.create({ property: flat._id, tenant: stranger._id });
  assert.equal((await ask(o, "conversation:open", payload)).data.other.fullName, "Sam");
});

test("sending the same message again does not post it twice", async () => {
  const t = await open(tenant);
  const { _id } = await openChat(t, { propertyId: flat.id });
  const first = await send(t, _id, "Once", "same-id");
  const again = await send(t, _id, "Once", "same-id");
  assert.equal(again.data._id, first.data._id);
  assert.equal(await Message.countDocuments({ clientId: "same-id" }), 1);
});

test("older messages load page by page", async () => {
  const s = await open(stranger);
  const { _id } = await openChat(s, { propertyId: flat.id });
  await Message.insertMany(
    Array.from({ length: 60 }, (_, i) => ({ conversation: _id, sender: stranger._id, text: `m${i}`, clientId: `c${i}` })),
  );
  const latest = (await ask(s, "message:list", { conversationId: _id })).data;
  assert.deepEqual([latest.messages.length, latest.hasMore, latest.messages.at(-1).text], [50, true, "m59"]);
  const older = (await ask(s, "message:list", { conversationId: _id, before: latest.messages[0]._id })).data;
  assert.deepEqual([older.messages.length, older.hasMore, older.messages[0].text], [10, false, "m0"]);
});

test("empty, huge and too many messages are refused", async () => {
  const s = await open(stranger);
  const { _id } = await openChat(s, { propertyId: flat.id });
  assert.equal((await send(s, _id, "   ")).ok, false);
  assert.equal((await send(s, _id, "x".repeat(2001))).ok, false);
  const answers = await Promise.all(Array.from({ length: 25 }, (_, i) => send(s, _id, `spam ${i}`)));
  assert.match(answers.at(-1).message, /too fast/);
});
