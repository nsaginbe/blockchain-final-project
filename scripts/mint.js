const { ethers } = require("hardhat");

const CONTRACT_ADDRESS = "YOUR_CONTRACT_ADDRESS_HERE";

const sampleSpots = [
  {
    coachName: "Mike Tyson",
    trainingDate: "2025-07-15 10:00",
    description: "One-on-one boxing session with Mike Tyson. Learn footwork, jabs, and defense.",
    location: "Las Vegas Training Center, Nevada",
    tokenURI: "",
    startingBid: ethers.parseEther("0.01"),
  },
  {
    coachName: "Serena Williams",
    trainingDate: "2025-07-20 14:00",
    description: "Exclusive tennis coaching session with Serena Williams. Serving techniques and rally drills.",
    location: "Wimbledon Practice Courts, London",
    tokenURI: "",
    startingBid: ethers.parseEther("0.015"),
  },
  {
    coachName: "Cristiano Ronaldo",
    trainingDate: "2025-07-25 09:00",
    description: "Football training with CR7. Shooting, dribbling and fitness routines.",
    location: "Al Nassr Training Facility, Riyadh",
    tokenURI: "",
    startingBid: ethers.parseEther("0.02"),
  },
];

async function main() {
  const [owner] = await ethers.getSigners();
  console.log("Minting NFTs with account:", owner.address);

  const GymAuction = await ethers.getContractAt("GymAuction", CONTRACT_ADDRESS);

  for (const spot of sampleSpots) {
    const tx = await GymAuction.mintTrainingSpot(
      spot.coachName,
      spot.trainingDate,
      spot.description,
      spot.location,
      spot.tokenURI,
      spot.startingBid
    );
    await tx.wait();
    console.log(`✅ Minted NFT for ${spot.coachName}`);
  }

  console.log("\nAll NFTs minted successfully!");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
