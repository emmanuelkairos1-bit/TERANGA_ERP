import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ERPProvider } from "@/lib/store";
import { AppShell } from "@/components/app-shell";
import { ToastStack } from "@/components/ui";

export const metadata: Metadata = {
  title: { default: "Teranga ERP — Pilotage simplifié", template: "%s · Teranga ERP" },
  description: "La suite de gestion simple et complète pour votre PME : ventes, achats, stock, employés et finances.",
  applicationName: "Teranga ERP",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10251f",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <ERPProvider>
          <AppShell>{children}</AppShell>
          <ToastStack />
        </ERPProvider>
      </body>
    </html>
  );
}
