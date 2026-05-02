// frontend/components/DCInboundLeft.js
import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function DCInboundLeft({ onSelectPage }) {
  const router = useRouter();
  const [usertype, setUsertype] = useState("");
  const [userInfo, setUserInfo] = useState({});
  const BACKEND_URL = "https://10.48.158.94:3000"; // backend URL

  useEffect(() => {
    const storedUsertype = localStorage.getItem("usertype");
    const email = localStorage.getItem("email"); // store email at login
    if (storedUsertype) setUsertype(storedUsertype);

    if (email) {
      // fetch user info from backend
      fetch(`${BACKEND_URL}/api/userinfo?email=${encodeURIComponent(email)}`)
        .then((res) => res.json())
        .then((data) => setUserInfo(data))
        .catch((err) => console.error("Failed to fetch user info:", err));
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    router.push("/login");
  };

  // Buttons configuration based on usertype
  const allButtons = [
    { label: "Calendar", page: "calendar" },
    { label: "PO-Released", page: "poreleased" },
    { label: "Vendor", page: "vendor" },
    { label: "Dashboard", page: "dashboard" },
  ];

  let buttonsToShow = [];
  if (usertype === "radcvendor") {
    // Only Calendar, Dashboard + Logout
    buttonsToShow = allButtons.filter(
      (b) => b.page === "calendar" || b.page === "dashboard"
    );
  } else {
    // radcinbound or other users
    buttonsToShow = allButtons;
  }

  // Card display logic based on usertype
  const renderInfoCard = () => {
    if (usertype === "radcvendor") {
      return (
        <div
          style={{
            marginBottom: "15px",
            padding: "10px",
            backgroundColor: "#e0f7fa",
            borderRadius: "10px",
            textAlign: "center",
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          }}
        >
          <div><strong>UserAccount:</strong> {userInfo.UserAccount || "-"}</div>
          <div><strong>companyx:</strong> {userInfo.companyx || "-"}</div>
        </div>
      );
    } else {
      return (
        <div
          style={{
            marginBottom: "15px",
            padding: "10px",
            backgroundColor: "#fce4ec",
            borderRadius: "10px",
            textAlign: "center",
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          }}
        >
          <div><strong>StoreCode:</strong> {userInfo.StoreCode || "-"}</div>
          <div><strong>StoreDescription:</strong> {userInfo.StoreDescription || "-"}</div>
          <div><strong>EmailAddress:</strong> {userInfo.EmailAddress || "-"}</div>
        </div>
      );
    }
  };

  return (
    <div
      style={{
        backgroundColor: "#f5f5f5",
        display: "flex",
        flexDirection: "column",
        padding: "15px",
        gap: "10px",
        height: "100%",
        justifyContent: "space-between",
      }}
    >
      <div>
        {renderInfoCard()}

        {buttonsToShow.map((btn) => (
          <button
            key={btn.page}
            style={{
              width: "100%",
              padding: "10px 0",
              marginBottom: "10px",
              textAlign: "center",
              backgroundColor: "#0070f3",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
            onClick={() => onSelectPage(btn.page)}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <button
        style={{
          width: "100%",
          padding: "10px 0",
          textAlign: "center",
          backgroundColor: "red",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontWeight: "bold",
        }}
        onClick={handleLogout}
      >
        Logout
      </button>
    </div>
  );
}
