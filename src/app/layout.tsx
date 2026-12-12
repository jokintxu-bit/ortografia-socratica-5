import type { Metadata } from "next";
import { AppProviders } from "@/components/AppProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ortografía Socrática 5.º | American School of Bilbao",
  description:
    "Entrenador ortográfico determinista basado en diálogo socrático y repetición adaptativa para 5.º de Educación Primaria (LOMLOE). Autoría de Jokin Bitorika (American School of Bilbao).",
  authors: [{ name: "Jokin Bitorika" }],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#fffdf7] text-slate-800 selection:bg-sky-200 selection:text-slate-900">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
