import "./globals.css";

export const metadata = { title: "MultiView", description: "Ekran i dytë për PC-në tënde" };
export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="sq">
      <body>{children}</body>
    </html>
  );
}