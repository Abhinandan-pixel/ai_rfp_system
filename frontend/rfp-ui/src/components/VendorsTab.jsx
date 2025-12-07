import React, { useEffect, useState } from "react";

export default function VendorsTab() {
  const [vendors, setVendors] = useState([]);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [rfpId, setRfpId] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    loadVendors();
  }, []);

  async function loadVendors() {
    try {
      const res = await fetch("/api/vendors/");
      if (!res.ok) throw new Error();
      const data = await res.json();
      setVendors(data || []);
    } catch (err) {
      alert("Failed to load vendors.");
    }
  }

  function toggleVendor(id) {
    setSelectedVendors(prev =>
      prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
    );
  }

  async function sendRfp() {
    if (selectedVendors.length === 0) {
      alert("Please select at least one vendor.");
      return;
    }
    if (!rfpId.trim()) {
      alert("Please enter a valid RFP ID.");
      return;
    }

    setIsSending(true);

    try {
      const res = await fetch("/api/vendors/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendor_ids: selectedVendors,
          rfp_id: Number(rfpId)
        })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data?.error || "Failed to send RFP.");
      } else {
        alert("Emails sent successfully!");
        setSelectedVendors([]);
        setRfpId("");
      }
    } catch (err) {
      alert("Error sending RFP.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div>
      <h3 style={{ marginBottom: 10 }}>Vendors</h3>
      <div
        style={{
          border: "1px solid #ccc",
          padding: "10px",
          maxHeight: "300px",
          overflowY: "auto",
          marginBottom: "20px",

          borderRadius: 6
        }}
      >
        {vendors.length === 0 ? (
          <p style={{ opacity: 0.7 }}>No vendors found.</p>
        ) : (
          vendors.map(v => (
            <div key={v.id} style={{ marginBottom: "8px" }}>
              <label style={{ cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={selectedVendors.includes(v.id)}
                  onChange={() => toggleVendor(v.id)}
                  style={{ marginRight: 8 }}
                />
                {v.name} — {v.email}
              </label>
            </div>
          ))
        )}
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label>
          RFP ID to send:
          <input
            type="number"
            value={rfpId}
            onChange={e => setRfpId(e.target.value)}
            style={{
              padding: "6px",
              width: "120px",
              marginLeft: 8,
              borderRadius: 4,
              border: "1px solid #ccc"
            }}
            placeholder="1"
          />
        </label>
      </div>

      <button
        onClick={sendRfp}
        disabled={isSending}
        style={{
          padding: "8px 14px",
          borderRadius: 5,
          background: isSending ? "#ccc" : "#007bff",
          color: "#fff",
          border: "none",
          cursor: "pointer"
        }}
      >
        {isSending ? "Sending..." : "Send RFP to Selected Vendors"}
      </button>
    </div>
  );
}
