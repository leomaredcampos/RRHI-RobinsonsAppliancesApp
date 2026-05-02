// frontend/pages/_app.js
import "../styles/globals.css";
import MainLayout from "../src/components/layouts/MainLayout";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Head from "next/head";

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  // Mga routes na kailangan ng login
  const protectedRoutes = ["/dashboard", "/vendor", "/poreleased"];

  useEffect(() => {
    // Service Worker Registration
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
          .then((reg) => console.log('Service Worker registered:', reg))
          .catch((err) => console.log('Service Worker error:', err))
      })
    }

    // localStorage ay client-side lang
    if (typeof window === "undefined") return;

    const usertype = localStorage.getItem("usertype");

    if (
      protectedRoutes.includes(router.pathname) ||
      router.pathname === "/"
    ) {
      if (!usertype || usertype === "undefined" || usertype === "null") {
        router.replace("/login");
      } else {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [router.pathname, router]);

  if (loading) return <div>Loading...</div>;

  return (
    <>
      <Head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </Head>
      
      {/* Standalone login page (walang layout) */}
      {router.pathname === "/login" ? (
        <Component {...pageProps} />
      ) : (
        <MainLayout>
          <Component {...pageProps} />
        </MainLayout>
      )}
    </>
  );
}
