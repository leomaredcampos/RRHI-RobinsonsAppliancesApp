// frontend/pages/index.js
import { useEffect } from "react";
import { useRouter } from "next/router";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const usertype = localStorage.getItem("usertype");

    if (!usertype || usertype === "undefined" || usertype === "null") {
      router.replace("/login");
    } else {
      router.replace("/dashboard");
    }
  }, [router]);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
      }}
    >
      Redirecting...
    </div>
  );
}
