import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "overlayscrollbars/overlayscrollbars.css";
import "./index.css";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);
