import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ask } from "../../api/socket";
import { useRealtime } from "../../context/RealtimeContext";
import { EmptyState } from "../dashboard/EmptyState";
import ChatThread from "./ChatThread";
import ConversationList from "./ConversationList";

// The address says what is open: ?chat=<conversation>, or ?property=<listing>[&tenant=<user>]
// from a "Message" button, which finds or starts that conversation first.
export default function MessagesTab() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { connected, conversations, addConversations } = useRealtime();
  const [error, setError] = useState(null);

  const chatId = searchParams.get("chat");
  const propertyId = searchParams.get("property");
  const tenantId = searchParams.get("tenant");

  useEffect(() => {
    if (!propertyId || !connected) return;
    let ignore = false;
    ask("conversation:open", { propertyId, tenantId })
      .then((conversation) => {
        if (ignore) return;
        addConversations([conversation]);
        setSearchParams({ tab: "messages", chat: conversation._id }, { replace: true });
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.message);
        setSearchParams({ tab: "messages" }, { replace: true });
      });
    return () => {
      ignore = true;
    };
  }, [propertyId, tenantId, connected, addConversations, setSearchParams]);

  const select = (id) => {
    setError(null);
    setSearchParams(id ? { tab: "messages", chat: id } : { tab: "messages" });
  };

  return (
    <>
      {!connected && <p className="chat-status">Connecting to chat…</p>}
      {error && <p className="chat-status error">{error}</p>}
      <div className={`chat${chatId ? " chat-open" : ""}`}>
        <ConversationList conversations={conversations} activeId={chatId} onSelect={select} />
        {chatId ? (
          <ChatThread
            key={chatId}
            id={chatId}
            conversation={conversations.find((c) => c._id === chatId)}
            onBack={() => select(null)}
          />
        ) : (
          <div className="chat-thread chat-none">
            <EmptyState icon="💬" text="Choose a conversation to read it." />
          </div>
        )}
      </div>
    </>
  );
}
