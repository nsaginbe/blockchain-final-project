// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract GymAuction is ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;

    struct TrainingSpot {
        uint256 tokenId;
        string coachName;
        string trainingDate;
        string description;
        string location;
        address payable seller;
        address highestBidder;
        uint256 highestBid;
        uint256 lastBidTime;
        bool auctionEnded;
        bool sold;
    }

    mapping(uint256 => TrainingSpot) public trainingSpots;
    uint256[] public allTokenIds;

    uint256 public constant BID_TIMEOUT = 24 hours;

    event NFTMinted(uint256 tokenId, string coachName, string tokenURI);
    event NewBid(uint256 tokenId, address bidder, uint256 amount);
    event AuctionEnded(uint256 tokenId, address winner, uint256 amount);

    constructor() ERC721("GymTrainingSpot", "GTS") Ownable(msg.sender) {}

    function mintTrainingSpot(
        string memory coachName,
        string memory trainingDate,
        string memory description,
        string memory location,
        string memory tokenURI,
        uint256 startingBid
    ) external onlyOwner {
        uint256 tokenId = _tokenIdCounter++;
        _mint(address(this), tokenId);
        _setTokenURI(tokenId, tokenURI);

        trainingSpots[tokenId] = TrainingSpot({
            tokenId: tokenId,
            coachName: coachName,
            trainingDate: trainingDate,
            description: description,
            location: location,
            seller: payable(owner()),
            highestBidder: address(0),
            highestBid: startingBid,
            lastBidTime: block.timestamp,
            auctionEnded: false,
            sold: false
        });

        allTokenIds.push(tokenId);
        emit NFTMinted(tokenId, coachName, tokenURI);
    }

    function placeBid(uint256 tokenId) external payable {
        TrainingSpot storage spot = trainingSpots[tokenId];

        require(!spot.auctionEnded, "Auction already ended");
        require(!spot.sold, "NFT already sold");
        require(msg.value > spot.highestBid, "Bid must be higher than current highest bid");
        require(msg.sender != spot.seller, "Seller cannot bid on their own NFT");
        require(msg.sender != address(0), "Invalid bidder address");

        if (
            spot.highestBidder != address(0) &&
            block.timestamp >= spot.lastBidTime + BID_TIMEOUT
        ) {
            _finalizeAuction(tokenId);
            payable(msg.sender).transfer(msg.value);
            return;
        }

        if (spot.highestBidder != address(0)) {
            payable(spot.highestBidder).transfer(spot.highestBid);
        }

        spot.highestBidder = msg.sender;
        spot.highestBid = msg.value;
        spot.lastBidTime = block.timestamp;

        emit NewBid(tokenId, msg.sender, msg.value);
    }

    function endAuction(uint256 tokenId) external onlyOwner {
        TrainingSpot storage spot = trainingSpots[tokenId];
        require(!spot.auctionEnded, "Auction already ended");
        require(!spot.sold, "NFT already sold");
        _finalizeAuction(tokenId);
    }

    function checkAndFinalizeAuction(uint256 tokenId) external {
        TrainingSpot storage spot = trainingSpots[tokenId];
        require(!spot.auctionEnded, "Auction already ended");
        require(!spot.sold, "NFT already sold");
        require(spot.highestBidder != address(0), "No bids have been placed");
        require(
            block.timestamp >= spot.lastBidTime + BID_TIMEOUT,
            "24 hours have not passed since last bid"
        );
        _finalizeAuction(tokenId);
    }

    function _finalizeAuction(uint256 tokenId) internal {
        TrainingSpot storage spot = trainingSpots[tokenId];
        spot.auctionEnded = true;

        if (spot.highestBidder != address(0)) {
            spot.sold = true;
            _transfer(address(this), spot.highestBidder, tokenId);
            spot.seller.transfer(spot.highestBid);
            emit AuctionEnded(tokenId, spot.highestBidder, spot.highestBid);
        }
    }

    function getAllTokenIds() external view returns (uint256[] memory) {
        return allTokenIds;
    }

    function getSpot(uint256 tokenId) external view returns (TrainingSpot memory) {
        return trainingSpots[tokenId];
    }

    function isAuctionActive(uint256 tokenId) external view returns (bool) {
        TrainingSpot storage spot = trainingSpots[tokenId];
        if (spot.auctionEnded || spot.sold) return false;
        return true;
    }

    function totalMinted() external view returns (uint256) {
        return _tokenIdCounter;
    }
}
