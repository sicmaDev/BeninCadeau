"use client";

import { createContext, useContext } from "react";

// Toasts de l'espace admin. Ce contexte vit hors de layout.tsx : Next.js n'accepte pas
// d'exports supplémentaires (comme un hook) dans un fichier layout.
export interface ToastContextType {
  showToast: (message: string, type: "success" | "error") => void;
}

export const ToastContext = createContext<ToastContextType>({
  showToast: () => {},
});

export const useAdminToast = () => useContext(ToastContext);
