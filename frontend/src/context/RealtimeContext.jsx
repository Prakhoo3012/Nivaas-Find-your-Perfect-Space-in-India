import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getNotifications, markAllNotificationsRead, markNotificationRead } from "../api/notifications";
import { ask, socket } from "../api/socket";
import { useLiveEvent } from "../hooks/useLiveEvent";
import { useAuth } from "./AuthContext";

const RealtimeContext = createContext(null);

const EMPTY = { notifications: [], unreadNotifications: 0, conversations: [] };

// Adds conversations to the list, keeping the newer copy of each
const mergeConversations = (current, incoming) => {
  const byId = new Map(current.map((c) => [c._id, c]));
  for (const c of incoming) {
    if (!(byId.get(c._id)?.updatedAt > c.updatedAt)) byId.set(c._id, c);
  }
  const time = (c) => c.lastMessage?.createdAt ?? c.updatedAt;
  return [...byId.values()].sort((a, b) => time(b).localeCompare(time(a)));
};

export function RealtimeProvider({ children }) {
  const { user } = useAuth();
  const userId = user?._id;
  const [connected, setConnected] = useState(false);
  // Remembers whose data it is, so the next person to sign in never sees it
  const [state, setState] = useState({ ...EMPTY, userId: null });
  const { notifications, unreadNotifications, conversations } = state.userId === userId ? state : EMPTY;
  const latestRequest = useRef(0);

  const update = useCallback(
    (change) =>
      setState((s) => {
        const mine = s.userId === userId ? s : { ...EMPTY, userId };
        return { ...mine, ...change(mine) };
      }),
    [userId],
  );

  const refreshNotifications = useCallback(() => {
    const request = ++latestRequest.current;
    getNotifications()
      .then(({ items, unread }) => {
        // A slower, older answer must not replace a newer one
        if (request !== latestRequest.current) return;
        update(() => ({ notifications: items, unreadNotifications: unread }));
      })
      .catch((err) => console.error("Failed to load notifications:", err));
  }, [update]);

  const addConversations = useCallback(
    (list) => update((s) => ({ conversations: mergeConversations(s.conversations, list) })),
    [update],
  );

  useEffect(() => {
    if (!userId) return;
    // Also works when the realtime app is down
    refreshNotifications();
    socket.connect();
    return () => socket.disconnect();
  }, [userId, refreshNotifications]);

  useLiveEvent("connect", () => {
    setConnected(true);
    refreshNotifications();
    ask("conversation:list")
      .then(addConversations)
      .catch((err) => console.error("Failed to load chats:", err));
  });
  useLiveEvent("disconnect", () => setConnected(false));
  useLiveEvent("notification", refreshNotifications);
  useLiveEvent("message:new", ({ conversation }) => addConversations([conversation]));
  useLiveEvent("conversation:updated", (conversation) => addConversations([conversation]));

  const markRead = (id) => {
    if (!notifications.some((n) => n._id === id && !n.read)) return;
    update((s) => ({
      notifications: s.notifications.map((n) => (n._id === id ? { ...n, read: true } : n)),
      unreadNotifications: Math.max(0, s.unreadNotifications - 1),
    }));
    markNotificationRead(id).catch(refreshNotifications);
  };

  const markAllRead = () => {
    update((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
      unreadNotifications: 0,
    }));
    markAllNotificationsRead().catch(refreshNotifications);
  };

  return (
    <RealtimeContext.Provider
      value={{
        connected,
        notifications,
        unreadNotifications,
        markRead,
        markAllRead,
        conversations,
        unreadMessages: conversations.reduce((sum, c) => sum + c.unread, 0),
        addConversations,
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRealtime() {
  const ctx = useContext(RealtimeContext);
  if (!ctx) throw new Error("useRealtime must be used inside <RealtimeProvider>");
  return ctx;
}
