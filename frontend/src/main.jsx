import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { RealtimeProvider } from "./context/RealtimeContext.jsx";

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <RealtimeProvider>
      <App />
    </RealtimeProvider>
  </AuthProvider>,
);
