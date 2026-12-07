import { Geist } from "next/font/google";
import "./globals.css";

const font = Geist({ subsets: ["latin", "vietnamese"] });

export const metadata = { title: "Quant" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className={font.className}>{children}</body>
    </html>
  );
}
