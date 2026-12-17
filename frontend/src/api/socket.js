import { io } from "socket.io-client";

// One live connection to the realtime app, shared by notifications and chat.
// RealtimeContext opens it at sign-in and closes it at sign-out.
export const socket = io(import.meta.env.VITE_REALTIME_URL || "http://localhost:8001", {
  transports: ["websocket"],
  autoConnect: false,
  // Read on every attempt, so a reconnect uses the current token
  auth: (send) => send({ token: localStorage.getItem("accessToken") }),
});

// Sends a request and returns the answer, or throws an Error with a readable message
export const ask = async (event, payload = {}) => {
  let answer;
  try {
    answer = await socket.timeout(8000).emitWithAck(event, payload);
  } catch {
    throw new Error("Could not reach the chat server. Please try again.");
  }
  if (!answer.ok) throw new Error(answer.message);
  return answer.data;
};
