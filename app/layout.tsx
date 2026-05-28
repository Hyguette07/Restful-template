import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RESTful Tasks",
  description: "A Next.js frontend connected to a Node.js and Prisma backend.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
