import type { Metadata } from "next";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/900.css";
import "./globals.css";
import "./social.css";

export const metadata: Metadata = {
  title: "Mèo Lổ",
  description: "Game thẻ bài sinh tồn dành cho nhóm bạn từ 2 đến 10 người.",
  icons: { icon: "/assets/logos/cat.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="vi"><body>{children}</body></html>;
}
