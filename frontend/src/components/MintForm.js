import React, { useState } from "react";

export default function MintForm({ onMint, loading }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    coachName: "",
    trainingDate: "",
    description: "",
    location: "",
    startingBid: "0.01",
  });
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!form.coachName || !form.trainingDate || !form.startingBid) {
      alert("Fill in all required fields");
      return;
    }

    const ok = await onMint({
      coachName: form.coachName,
      trainingDate: form.trainingDate,
      description: form.description,
      location: form.location,
      tokenURI: "",
      startingBid: form.startingBid,
    });

    if (ok) {
      setSuccess(true);
      setForm({ coachName: "", trainingDate: "", description: "", location: "", startingBid: "0.01" });
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  if (!open) {
    return (
      <div style={{ textAlign: "center", margin: "24px 0" }}>
        <button onClick={() => setOpen(true)} style={styles.openBtn}>
          Mint New Training Spot NFT
        </button>
      </div>
    );
  }

  return (
    <div style={styles.form}>
      <div style={styles.formHeader}>
        <h3 style={styles.formTitle}>Mint New Training Spot</h3>
        <button onClick={() => setOpen(false)} style={styles.closeBtn}>x</button>
      </div>

      {success && <div style={styles.success}>NFT created successfully.</div>}

      <div style={styles.grid}>
        <label style={styles.label}>Coach Name *</label>
        <input name="coachName" value={form.coachName} onChange={handleChange} style={styles.input} placeholder="Mike Tyson" />

        <label style={styles.label}>Training Date & Time *</label>
        <input name="trainingDate" type="datetime-local" value={form.trainingDate} onChange={handleChange} style={styles.input} />

        <label style={styles.label}>Description</label>
        <textarea name="description" value={form.description} onChange={handleChange} style={{ ...styles.input, minHeight: "80px", resize: "vertical" }} placeholder="Describe the training session..." />

        <label style={styles.label}>Location</label>
        <input name="location" value={form.location} onChange={handleChange} style={styles.input} placeholder="Las Vegas, Nevada" />

        <label style={styles.label}>Starting Bid (ETH) *</label>
        <input name="startingBid" type="number" step="0.001" min="0.001" value={form.startingBid} onChange={handleChange} style={styles.input} />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        style={styles.mintBtn}
      >
        {loading ? "Minting..." : "Mint NFT"}
      </button>
    </div>
  );
}

const styles = {
  openBtn: {
    background: "linear-gradient(135deg, #0f3460, #16213e)",
    border: "1px solid #e94560",
    color: "#e94560",
    padding: "12px 24px",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600",
  },
  form: {
    background: "#16213e",
    border: "1px solid #0f3460",
    borderRadius: "16px",
    padding: "24px",
    margin: "24px 0",
    maxWidth: "600px",
    marginInline: "auto",
  },
  formHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  formTitle: { margin: 0, color: "#e94560", fontSize: "18px" },
  closeBtn: { background: "none", border: "none", color: "#8892b0", fontSize: "18px", cursor: "pointer" },
  grid: { display: "flex", flexDirection: "column", gap: "10px" },
  label: { color: "#8892b0", fontSize: "13px", marginBottom: "-4px" },
  input: {
    background: "#0f3460",
    border: "1px solid #1a4a8a",
    borderRadius: "8px",
    color: "#ccd6f6",
    padding: "10px 12px",
    fontSize: "14px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },
  mintBtn: {
    marginTop: "16px",
    width: "100%",
    background: "linear-gradient(135deg, #e94560, #c0392b)",
    border: "none",
    color: "#fff",
    padding: "14px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "15px",
  },
  success: { background: "#1a4a1a", color: "#64ffda", padding: "10px", borderRadius: "8px", marginBottom: "16px" },
};
