import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Verum | AI Compliance Infrastructure",
  description: "Verum records every AI decision into an immutable audit trail built for regulated environments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} dark h-full antialiased bg-background text-foreground`}
    >
      <body className="min-h-full flex flex-col font-sans selection:bg-accent/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
