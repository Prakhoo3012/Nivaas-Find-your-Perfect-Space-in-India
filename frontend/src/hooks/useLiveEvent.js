import { useEffect, useEffectEvent } from "react";
import { socket } from "../api/socket";

// Runs `handler` whenever the realtime app sends `event`.
// "connect" also fires after a dropped connection, so use it to catch up on what was missed.
export function useLiveEvent(event, handler) {
  const onEvent = useEffectEvent(handler);

  useEffect(() => {
    const listener = (data) => onEvent(data);
    socket.on(event, listener);
    return () => socket.off(event, listener);
  }, [event]);
}
