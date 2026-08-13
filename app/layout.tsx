import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Scopus Тарих зертханасы",
  description:
    "Тарихшыларға арналған Scopus мақаласын дайындау зертханасы: паспорт, құрылым, дереккөздер, журнал таңдау және сапа аудиті.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="kk">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
