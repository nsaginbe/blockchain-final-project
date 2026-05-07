import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";

const SEPOLIA_CHAIN_ID = "0xaa36a7";

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkOwner = useCallback(async (signerInstance, contractAddress) => {
    try {
      const { CONTRACT_ABI } = await import("../contract/contractConfig");
      const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, signerInstance);
      const owner = await contract.owner();
      const addr = await signerInstance.getAddress();
      setIsOwner(owner.toLowerCase() === addr.toLowerCase());
    } catch {
      setIsOwner(false);
    }
  }, []);

  const connect = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      if (!window.ethereum) {
        setError("MetaMask не найден. Установи MetaMask и обнови страницу.");
        return;
      }

      // Switch to Sepolia
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: SEPOLIA_CHAIN_ID }],
        });
      } catch (switchError) {
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [{
              chainId: SEPOLIA_CHAIN_ID,
              chainName: "Sepolia Testnet",
              nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
              rpcUrls: ["https://rpc.sepolia.org"],
              blockExplorerUrls: ["https://sepolia.etherscan.io"],
            }],
          });
        }
      }

      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await web3Provider.send("eth_requestAccounts", []);
      const web3Signer = await web3Provider.getSigner();

      setProvider(web3Provider);
      setSigner(web3Signer);
      setAccount(accounts[0]);

      const { CONTRACT_ADDRESS } = await import("../contract/contractConfig");
      await checkOwner(web3Signer, CONTRACT_ADDRESS);
    } catch (err) {
      setError("Не удалось подключить кошелёк: " + err.message);
    } finally {
      setLoading(false);
    }
  }, [checkOwner]);

  const disconnect = useCallback(() => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setIsOwner(false);
  }, []);

  // Listen for account changes
  useEffect(() => {
    if (!window.ethereum) return;
    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) disconnect();
      else setAccount(accounts[0]);
    };
    window.ethereum.on("accountsChanged", handleAccountsChanged);
    return () => window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
  }, [disconnect]);

  return { account, provider, signer, isOwner, error, loading, connect, disconnect };
}
