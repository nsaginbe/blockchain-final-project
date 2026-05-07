import React from "react";

export default function Header({ account, onConnect, onDisconnect, loading }) {
  const short = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : "";

  return (
    <header style={styles.header}>
      <div style={styles.logo}>
        <span style={styles.emoji}>🏋️</span>
        <span style={styles.title}>GymAuction</span>
        <span style={styles.subtitle}>Premium Training Spots on Sepolia</span>
      </div>
      <div style={styles.wallet}>
        {account ? (
          <div style={styles.connected}>
            <span style={styles.dot} />
            <span style={styles.address}>{short(account)}</span>
            <button style={styles.disconnectBtn} onClick={onDisconnect}>
              Disconnect
            </button>
          </div>
        ) : (
          <button style={styles.connectBtn} onClick={onConnect} disabled={loading}>
            {loading ? "Connecting..." : "🦊 Connect MetaMask"}
          </button>
        )}
      </div>
    </header>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 32px",
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
    borderBottom: "1px solid #0f3460",
    boxShadow: "0 2px 20px rgba(0,0,0,0.3)",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  emoji: { fontSize: "28px" },
  title: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#e94560",
    letterSpacing: "1px",
  },
  subtitle: {
    fontSize: "12px",
    color: "#8892b0",
    marginLeft: "8px",
  },
  wallet: { display: "flex", alignItems: "center" },
  connected: { display: "flex", alignItems: "center", gap: "10px" },
  dot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "#64ffda",
    boxShadow: "0 0 6px #64ffda",
  },
  address: {
    color: "#ccd6f6",
    fontFamily: "monospace",
    fontSize: "14px",
    background: "#0f3460",
    padding: "4px 10px",
    borderRadius: "6px",
  },
  disconnectBtn: {
    background: "transparent",
    border: "1px solid #e94560",
    color: "#e94560",
    padding: "6px 14px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
    transition: "all 0.2s",
  },
  connectBtn: {
    background: "linear-gradient(135deg, #e94560, #c0392b)",
    border: "none",
    color: "#fff",
    padding: "10px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    boxShadow: "0 4px 15px rgba(233,69,96,0.4)",
    transition: "all 0.2s",
  },
};
