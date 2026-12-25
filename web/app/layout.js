import "./globals.css";

export const metadata = { title: "LinkScreen", description: "A second screen for your Windows PC" };
export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}