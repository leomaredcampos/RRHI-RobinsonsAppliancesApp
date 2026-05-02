import React, { useState } from "react";

export default function MerchBody({ onModuleClick }) {
  // Isang button lang para sa Merch
  const buttons = ["PIA"];
  const [hovered, setHovered] = useState(null);

  const containerStyle = {
    padding: "20px",
    backgroundColor: "white",
    height: "100vh",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    paddingTop: "40px",
    fontFamily: "'Robinsons', sans-serif", // Robinsons font
  };

  // 1 inch = 96px (square button)
  const buttonSize = "96px";

  const baseBtnStyle = {
    width: buttonSize,
    height: buttonSize,
    backgroundColor: "transparent",
    color: "black",
    border: "1px solid black", // Normal border (not bold/2px)
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "10pt", // 10pt font size
    fontWeight: "normal", // Normal font weight (not bold)
    textAlign: "center",
    whiteSpace: "pre-wrap",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition:
      "background-color 0.3s ease, border 0.3s ease, box-shadow 0.3s ease, transform 0.2s ease",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
    willChange: "transform, box-shadow",
    marginTop: "20px",
    fontFamily: "'Robinsons', sans-serif", // Robinsons font for button
  };

  const hoverBtnStyle = {
    backgroundColor: "rgba(0, 0, 0, 0.03)", // Very light black on hover
    border: "1px solid #666", // Slightly darker gray on hover
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
    transform: "translateY(-1px)",
  };

  const appTextStyle = {
    textAlign: "center",
    color: "#333",
    fontSize: "14px",
    marginTop: "15px",
    fontFamily: "'Robinsons', sans-serif", // Robinsons font for text
  };

  return (
    <div style={containerStyle}>
      {/* Button */}
      {buttons.map((item) => {
        const isHovered = hovered === item;
        return (
          <button
            key={item}
            type="button"
            aria-label={`Open ${item} module`}
            style={{ 
              ...baseBtnStyle, 
              ...(isHovered ? hoverBtnStyle : {}) 
            }}
            onClick={() => onModuleClick(item)}
            onMouseEnter={() => setHovered(item)}
            onMouseLeave={() => setHovered(null)}
          >
            {item}
          </button>
        );
      })}

      {/* "Merch App" text - diretso sa ilalim ng button */}
      <div style={appTextStyle}>
        <p>Merch App</p>
      </div>
    </div>
  );
}