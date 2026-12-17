import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

// ─── Owned by the backend ─────────────────────────────────────
// This app only reads these, so it lists just the fields it needs
// and leaves creating collections and indexes to the backend.
const readOnly = { autoCreate: false, autoIndex: false };

export const User = mongoose.model("User", new mongoose.Schema({ fullName: String, avatar: String }, readOnly));

export const Property = mongoose.model(
  "Property",
  new mongoose.Schema({ title: String, status: String, owner: ObjectId, images: [{ url: String }] }, readOnly),
);

export const Booking = mongoose.model("Booking", new mongoose.Schema({ property: ObjectId, tenant: ObjectId }, readOnly));

// ─── Owned by this app ────────────────────────────────────────
// One conversation per tenant and listing
const conversationSchema = new mongoose.Schema(
  {
    property: { type: ObjectId, ref: "Property", required: true },
    tenant: { type: ObjectId, ref: "User", required: true },
    owner: { type: ObjectId, ref: "User", required: true },
    lastMessage: {
      type: new mongoose.Schema({ text: String, sender: ObjectId, createdAt: Date }, { _id: false }),
    },
    // Messages each person has not seen yet
    unread: {
      tenant: { type: Number, default: 0 },
      owner: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);
conversationSchema.index({ property: 1, tenant: 1 }, { unique: true });
conversationSchema.index({ tenant: 1, "lastMessage.createdAt": -1 });
conversationSchema.index({ owner: 1, "lastMessage.createdAt": -1 });

export const Conversation = mongoose.model("Conversation", conversationSchema);

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: ObjectId, ref: "Conversation", required: true },
    sender: { type: ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
    // Made by the browser, so sending again after a lost reply does not post twice
    clientId: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
messageSchema.index({ conversation: 1, _id: -1 });
messageSchema.index({ conversation: 1, sender: 1, clientId: 1 }, { unique: true });

export const Message = mongoose.model("Message", messageSchema);
