import React, { useState } from "react";

export default function AuctionCard({ spot, account, isOwner, onBid, onEndAuction, onAutoFinalize }) {
  const [bidAmount, setBidAmount] = useState("");
  const [bidding, setBidding] = useState(false);

  const isActive = !spot.auctionEnded && !spot.sold;
  const timeLeft = getTimeLeft(spot.lastBidTime);
  const isExpired = timeLeft === null;

  const short = (addr) =>
    addr && addr !== "0x0000000000000000000000000000000000000000"
      ? `${addr.slice(0, 6)}...${addr.slice(-4)}`
      : "None";

  const handleBid = async () => {
    if (!bidAmount || parseFloat(bidAmount) <= parseFloat(spot.highestBid)) {
      alert(`Ставка должна быть выше ${spot.highestBid} ETH`);
      return;
    }
    setBidding(true);
    await onBid(spot.tokenId, bidAmount);
    setBidAmount("");
    setBidding(false);
  };

  return (
    <div style={styles.card}>
      {/* Image */}
      <div style={styles.imageWrapper}>
        {spot.image ? (
          <img src={spot.image} alt={spot.coachName} style={styles.image} />
        ) : (
          <div style={styles.imagePlaceholder}>
            <span style={{ fontSize: "48px" }}>🏅</span>
            <span style={{ color: "#8892b0", fontSize: "13px" }}>No image</span>
          </div>
        )}
        <div style={{ ...styles.badge, background: isActive ? (isExpired ? "#f39c12" : "#27ae60") : "#e94560" }}>
          {spot.sold ? "SOLD" : spot.auctionEnded ? "ENDED" : isExpired ? "EXPIRING" : "LIVE"}
        </div>
        <div style={styles.tokenBadge}>#{spot.tokenId}</div>
      </div>

      {/* Body */}
      <div style={styles.body}>
        <h3 style={styles.coach}>{spot.coachName}</h3>
        <p style={styles.meta}>📅 {spot.trainingDate}</p>
        <p style={styles.meta}>📍 {spot.location}</p>
        <p style={styles.description}>{spot.description}</p>

        <div style={styles.bidInfo}>
          <div style={styles.bidRow}>
            <span style={styles.bidLabel}>Current Bid</span>
            <span style={styles.bidValue}>{spot.highestBid} ETH</span>
          </div>
          <div style={styles.bidRow}>
            <span style={styles.bidLabel}>Leader</span>
            <span style={styles.bidder}>{short(spot.highestBidder)}</span>
          </div>
          {isActive && !isExpired && (
            <div style={styles.bidRow}>
              <span style={styles.bidLabel}>⏱ Time left</span>
              <span style={{ color: "#64ffda", fontWeight: 600 }}>{timeLeft}</span>
            </div>
          )}
        </div>

        {/* Bid input */}
        {isActive && account && account.toLowerCase() !== spot.seller.toLowerCase() && (
          <div style={styles.bidInputArea}>
            <input
              type="number"
              step="0.001"
              min={parseFloat(spot.highestBid) + 0.001}
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              placeholder={`> ${spot.highestBid} ETH`}
              style={styles.input}
            />
            <button
              onClick={handleBid}
              disabled={bidding || !bidAmount}
              style={styles.bidBtn}
            >
              {bidding ? "Placing..." : "Place Bid"}
            </button>
          </div>
        )}

        {/* Auto-finalize button */}
        {isActive && isExpired && account && (
          <button
            onClick={() => onAutoFinalize(spot.tokenId)}
            style={styles.finalizeBtn}
          >
            ⏰ Finalize (24h passed)
          </button>
        )}

        {/* Owner controls */}
        {isOwner && isActive && (
          <button
            onClick={() => onEndAuction(spot.tokenId)}
            style={styles.endBtn}
          >
            🔒 End Auction (Owner)
          </button>
        )}

        {!account && isActive && (
          <p style={styles.connectHint}>Connect wallet to place a bid</p>
        )}
      </div>
    </div>
  );
}

function getTimeLeft(lastBidTime) {
  const deadline = lastBidTime * 1000 + 24 * 60 * 60 * 1000;
  const now = Date.now();
  const diff = deadline - now;
  if (diff <= 0) return null;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
}

const styles = {
  card: {
    background: "#16213e",
    borderRadius: "16px",
    overflow: "hidden",
    border: "1px solid #0f3460",
    boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
    display: "flex",
    flexDirection: "column",
    transition: "transform 0.2s",
  },
  imageWrapper: { position: "relative", height: "200px", background: "#0f3460" },
  image: { width: "100%", height: "100%", objectFit: "cover" },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },
  badge: {
    position: "absolute",
    top: "12px",
    left: "12px",
    padding: "4px 10px",
    borderRadius: "20px",
    color: "#fff",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "1px",
  },
  tokenBadge: {
    position: "absolute",
    top: "12px",
    right: "12px",
    background: "rgba(0,0,0,0.6)",
    color: "#ccd6f6",
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
  },
  body: { padding: "20px", display: "flex", flexDirection: "column", gap: "10px" },
  coach: { margin: 0, color: "#e94560", fontSize: "20px", fontWeight: "700" },
  meta: { margin: 0, color: "#8892b0", fontSize: "13px" },
  description: { color: "#ccd6f6", fontSize: "14px", lineHeight: "1.5", margin: 0 },
  bidInfo: {
    background: "#0f3460",
    borderRadius: "10px",
    padding: "12px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  bidRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  bidLabel: { color: "#8892b0", fontSize: "13px" },
  bidValue: { color: "#64ffda", fontWeight: "700", fontSize: "16px" },
  bidder: { color: "#ccd6f6", fontFamily: "monospace", fontSize: "13px" },
  bidInputArea: { display: "flex", gap: "8px" },
  input: {
    flex: 1,
    background: "#0f3460",
    border: "1px solid #1a4a8a",
    borderRadius: "8px",
    color: "#ccd6f6",
    padding: "10px 12px",
    fontSize: "14px",
    outline: "none",
  },
  bidBtn: {
    background: "linear-gradient(135deg, #e94560, #c0392b)",
    border: "none",
    color: "#fff",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
    whiteSpace: "nowrap",
  },
  finalizeBtn: {
    background: "#f39c12",
    border: "none",
    color: "#fff",
    padding: "10px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    width: "100%",
  },
  endBtn: {
    background: "transparent",
    border: "1px solid #e94560",
    color: "#e94560",
    padding: "10px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    width: "100%",
  },
  connectHint: { color: "#8892b0", fontSize: "13px", textAlign: "center", margin: 0 },
};
