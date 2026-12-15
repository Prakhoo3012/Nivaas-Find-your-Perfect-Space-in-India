import { useCallback, useRef, useState } from "react";

// A list of short messages that each disappear after `ms`
export function useToasts(ms = 3500) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const addToast = useCallback(
    (msg, type = "success") => {
      const id = nextId.current++;
      setToasts((list) => [...list, { id, msg, type }]);
      setTimeout(
        () => setToasts((list) => list.filter((t) => t.id !== id)),
        ms,
      );
    },
    [ms],
  );

  return { toasts, addToast };
}
