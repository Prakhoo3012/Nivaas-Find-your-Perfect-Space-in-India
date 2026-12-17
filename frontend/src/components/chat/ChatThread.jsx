import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ask } from "../../api/socket";
import { useAuth } from "../../context/AuthContext";
import { useRealtime } from "../../context/RealtimeContext";
import { useLiveEvent } from "../../hooks/useLiveEvent";
import { Avatar } from "../dashboard/Avatar";

const clock = (date) =>
  new Date(date).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const addMessage = (list, message) =>
  list.some((m) => m._id === message._id) ? list : [...list, message];

export default function ChatThread({ id, conversation, onBack }) {
  const { user } = useAuth();
  const { connected, addConversations } = useRealtime();
  const [messages, setMessages] = useState([]);
  const [outbox, setOutbox] = useState([]); // written here, not yet confirmed by the server
  const [hasMore, setHasMore] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [draft, setDraft] = useState("");
  const scroller = useRef(null);

  // ── Load, and load again after a dropped connection ─────────
  useEffect(() => {
    if (!connected) return;
    let ignore = false;
    ask("message:list", { conversationId: id })
      .then((page) => {
        if (ignore) return;
        addConversations([page.conversation]);
        const last = page.messages.at(-1)?._id ?? "";
        // Keep anything that arrived live while this page was on its way
        setMessages((list) => [...page.messages, ...list.filter((m) => m._id > last)]);
        setHasMore(page.hasMore);
        setLoaded(true);
        setError(null);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [id, connected, addConversations]);

  const loadOlder = async () => {
    try {
      const page = await ask("message:list", { conversationId: id, before: messages[0]._id });
      setMessages((list) => [...page.messages.filter((m) => m._id < list[0]._id), ...list]);
      setHasMore(page.hasMore);
    } catch (err) {
      setError(err.message);
    }
  };

  // ── Receive ─────────────────────────────────────────────────
  const confirm = (message) => {
    setMessages((list) => addMessage(list, message));
    setOutbox((list) => list.filter((m) => m.clientId !== message.clientId));
  };
  useLiveEvent("message:new", ({ message }) => {
    if (message.conversation === id) confirm(message);
  });

  // ── Mark as read, but only while the page is actually visible ─
  const unread = conversation?.unread ?? 0;
  const markRead = useEffectEvent(() => {
    if (unread > 0 && loaded && !document.hidden) {
      ask("conversation:read", { conversationId: id }).catch(() => {});
    }
  });
  useEffect(() => {
    markRead();
  }, [unread, loaded, connected]);
  useEffect(() => {
    const onVisible = () => markRead();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  // ── Stay at the newest message ──────────────────────────────
  const newest = outbox.at(-1)?.clientId ?? messages.at(-1)?._id;
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [newest]);

  // ── Send ────────────────────────────────────────────────────
  const deliver = async ({ clientId, text }) => {
    const setFailed = (failed) =>
      setOutbox((list) => list.map((m) => (m.clientId === clientId ? { ...m, failed } : m)));
    setFailed(null);
    try {
      confirm(await ask("message:send", { conversationId: id, text, clientId }));
    } catch (err) {
      setFailed(err.message);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    // Not crypto.randomUUID: that is missing when the site is opened over plain http
    const message = { clientId: `${Date.now()}-${Math.random().toString(36).slice(2)}`, text };
    setOutbox((list) => [...list, message]);
    setDraft("");
    deliver(message);
  };

  const onKeyDown = (e) => {
    // Enter sends and Shift+Enter starts a new line. While composing,
    // Enter only picks a suggestion from a Hindi or other language keyboard.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
  };

  const lastIsMine = messages.at(-1)?.sender === user._id && outbox.length === 0;

  return (
    <div className="chat-thread">
      <div className="chat-header">
        <button className="chat-back" onClick={onBack} aria-label="Back to conversations">←</button>
        {conversation && (
          <>
            <Avatar name={conversation.other?.fullName} src={conversation.other?.avatar} size={34} />
            <div className="chat-header-text">
              <strong>{conversation.other?.fullName ?? "Deleted user"}</strong>
              <Link to={`/properties/get-property/${conversation.property._id}`}>{conversation.property.title}</Link>
            </div>
          </>
        )}
      </div>

      <div className="chat-messages" ref={scroller}>
        {error && <p className="chat-status error">{error}</p>}
        {hasMore && <button className="chat-older" onClick={loadOlder}>Show older messages</button>}
        {loaded && messages.length === 0 && outbox.length === 0 && (
          <p className="chat-hint">Say hello and ask about the place.</p>
        )}
        {messages.map((m) => (
          <div key={m._id} className={`chat-bubble${m.sender === user._id ? " mine" : ""}`}>
            {m.text}
            <small>{clock(m.createdAt)}</small>
          </div>
        ))}
        {outbox.map((m) => (
          <div key={m.clientId} className="chat-bubble mine pending">
            {m.text}
            {m.failed ? (
              <button className="chat-retry" onClick={() => deliver(m)}>Not sent. {m.failed} Click to retry.</button>
            ) : (
              <small>Sending…</small>
            )}
          </div>
        ))}
        {lastIsMine && conversation?.seenByOther && <small className="chat-seen">Seen</small>}
      </div>

      <form className="chat-form" onSubmit={submit}>
        <textarea
          rows={1}
          maxLength={2000}
          placeholder="Write a message"
          aria-label="Message"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button type="submit" disabled={!draft.trim()}>Send</button>
      </form>
    </div>
  );
}
