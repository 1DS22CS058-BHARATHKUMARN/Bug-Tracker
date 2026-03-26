import React from "react";
import "../styles/spinner.css";

function Spinner({ fullPage = false }) {
  if (fullPage) {
    return (
      <div className="spinner-fullpage">
        <div className="spinner-ring" />
      </div>
    );
  }

  return (
    <div className="spinner-wrapper">
      <div className="spinner-ring" />
    </div>
  );
}

export default Spinner;