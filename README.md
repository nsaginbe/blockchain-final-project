# 🏋️ GymAuction - NFT Auction for Premium Training Spots

Decentralized application on Sepolia testnet for auctioning exclusive gym training sessions with celebrity coaches.

---

## 📁 Project Structure

```
gym-auction/
├── contracts/
│   └── GymAuction.sol          ← ERC-721 smart contract
├── scripts/
│   ├── deploy.js               ← Deploy to Sepolia
│   └── mint.js                 ← Mint sample NFTs
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.js       ← Wallet connection
│   │   │   ├── AuctionCard.js  ← NFT card with bidding
│   │   │   └── MintForm.js     ← Owner: mint new NFTs
│   │   ├── hooks/
│   │   │   ├── useWallet.js    ← MetaMask logic
│   │   │   ├── useContract.js  ← Contract interactions
│   │   ├── contract/
│   │   │   └── contractConfig.js ← ABI + address
│   │   └── App.js
├── hardhat.config.js
├── .env.example
└── README.md
```

---

## 🚀 Setup Guide (Step by Step)

### Step 1 - Prerequisites

- Install [Node.js](https://nodejs.org/) (v18+)
- Install [MetaMask](https://metamask.io/) browser extension
- Get Sepolia test ETH from [https://sepoliafaucet.com](https://sepoliafaucet.com)

### Step 2 - Install Hardhat dependencies

```bash
cd gym-auction
npm install
```

### Step 3 - Configure environment

```bash
cp .env.example .env
```

Edit `.env`:
```
PRIVATE_KEY=your_metamask_private_key
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/your_infura_key
```

**Getting PRIVATE_KEY:**
MetaMask → click account name → three dots → Account details → Show private key

**Getting SEPOLIA_RPC_URL:**
1. Go to https://app.infura.io
2. Register & create a new project
3. Copy the Sepolia HTTPS endpoint

### Step 4 - Compile & Deploy

```bash
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
```

Copy the deployed address from the output.

### Step 5 - Configure Frontend

Open `frontend/src/contract/contractConfig.js` and:
1. Paste the deployed contract address into `CONTRACT_ADDRESS`
2. Copy the full ABI from `artifacts/contracts/GymAuction.sol/GymAuction.json` → `abi` field and paste into `CONTRACT_ABI`

### Step 6 - Run Frontend

```bash
cd frontend
npm install
npm start
```

Open http://localhost:3000

### Step 7 - Mint NFTs (optional via script)

Edit `scripts/mint.js`:
1. Set `CONTRACT_ADDRESS` to your deployed address
2. Sample metadata URI is intentionally empty; no image/IPFS storage is used

```bash
npx hardhat run scripts/mint.js --network sepolia
```

Or use the **Owner Panel** in the frontend UI to mint directly.

---

## ✨ Features

| Feature | Description |
|---|---|
| ERC-721 NFTs | Each training spot is a unique token |
| Auction bidding | Users can place higher bids |
| Auto-close | Auction closes after 24h of no bids |
| Manual close | Owner can end auction anytime |
| MetaMask auth | Wallet-based authentication |
| Owner panel | Mint new NFTs from the UI |

---

## 🔐 Security

- Only the contract owner can mint NFTs and end auctions manually
- Bids must always be higher than the current highest bid
- Sellers cannot bid on their own NFTs
- Once an NFT is sold, it cannot be re-auctioned
- Previous bidders are automatically refunded when outbid

---

## 🌐 Sepolia Resources

- Faucet: https://sepoliafaucet.com
- Explorer: https://sepolia.etherscan.io
- Infura RPC: https://app.infura.io
