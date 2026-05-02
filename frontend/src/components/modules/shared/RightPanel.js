// frontend/components/RightPanel.js
import React from "react";
import CalendarPage from "./CalendarPage";
import POReleased from "./POReleased";
import AddSchedPage from "./AddSchedPage";

export default function RightPanel({ selectedPage, onSelectPage, pageData }) {
  let Content;

  switch (selectedPage) {
    case "calendar":
      Content = () => <CalendarPage onSelectPage={onSelectPage} />;
      break;
    case "poreleased":
      Content = POReleased;
      break;
    case "addschedule":
      Content = () => (
        <AddSchedPage data={pageData} onSelectPage={onSelectPage} />
      );
      break;
    default:
      Content = () => <div>Select a page</div>;
  }

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: "10px",
        border: "none",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <Content />
    </div>
  );
}
