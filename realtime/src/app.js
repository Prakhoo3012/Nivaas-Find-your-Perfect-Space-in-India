import crypto from "node:crypto";
import http from "node:http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { ChatError, handlers } from "./chat.js";
import { User } from "./models.js";

const MAX_BODY = 16 * 1024;
const MAX_TIMER = 2 ** 31 - 1; // the longest delay setTimeout accepts

// Each person may send this many messages in this time
const SEND_LIMIT = 20;
const SEND_WINDOW_MS = 10_000;

const roomOf = (userId) => `user:${userId}`;

const isBackend = (req) => {
  const hash = (value) => crypto.createHash("sha256").update(value).digest();
  return crypto.timingSafeEqual(
    hash(req.headers.authorization ?? ""),
    hash(`Bearer ${process.env.REALTIME_SECRET}`),
  );
};

const readJson = async (req) => {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > MAX_BODY) throw new Error("Too large");
  }
  return JSON.parse(body);
};

export const createApp = () => {
  const reply = (res, status) => res.writeHead(status).end();

  const server = http.createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/health") return reply(res, 200);

    // The backend calls this after saving a notification
    if (req.method === "POST" && req.url === "/internal/notify") {
      if (!isBackend(req)) return reply(res, 401);
      try {
        const { userId, notification } = await readJson(req);
        if (typeof userId !== "string" || !notification) return reply(res, 400);
        emit(userId, "notification", notification);
        return reply(res, 204);
      } catch {
        return reply(res, 400);
      }
    }
    return reply(res, 404);
  });

  const io = new Server(server, { transports: ["websocket"], maxHttpBufferSize: MAX_BODY });
  const emit = (userId, event, data) => io.to(roomOf(userId)).emit(event, data);

  // The same access token as the API
  io.use(async (socket, next) => {
    try {
      const { _id, exp } = jwt.verify(socket.handshake.auth.token, process.env.ACCESS_TOKEN_SECRET);
      if (!(await User.exists({ _id }))) throw new Error("Unknown user");
      socket.data = { userId: String(_id), expiresAt: exp * 1000 };
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  // user id -> when they sent their recent messages
  const recentSends = new Map();
  const assertNotTooFast = (userId) => {
    const now = Date.now();
    const recent = (recentSends.get(userId) ?? []).filter((time) => now - time < SEND_WINDOW_MS);
    if (recent.length >= SEND_LIMIT) throw new ChatError("You are sending messages too fast. Please wait a moment.");
    recentSends.set(userId, [...recent, now]);
  };

  io.on("connection", (socket) => {
    const { userId, expiresAt } = socket.data;
    socket.join(roomOf(userId));

    const timer = setTimeout(() => socket.disconnect(true), Math.min(expiresAt - Date.now(), MAX_TIMER));
    socket.on("disconnect", () => {
      clearTimeout(timer);
      if (!io.sockets.adapter.rooms.has(roomOf(userId))) recentSends.delete(userId);
    });

    // Every request is answered with { ok, data } or { ok, message }
    for (const [event, handler] of Object.entries(handlers)) {
      socket.on(event, async (payload, answer) => {
        if (typeof answer !== "function") return;
        try {
          if (event === "message:send") assertNotTooFast(userId);
          answer({ ok: true, data: await handler(userId, payload ?? {}, emit) });
        } catch (error) {
          if (!(error instanceof ChatError)) console.error(error);
          answer({ ok: false, message: error instanceof ChatError ? error.message : "Something went wrong" });
        }
      });
    }
  });

  return { server, io };
};
