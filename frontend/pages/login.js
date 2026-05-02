import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import API_CONFIG from '../config/api.config.js';

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [totp, setTotp] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [forceTotp, setForceTotp] = useState(false);
  const router = useRouter();

  const BACKEND_URL = API_CONFIG.getBaseUrl();

  useEffect(() => {
    if (router.query.force_totp === "1") {
      setForceTotp(true);
      setStep(3);
      setMessage("Session expired. Please re-authenticate with Microsoft Authenticator.");
    } else {
      const savedEmail = localStorage.getItem("email");
      const savedUserInfo = localStorage.getItem("userInfo");
      if (savedEmail && savedUserInfo) {
        router.replace("/dashboard");
      }
    }
  }, [router.query, router]);

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev <= 1 ? 0 : prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setMessage("");

    try {
      const totpRes = await fetch(`${BACKEND_URL}/api/totp/status?email=${encodeURIComponent(email)}`);
      const totpData = await totpRes.json();
      
      if (totpRes.ok && totpData.success && totpData.data.enabled) {
        setStep(3);
        setMessage("Enter code from Microsoft Authenticator");
        setIsLoading(false);
        return;
      }

      const res = await fetch(`${BACKEND_URL}/api/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Invalid entry");
      setStep(2);
      setMessage(data.message || "OTP sent to your email.");
      setResendTimer(350);
    } catch (err) {
      setMessage(err.message || "Invalid entry");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setMessage("");

    try {
      const res = await fetch(`${BACKEND_URL}/api/otp/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Invalid entry");

      const totpRes = await fetch(`${BACKEND_URL}/api/totp/status?email=${encodeURIComponent(email)}`);
      const totpData = await totpRes.json();
      
      if (totpRes.ok && totpData.success && totpData.data.enabled) {
        setStep(3);
        setMessage("Enter code from Microsoft Authenticator");
      } else {
        const userRes = await fetch(`${BACKEND_URL}/api/userinfo?email=${encodeURIComponent(email)}`);
        const userData = await userRes.json();
        if (!userRes.ok) throw new Error(userData.message || "Invalid entry");

        localStorage.setItem("usertype", userData.usertype);
        localStorage.setItem("userInfo", JSON.stringify(userData.display));
        localStorage.setItem("email", email);
        localStorage.setItem("lastLoginTime", new Date().getTime().toString());
        setStep(4);
        setTimeout(() => router.replace("/dashboard"), 500);
      }
    } catch (err) {
      setMessage(err.message || "Invalid entry");
      setStep(1);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyTotp = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setMessage("");

    try {
      const res = await fetch(`${BACKEND_URL}/api/totp/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, totpToken: totp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Invalid code");

      const userRes = await fetch(`${BACKEND_URL}/api/userinfo?email=${encodeURIComponent(email)}`);
      const userData = await userRes.json();
      if (!userRes.ok) throw new Error(userData.message || "Invalid entry");

      localStorage.setItem("usertype", userData.usertype);
      localStorage.setItem("userInfo", JSON.stringify(userData.display));
      localStorage.setItem("email", email);
      localStorage.setItem("lastLoginTime", new Date().getTime().toString());
      setStep(4);
      setTimeout(() => router.replace("/dashboard"), 500);
    } catch (err) {
      setMessage(err.message || "Invalid code");
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    textAlign: "center",
    background: "white",
    border: "1px solid #ddd",
    borderRadius: "6px",
    color: "#333",
    fontSize: "10pt",
    outline: "none",
    fontFamily: "Arial, sans-serif",
    boxSizing: "border-box"
  };

  const buttonStyle = {
    width: "100%",
    padding: "12px",
    cursor: "pointer",
    textAlign: "center",
    background: "#3498db",
    border: "1px solid #2980b9",
    borderRadius: "6px",
    color: "white",
    fontWeight: "bold",
    fontSize: "10pt",
    transition: "background-color 0.3s",
    fontFamily: "Arial, sans-serif",
    boxSizing: "border-box"
  };

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
      backgroundColor: "white",
      fontFamily: "Arial, sans-serif",
      fontSize: "10pt",
      color: "#333"
    }}>
      <div style={{
        width: "400px",
        textAlign: "center",
        padding: "30px",
        background: "white",
        borderRadius: "10px",
        border: "1px solid #e0e0e0",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        color: "#333"
      }}>
        <div style={{ marginBottom: "20px", display: "flex", justifyContent: "center" }}>
          <img src="/logo.png" alt="RRHI Logo" style={{ width: "350px", height: "auto", objectFit: "contain" }} />
        </div>

        <h2 style={{ marginBottom: "25px", color: "#333", fontSize: "14pt", fontWeight: "normal" }}>Login</h2>

        {step === 1 && !forceTotp && (
          <form onSubmit={handleSendOtp}>
            <input type="email" placeholder="Email Address" style={inputStyle} value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} required />
            <button type="submit" style={buttonStyle} disabled={isLoading || !email} onMouseOver={(e) => e.target.style.backgroundColor = "#2980b9"} onMouseOut={(e) => e.target.style.backgroundColor = "#3498db"}>
              {isLoading ? "Sending..." : "Send code"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <input type="text" placeholder="Enter code" style={inputStyle} value={otp} onChange={(e) => setOtp(e.target.value)} disabled={isLoading} required maxLength="6" />
            <button type="submit" style={{ ...buttonStyle, backgroundColor: "#27ae60", borderColor: "#219653" }} disabled={isLoading || !otp} onMouseOver={(e) => e.target.style.backgroundColor = "#219653"} onMouseOut={(e) => e.target.style.backgroundColor = "#27ae60"}>
              {isLoading ? "Verifying..." : "Verify code"}
            </button>
            <button type="button" style={{ ...buttonStyle, marginTop: "10px", backgroundColor: resendTimer > 0 ? "#95a5a6" : "#3498db", borderColor: resendTimer > 0 ? "#7f8c8d" : "#2980b9" }} onClick={handleSendOtp} disabled={isLoading || resendTimer > 0}>
              {resendTimer > 0 ? `Resend in ${resendTimer}s` : "ReSend code"}
            </button>
            <button type="button" style={{ ...buttonStyle, marginTop: "10px", backgroundColor: "#e74c3c", borderColor: "#c0392b" }} onClick={() => { setStep(1); setMessage(""); }} disabled={isLoading}>
              ⬅ Back to Email
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleVerifyTotp}>
            {forceTotp && (
              <input type="email" placeholder="Email Address" style={inputStyle} value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} required />
            )}
            <input type="text" placeholder="Enter 6-digit code" style={inputStyle} value={totp} onChange={(e) => setTotp(e.target.value.replace(/\D/g, '').slice(0, 6))} disabled={isLoading} required maxLength="6" />
            <button type="submit" style={{ ...buttonStyle, backgroundColor: "#9b59b6", borderColor: "#8e44ad" }} disabled={isLoading || !totp || (forceTotp && !email)} onMouseOver={(e) => e.target.style.backgroundColor = "#8e44ad"} onMouseOut={(e) => e.target.style.backgroundColor = "#9b59b6"}>
              {isLoading ? "Verifying..." : "Verify Code"}
            </button>
            {!forceTotp && (
              <button type="button" style={{ ...buttonStyle, marginTop: "10px", backgroundColor: "#e74c3c", borderColor: "#c0392b" }} onClick={() => { setStep(1); setMessage(""); }} disabled={isLoading}>
                ⬅ Back to Email
              </button>
            )}
          </form>
        )}

        {step === 4 && (
          <div style={{ padding: "20px", backgroundColor: "#f8f9fa", borderRadius: "6px", border: "1px solid #e9ecef" }}>
            <p style={{ color: "#333", margin: 0 }}>Redirecting to dashboard...</p>
          </div>
        )}

        {message && (
          <div style={{ marginTop: "20px", padding: "12px", backgroundColor: message.includes("Invalid") ? "#ffeaea" : "#e8f7ef", borderRadius: "6px", border: `1px solid ${message.includes("Invalid") ? "#ffcccc" : "#c3e6cb"}`, color: message.includes("Invalid") ? "#d63031" : "#155724", fontSize: "10pt" }}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
