import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "./context/Session";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import PrivacyBanner from "./components/PrivacyBanner";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Liner Notes",
  description: "Keep track of the albums you listen to and see what other people think of them",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable + " h-full antialiased"}>
      <body className="flex min-h-full flex-col font-sans">
        <SessionProvider>
          <Nav />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
          <Footer />
          <PrivacyBanner />
        </SessionProvider>
      </body>
    </html>
  );
}
