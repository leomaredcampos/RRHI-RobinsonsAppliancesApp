import React from "react";

export default function ITReport({ children }) {
  return (
    <div
      style={{
        flexGrow: 1,
        display: "flex",
        flexDirection: "column",
        backgroundColor: "transparent",
        padding: "20px",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
      }}
    >
      {/* Empty placeholder content */}
      {children || <div>Report Form</div>}
    </div>
  );
}
