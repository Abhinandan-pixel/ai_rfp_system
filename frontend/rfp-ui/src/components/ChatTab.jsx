import React, { useState } from "react";

export default function ChatTab() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! What would you like to procure today?",
    },
  ]);

  const [currentRfp, setCurrentRfp] = useState(null);
  const [input, setInput] = useState("");
  const [isRfpComplete, setIsRfpComplete] = useState(false);
  const [savingRfp, setSavingRfp] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  async function sendMessage(saveRfp = false) {
    if (!saveRfp) {
      if (input.trim().length === 0) return;
      const userMsg = { role: "user", content: input };
      setMessages([...messages, userMsg]);
    }

    const body = {
      messages: saveRfp
        ? messages
        : [...messages, { role: "user", content: input }],
      current_rfp: currentRfp,
      saveRfp,
    };

    setInput("");
    setIsThinking(true);
    const res = await fetch("/api/rfps/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    setIsThinking(false);

    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: data.assistant_message },
    ]);

    if (data.updated_rfp) {
      setCurrentRfp(data.updated_rfp);
    }

    setIsRfpComplete(data.is_rfp_complete || false);

    if (saveRfp) {
      setSavingRfp(false);
      setMessages([
        {
          role: "assistant",
          content: "Hello! What would you like to procure today?",
        },
      ]);
      alert("RFP saved to database!");
    }
  }

  return (
    <div
      style={{
        width: "1000px",
        verticalAlign: "top",
        marginRight: "20px",
      }}
    >
      <div
        style={{
          height: "400px",
          border: "1px solid #ccc",
          padding: "10px",
          overflowY: "auto",
          marginBottom: "15px",
        }}
      >
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              marginBottom: "10px",
            }}
          >
            <strong>{m.role === "assistant" ? "AI: " : "You: "}</strong>
            {m.content}
          </div>
        ))}
        {isRfpComplete ? JSON.stringify(currentRfp) : ""}
        {isThinking && (
          <div style={{ opacity: 0.6, fontStyle: "italic" }}>
            AI is thinking…
          </div>
        )}
      </div>
      <div>
        <input
          style={{ width: "85%", padding: "8px" }}
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button onClick={() => sendMessage(false)} style={{ marginLeft: 10 }}>
          Send
        </button>
      </div>
      {isRfpComplete && (
        <div style={{ marginTop: 15 }}>
          <p>The RFP is complete. You may finalize it.</p>
          <button
            onClick={() => {
              setSavingRfp(true);
              sendMessage(true);
            }}
            disabled={savingRfp}
          >
            {savingRfp ? "Saving..." : "Finalize & Save RFP"}
          </button>
        </div>
      )}
    </div>
  );
}
