import { useState, useCallback } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../contract/contractConfig";

export function useContract(signer, provider) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getContract = useCallback((withSigner = false) => {
    const signerOrProvider = withSigner ? signer : provider;
    if (!signerOrProvider) return null;
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signerOrProvider);
  }, [signer, provider]);

  const fetchAllSpots = useCallback(async () => {
    setError(null);
    try {
      const contract = getContract(false);
      if (!contract) return [];
      const ids = await contract.getAllTokenIds();
      const spots = await Promise.all(
        ids.map(async (id) => {
          const spot = await contract.getSpot(id);
          let uri = "";
          let image = "";
          try {
            uri = await contract.tokenURI(id);
            // Convert ipfs:// to https gateway
            const gatewayUri = uri.replace("ipfs://", "https://nftstorage.link/ipfs/");
            const res = await fetch(gatewayUri);
            const meta = await res.json();
            image = meta.image
              ? meta.image.replace("ipfs://", "https://nftstorage.link/ipfs/")
              : "";
          } catch {
            image = "";
          }
          return {
            tokenId: Number(spot.tokenId),
            coachName: spot.coachName,
            trainingDate: spot.trainingDate,
            description: spot.description,
            location: spot.location,
            seller: spot.seller,
            highestBidder: spot.highestBidder,
            highestBid: ethers.formatEther(spot.highestBid),
            lastBidTime: Number(spot.lastBidTime),
            auctionEnded: spot.auctionEnded,
            sold: spot.sold,
            image,
          };
        })
      );
      return spots;
    } catch (err) {
      setError("Ошибка загрузки: " + err.message);
      return [];
    }
  }, [getContract]);

  const placeBid = useCallback(async (tokenId, bidEth) => {
    setLoading(true);
    setError(null);
    try {
      const contract = getContract(true);
      if (!contract) throw new Error("Нет подключения");
      const tx = await contract.placeBid(tokenId, {
        value: ethers.parseEther(bidEth.toString()),
      });
      await tx.wait();
      return true;
    } catch (err) {
      setError(err.reason || err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [getContract]);

  const endAuction = useCallback(async (tokenId) => {
    setLoading(true);
    setError(null);
    try {
      const contract = getContract(true);
      if (!contract) throw new Error("Нет подключения");
      const tx = await contract.endAuction(tokenId);
      await tx.wait();
      return true;
    } catch (err) {
      setError(err.reason || err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [getContract]);

  const checkAutoFinalize = useCallback(async (tokenId) => {
    setLoading(true);
    setError(null);
    try {
      const contract = getContract(true);
      if (!contract) throw new Error("Нет подключения");
      const tx = await contract.checkAndFinalizeAuction(tokenId);
      await tx.wait();
      return true;
    } catch (err) {
      setError(err.reason || err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [getContract]);

  const mintNFT = useCallback(async ({ coachName, trainingDate, description, location, tokenURI, startingBid }) => {
    setLoading(true);
    setError(null);
    try {
      const contract = getContract(true);
      if (!contract) throw new Error("Нет подключения");
      const tx = await contract.mintTrainingSpot(
        coachName,
        trainingDate,
        description,
        location,
        tokenURI,
        ethers.parseEther(startingBid.toString())
      );
      await tx.wait();
      return true;
    } catch (err) {
      setError(err.reason || err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [getContract]);

  return { fetchAllSpots, placeBid, endAuction, checkAutoFinalize, mintNFT, loading, error };
}
