import React, { useEffect, useState } from "react";

// ---------- Styles ----------
const modalOverlay = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: "rgba(0,0,0,0.6)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "20px",
  zIndex: 1000,
};

const modalBox = {
  background: "#0B1A33",
  padding: "20px",
  width: "55%",
  maxHeight: "80%",
  overflowY: "auto",
  borderRadius: "8px",
};

const tableBase = {
  width: "1000px",
  borderCollapse: "collapse",
  marginTop: "15px",
};

const thStyle = {
  textAlign: "left",
  borderBottom: "2px solid #ccc",
};

const tdRow = {
  borderBottom: "1px solid #eee",
};


export default function CompareTab() {
  const [rfps, setRfps] = useState([]);
  const [selectedRfp, setSelectedRfp] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
  let isMounted = true;

  async function load() {
    try {
      const res = await fetch("/api/rfps/summary");
      const data = await res.json();
      if (isMounted) setRfps(data);
    } catch {
      alert("Failed to load RFPs");
    }
  }

  load();

  return () => {
    isMounted = false;
  };
}, []);

  async function openCompareModal(rfp) {
    setSelectedRfp(rfp);
    setComparisonData(null);
    setModalOpen(true);
    setIsLoading(true);

    try {
      const res = await fetch(`/api/rfps/compare/${rfp.rfp_id}`);
      setComparisonData(await res.json());
    } catch {
      alert("Failed to fetch comparison.");
    }

    setIsLoading(false);
  }

  function closeModal() {
    setModalOpen(false);
    setComparisonData(null);
  }

  return (
    <div>
      <h3>RFP List</h3>

      <table style={tableBase}>
        <thead>
          <tr>
            <th style={thStyle}>RFP Title</th>
            <th style={thStyle}>Created</th>
            <th style={thStyle}>Status</th>
            <th style={thStyle}>View</th>
          </tr>
        </thead>
        <tbody>
          {rfps.map((r) => (
            <tr key={r.rfp_id} style={tdRow}>
              <td>{r.title}</td>
              <td>{new Date(r.rfp_created_at).toLocaleDateString()}</td>
              <td>{r.proposal_count || "0"} proposals</td>
              <td>
                <button onClick={() => openCompareModal(r)} disabled={r.proposal_count === 0}>🔍 View</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modalOpen && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <h3>Comparison - {selectedRfp?.title}</h3>

            {isLoading && (
              <p style={{ fontStyle: "italic", opacity: 0.7 }}>
                Loading comparison…
              </p>
            )}

            {comparisonData && (
              <>
                <table style={tableBase}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Vendor</th>
                      <th style={thStyle}>Total Price</th>
                      <th style={thStyle}>Delivery</th>
                      <th style={thStyle}>Warranty</th>
                      <th style={thStyle}>Payment Terms</th>
                      <th style={thStyle}>Completeness</th>
                      <th style={thStyle}>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonData.comparison?.map((c, i) => (
                      <tr key={i} style={tdRow}>
                        <td>{c.vendor_name}</td>
                        <td>{c.final_offer_price ? `$${c.final_offer_price}` : "—"}</td>
                        <td>{c.delivery_time_days ? `${c.delivery_time_days} days` : "—"}</td>
                        <td>{c.warranty || "—"}</td>
                        <td>{c.payment_terms || "—"}</td>
                        <td>{c.completeness_score === 0 ? "Invalid" : "Valid"}</td>
                        <td>{c.total_score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div
                  style={{
                    background: "#0B1A33",
                    padding: "15px",
                    marginTop: "20px",
                    borderRadius: "6px",
                    border: "1px solid #ddd",
                    width: "90%"
                  }}
                >
                  <h4>Summary</h4>
                  <p>{comparisonData.summary}</p>
                </div>
              </>
            )}

            <div style={{ textAlign: "right", marginTop: "20px" }}>
              <button onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
