import type { Metadata, Viewport } from "next";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";

export const metadata: Metadata = {
  title: "ClosingBite — grab it before they close",
  description: "Discounted surplus food from local bakeries, cafés and restaurants before closing time.",
  manifest: "/manifest.json",
};
export const viewport: Viewport = { themeColor: "#FF5A36", width: "device-width", initialScale: 1, maximumScale: 1 };

// Navbars live in the group layouts: (customer)/layout.tsx and merchant/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
