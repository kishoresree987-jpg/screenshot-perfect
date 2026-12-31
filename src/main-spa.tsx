import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { Toaster } from "sonner";

import "./styles.css";
import { getRouter } from "./router";

const router = getRouter();
const rootEl = document.getElementById("root");

if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </StrictMode>,
  );
}
