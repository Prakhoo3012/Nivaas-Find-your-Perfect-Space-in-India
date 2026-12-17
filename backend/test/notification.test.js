import assert from "node:assert/strict";
import http from "node:http";
import { after, before, test } from "node:test";
import { api, book, day, makeProperty, makeUser, setStatus, start, stop } from "./helpers.js";

let owner, tenant, other, flat;

// Stands in for the realtime app
const pushed = [];
const realtime = http.createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  pushed.push({ auth: req.headers.authorization, ...JSON.parse(body) });
  res.writeHead(204).end();
});
const feed = async (user) => (await api("GET", "/notifications", { as: user })).data;
const until = async (check) => {
  for (let i = 0; i < 100 && !check(); i++) await new Promise((resolve) => setTimeout(resolve, 20));
  assert.ok(check());
};

before(async () => {
  await start();
  [owner, tenant, other] = [await makeUser("owner"), await makeUser(), await makeUser()];
  flat = await makeProperty(owner);
  await new Promise((resolve) => realtime.listen(0, resolve));
  process.env.REALTIME_URL = `http://127.0.0.1:${realtime.address().port}`;
  process.env.REALTIME_SECRET = "test-realtime";
});
after(async () => {
  realtime.close();
  realtime.closeAllConnections();
  await stop();
});

test("the owner hears about a request and the tenant about the answer", async () => {
  const { data: booking } = await book(tenant, flat, day(10), day(45));
  await until(() => pushed.length === 1);
  assert.equal(pushed[0].auth, "Bearer test-realtime");
  assert.equal(pushed[0].userId, owner.id);
  assert.equal(pushed[0].notification.title, "New booking request");
  assert.equal((await feed(tenant)).unread, 0);

  await setStatus(owner, booking._id, "confirmed");
  await until(() => pushed.length === 2);
  assert.equal(pushed[1].userId, tenant.id);
  const { items, unread } = await feed(tenant);
  assert.equal(unread, 1);
  assert.equal(items[0].title, "Booking accepted");
  assert.equal(items[0].booking, booking._id);
});

test("a refused change tells nobody", async () => {
  const { data: booking } = await book(tenant, flat, day(60), day(95));
  const before = (await feed(owner)).unread;
  assert.equal((await setStatus(tenant, booking._id, "confirmed")).status, 403);
  assert.equal((await feed(owner)).unread, before);
});

test("notifications can be read one by one or all together, but only your own", async () => {
  const { items, unread } = await feed(owner);
  await api("PATCH", `/notifications/${items[0]._id}/read`, { as: other });
  assert.equal((await feed(owner)).unread, unread);
  await api("PATCH", `/notifications/${items[0]._id}/read`, { as: owner });
  assert.equal((await feed(owner)).unread, unread - 1);
  await api("PATCH", "/notifications/read", { as: owner });
  assert.equal((await feed(owner)).unread, 0);
});

test("deleting a listing tells the tenants who were waiting", async () => {
  const room = await makeProperty(owner);
  await book(other, room, day(10), day(45));
  await api("DELETE", `/properties/delete-property/${room._id}`, { as: owner });
  assert.equal((await feed(other)).items[0].title, "Booking rejected");
});

test("bookings still work when the realtime app is down", async () => {
  process.env.REALTIME_URL = "http://127.0.0.1:1";
  const before = (await feed(owner)).unread;
  assert.equal((await book(other, flat, day(100), day(135))).status, 201);
  assert.equal((await feed(owner)).unread, before + 1);
});
