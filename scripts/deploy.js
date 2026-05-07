const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying GymAuction contract to Sepolia...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  const GymAuction = await ethers.getContractFactory("GymAuction");
  const contract = await GymAuction.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("\n✅ GymAuction deployed to:", address);
  console.log("\n👉 Copy this address into frontend/src/contract/contractConfig.js");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
