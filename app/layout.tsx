import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "AI Decision Flow", description: "Visual binary AI workflows" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
