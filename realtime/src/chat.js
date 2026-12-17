import mongoose from "mongoose";
import { Booking, Conversation, Message, Property } from "./models.js";

const PAGE_SIZE = 50;
const MAX_LENGTH = 2000;
const MAX_CONVERSATIONS = 100;

// An error whose message is safe to show to the user
export class ChatError extends Error {}

// Ids must be strings, so an object such as {"$ne": null} never reaches a query
const toId = (value, name) => {
  if (typeof value !== "string" || !mongoose.isValidObjectId(value)) throw new ChatError(`Invalid ${name}`);
  return value;
};

const PEOPLE = [
  { path: "property", select: "title images" },
  { path: "tenant", select: "fullName avatar" },
  { path: "owner", select: "fullName avatar" },
];

const roleIn = (conversation, userId) => (String(conversation.tenant._id) === userId ? "tenant" : "owner");
const otherRole = (role) => (role === "tenant" ? "owner" : "tenant");

// The conversation as one of its two people sees it
const viewFor = (conversation, userId) => {
  const role = roleIn(conversation, userId);
  const { property } = conversation;
  return {
    _id: conversation._id,
    property: { _id: property?._id, title: property?.title ?? "Deleted listing", image: property?.images?.[0]?.url },
    other: conversation[otherRole(role)],
    lastMessage: conversation.lastMessage,
    unread: conversation.unread[role],
    seenByOther: conversation.unread[otherRole(role)] === 0,
    updatedAt: conversation.updatedAt,
  };
};

const findMine = async (conversationId, userId) => {
  const conversation = await Conversation.findOne({
    _id: toId(conversationId, "conversation"),
    $or: [{ tenant: userId }, { owner: userId }],
  }).populate(PEOPLE);
  if (!conversation) throw new ChatError("Conversation not found");
  return conversation;
};

// Every handler gets the signed-in user's id, what the browser sent, and
// `emit(userId, event, data)`, which reaches all of that user's open tabs.
export const handlers = {
  "conversation:list": async (userId) => {
    const conversations = await Conversation.find({
      $or: [{ tenant: userId }, { owner: userId }],
      lastMessage: { $exists: true },
    })
      .sort({ "lastMessage.createdAt": -1 })
      .limit(MAX_CONVERSATIONS)
      .populate(PEOPLE);
    return conversations.map((conversation) => viewFor(conversation, userId));
  },

  // A tenant opens a chat from a listing; an owner opens one with a tenant who has booked
  "conversation:open": async (userId, { propertyId, tenantId }) => {
    const property = await Property.findById(toId(propertyId, "property"));
    if (!property) throw new ChatError("Property not found");

    const isOwner = String(property.owner) === userId;
    const key = { property: property._id, tenant: isOwner ? toId(tenantId, "tenant") : userId };

    if (!(await Conversation.exists(key)) && !(await Booking.exists(key))) {
      if (isOwner) throw new ChatError("You can message a tenant once they have contacted you or requested a booking");
      if (property.status !== "active") throw new ChatError("This listing is no longer available");
    }

    const conversation = await Conversation.findOneAndUpdate(
      key,
      { $setOnInsert: { owner: property.owner } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true, timestamps: true },
    ).populate(PEOPLE);
    return viewFor(conversation, userId);
  },

  // Newest messages first in the query, oldest first in the answer
  "message:list": async (userId, { conversationId, before }) => {
    const conversation = await findMine(conversationId, userId);
    const found = await Message.find({
      conversation: conversation._id,
      ...(before ? { _id: { $lt: toId(before, "message") } } : {}),
    })
      .sort({ _id: -1 })
      .limit(PAGE_SIZE + 1);
    return {
      conversation: viewFor(conversation, userId),
      messages: found.slice(0, PAGE_SIZE).reverse(),
      hasMore: found.length > PAGE_SIZE,
    };
  },

  "message:send": async (userId, { conversationId, text, clientId }, emit) => {
    if (typeof text !== "string" || !text.trim()) throw new ChatError("Write a message first");
    if (text.length > MAX_LENGTH) throw new ChatError(`Messages can be up to ${MAX_LENGTH} characters`);
    if (typeof clientId !== "string" || !clientId || clientId.length > 64) throw new ChatError("Invalid message");

    const conversation = await findMine(conversationId, userId);
    const key = { conversation: conversation._id, sender: userId, clientId };

    let message;
    try {
      message = await Message.create({ ...key, text: text.trim() });
    } catch (error) {
      if (error.code !== 11000) throw error;
      return Message.findOne(key); // sent before, but the reply got lost
    }

    const role = roleIn(conversation, userId);
    const updated = await Conversation.findByIdAndUpdate(
      conversation._id,
      {
        $set: { lastMessage: { text: message.text, sender: userId, createdAt: message.createdAt } },
        $inc: { [`unread.${otherRole(role)}`]: 1 },
      },
      { returnDocument: "after" },
    ).populate(PEOPLE);

    for (const person of [updated.tenant, updated.owner]) {
      const id = String(person._id);
      emit(id, "message:new", { message, conversation: viewFor(updated, id) });
    }
    return message;
  },

  "conversation:read": async (userId, { conversationId }, emit) => {
    const conversation = await findMine(conversationId, userId);
    const role = roleIn(conversation, userId);
    const updated = await Conversation.findByIdAndUpdate(
      conversation._id,
      { $set: { [`unread.${role}`]: 0 } },
      { returnDocument: "after" },
    ).populate(PEOPLE);

    for (const person of [updated.tenant, updated.owner]) {
      const id = String(person._id);
      emit(id, "conversation:updated", viewFor(updated, id));
    }
    return {};
  },
};
