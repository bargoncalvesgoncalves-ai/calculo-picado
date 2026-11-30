import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gonçalves | Controle de retiradas",
  description: "Controle de retiradas por loja com análise de imagens."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
