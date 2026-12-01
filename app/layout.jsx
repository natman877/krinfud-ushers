import "./globals.css";
import "./modern-form.css";
import "./fullscreen.css";

export const metadata = {
  title: "Krinfud Ushers",
  description: "Krinfud usher recruitment — front-end design preview.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}