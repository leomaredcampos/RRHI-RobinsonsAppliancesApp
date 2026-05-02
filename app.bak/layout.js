import "./globals.css";

export const metadata = {
  title: "RRHI App",
  description: "RRHI Application",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
