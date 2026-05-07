import React, { useState, useEffect, useCallback } from "react";
import Header from "./components/Header";
import AuctionCard from "./components/AuctionCard";
import MintForm from "./components/MintForm";
import { useWallet } from "./hooks/useWallet";
import { useContract } from "./hooks/useContract";
import "./App.css";

export default function App() {
  const { account, provider, signer, isOwner, error: walletError, loading: walletLoading, connect, disconnect } = useWallet();
  const { fetchAllSpots, placeBid, endAuction, checkAutoFinalize, mintNFT, loading: contractLoading, error: contractError } = useContract(signer, provider);

  const [spots, setSpots] = useState([]);
  const [loadingSpots, setLoadingSpots] = useState(false);
  const [filter, setFilter] = useState("all"); // all | active | ended

  const loadSpots = useCallback(async () => {
    setLoadingSpots(true);
    const data = await fetchAllSpots();
    setSpots(data);
    setLoadingSpots(false);
  }, [fetchAllSpots]);

  useEffect(() => {
    if (provider) loadSpots();
  }, [provider, loadSpots]);

  const handleBid = async (tokenId, amount) => {
    const ok = await placeBid(tokenId, amount);
    if (ok) await loadSpots();
  };

  const handleEnd = async (tokenId) => {
    const ok = await endAuction(tokenId);
    if (ok) await loadSpots();
  };

  const handleAutoFinalize = async (tokenId) => {
    const ok = await checkAutoFinalize(tokenId);
    if (ok) await loadSpots();
  };

  const handleMint = async (data) => {
    const ok = await mintNFT(data);
    if (ok) await loadSpots();
    return ok;
  };

  const filteredSpots = spots.filter((s) => {
    if (filter === "active") return !s.auctionEnded && !s.sold;
    if (filter === "ended") return s.auctionEnded || s.sold;
    return true;
  });

  return (
    <div className="app">
      <Header
        account={account}
        onConnect={connect}
        onDisconnect={disconnect}
        loading={walletLoading}
      />

      <main className="main">
        {/* Errors */}
        {(walletError || contractError) && (
          <div className="error-banner">
            ⚠️ {walletError || contractError}
          </div>
        )}

        {/* Not connected */}
        {!provider && (
          <div className="hero">
            <div className="hero-emoji">🏆</div>
            <h1 className="hero-title">Bid on Exclusive Training Sessions</h1>
            <p className="hero-sub">
              Connect your MetaMask wallet to Sepolia testnet and join the auction
              for one-on-one sessions with world-class athletes and coaches.
            </p>
            <button className="hero-btn" onClick={connect} disabled={walletLoading}>
              {walletLoading ? "Connecting..." : "🦊 Connect MetaMask"}
            </button>
          </div>
        )}

        {/* Connected */}
        {provider && (
          <>
            {/* Owner mint panel */}
            {isOwner && (
              <div className="owner-panel">
                <div className="owner-badge">👑 Owner Panel</div>
                <MintForm onMint={handleMint} loading={contractLoading} />
              </div>
            )}

            {/* Filter tabs */}
            <div className="filter-bar">
              {["all", "active", "ended"].map((f) => (
                <button
                  key={f}
                  className={`filter-btn ${filter === f ? "active" : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f === "all" ? "All NFTs" : f === "active" ? "🟢 Active" : "🔴 Ended"}
                </button>
              ))}
              <button className="refresh-btn" onClick={loadSpots} disabled={loadingSpots}>
                {loadingSpots ? "Loading..." : "🔄 Refresh"}
              </button>
            </div>

            {/* Grid */}
            {loadingSpots ? (
              <div className="loading">
                <div className="spinner" />
                <p>Loading auctions from blockchain...</p>
              </div>
            ) : filteredSpots.length === 0 ? (
              <div className="empty">
                <span style={{ fontSize: "48px" }}>🏅</span>
                <p>
                  {spots.length === 0
                    ? "No training spots have been minted yet."
                    : "No spots match this filter."}
                </p>
              </div>
            ) : (
              <div className="grid">
                {filteredSpots.map((spot) => (
                  <AuctionCard
                    key={spot.tokenId}
                    spot={spot}
                    account={account}
                    isOwner={isOwner}
                    onBid={handleBid}
                    onEndAuction={handleEnd}
                    onAutoFinalize={handleAutoFinalize}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <p>GymAuction · Sepolia Testnet · Built with Solidity + React</p>
      </footer>
    </div>
  );
}
