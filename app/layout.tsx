import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AssetTI | Inventário de informática",
  description: "Cadastro de equipamentos, categorias e setores.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
