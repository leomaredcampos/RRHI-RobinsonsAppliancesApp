// frontend/components/DCInboundLeft.js
import { useRouter } from "next/router";

export default function DCInboundLeft({ usertype, onSelectPage, onBackToMain, userInfo }) {
  const router = useRouter();

  const handleBackToMain = () => {
    if (onBackToMain) {
      onBackToMain();
    } else {
      router.push('/dashboard');
    }
  };

  const robinsonsFont = {
    fontFamily: "Robinsons, sans-serif",
    fontSize: "11px",
  };

  const baseBtn = {
    ...robinsonsFont,
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: "2px solid black",
    padding: "10px 5px",
    textAlign: "center",
    fontWeight: "normal",
    cursor: "pointer",
    color: "black",
    transition: "color 0.15s, border-color 0.15s",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  };

  const hoverInBlue = (e) => {
    e.currentTarget.style.color = "#007bff";
    e.currentTarget.style.borderBottomColor = "#007bff";
  };

  const hoverOutBlue = (e) => {
    e.currentTarget.style.color = "black";
    e.currentTarget.style.borderBottomColor = "black";
  };

  // Check if user is Vendor based on deptx
  const isVendor = userInfo?.deptx?.toLowerCase() === 'vendor';

  // If Vendor, show limited buttons. Otherwise, show all buttons.
  let availableButtons = [];
  
  if (isVendor) {
    availableButtons = [
      { key: "calendar", label: "Calendar" },
      { key: "dashboard", label: "Dashboard" },
    ];
  } else {
    availableButtons = [
      { key: "calendar", label: "Calendar" },
      { key: "poreleased", label: "PO-Released" },
      { key: "vendor", label: "Vendor" },
      { key: "setup", label: "Setup" },
      { key: "dashboard", label: "Dashboard" },
    ];
  }

  return (
    <div
      style={{
        ...robinsonsFont,
        width: "220px",
        padding: "15px",
        height: "90vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#fff",
        borderRight: "1px solid #e0e0e0",
        background: "linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%)",
        boxSizing: "border-box",
      }}
    >
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "flex-start",
      }}>
        {availableButtons.map((btn) => (
          <button
            key={btn.key}
            style={baseBtn}
            onClick={() => onSelectPage(btn.key)}
            onMouseEnter={hoverInBlue}
            onMouseLeave={hoverOutBlue}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        alignItems: "center",
        marginTop: "auto",
      }}>
        <button
          style={baseBtn}
          onClick={handleBackToMain}
          onMouseEnter={hoverInBlue}
          onMouseLeave={hoverOutBlue}
        >
          Back to Main Page
        </button>
      </div>
    </div>
  );
}
