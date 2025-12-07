import React, { useState } from "react";
import ChatTab from "./components/ChatTab";
import VendorsTab from "./components/VendorsTab";
import CompareTab from "./components/CompareTab";

function App() {
  const [activeTab, setActiveTab] = useState("chat");

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h2>AI-Powered RFP System</h2>

      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={() => setActiveTab("chat")}
          style={{ marginRight: 10 }}
        >
          Chat Assistant
        </button>

        <button
          onClick={() => setActiveTab("vendor")}
          style={{ marginRight: 10 }}
        >
          Vendors
        </button>
        <button onClick={() => setActiveTab("compare")} >Compare</button>
      </div>

      {activeTab === "chat" && <ChatTab />}
      {activeTab === "vendor" && <VendorsTab />}
      {activeTab === "compare" && <CompareTab />}
    </div>
  );
}

export default App;
