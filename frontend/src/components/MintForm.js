import React, { useState } from "react";
import { useNFTStorage } from "../hooks/useNFTStorage";

export default function MintForm({ onMint, loading }) {
  const { uploadMetadata, uploading, uploadError } = useNFTStorage();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    coachName: "",
    trainingDate: "",
    description: "",
    location: "",
    startingBid: "0.01",
    image: null,
  });
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const handleSubmit = async () => {
    if (!form.coachName || !form.trainingDate || !form.startingBid) {
      alert("Заполни все обязательные поля");
      return;
    }

    let tokenURI = "ipfs://placeholder";

    if (form.image) {
      const uri = await uploadMetadata({
        name: `Training with ${form.coachName}`,
        description: form.description,
        image: form.image,
        coachName: form.coachName,
        trainingDate: form.trainingDate,
        location: form.location,
      });
      if (!uri) return;
      tokenURI = uri;
    }

    const ok = await onMint({
      coachName: form.coachName,
      trainingDate: form.trainingDate,
      description: form.description,
      location: form.location,
      tokenURI,
      startingBid: form.startingBid,
    });

    if (ok) {
      setSuccess(true);
      setForm({ coachName: "", trainingDate: "", description: "", location: "", startingBid: "0.01", image: null });
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  if (!open) {
    return (
      <div style={{ textAlign: "center", margin: "24px 0" }}>
        <button onClick={() => setOpen(true)} style={styles.openBtn}>
          ➕ Mint New Training Spot NFT
        </button>
      </div>
    );
  }

  return (
    <div style={styles.form}>
      <div style={styles.formHeader}>
        <h3 style={styles.formTitle}>🏋️ Mint New Training Spot</h3>
        <button onClick={() => setOpen(false)} style={styles.closeBtn}>✕</button>
      </div>

      {success && <div style={styles.success}>✅ NFT успешно создан!</div>}
      {uploadError && <div style={styles.error}>{uploadError}</div>}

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

        <label style={styles.label}>Image (uploaded to IPFS)</label>
        <input name="image" type="file" accept="image/*" onChange={handleChange} style={{ ...styles.input, padding: "8px" }} />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading || uploading}
        style={styles.mintBtn}
      >
        {uploading ? "Uploading to IPFS..." : loading ? "Minting..." : "Mint NFT"}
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
  error: { background: "#4a1a1a", color: "#e94560", padding: "10px", borderRadius: "8px", marginBottom: "16px" },
};
