import { useState, useCallback } from "react";

const PINATA_JWT = process.env.REACT_APP_PINATA_JWT;
const PINATA_FILE_URL = "https://api.pinata.cloud/pinning/pinFileToIPFS";
const PINATA_JSON_URL = "https://api.pinata.cloud/pinning/pinJSONToIPFS";

async function readPinataResponse(response) {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.error?.reason ||
      data?.error?.details ||
      data?.error ||
      data?.message ||
      response.statusText ||
      "Unknown Pinata error";

    throw new Error(`Pinata upload failed (${response.status}): ${message}`);
  }

  if (!data?.IpfsHash) {
    throw new Error("Pinata response did not include an IPFS hash");
  }

  return data.IpfsHash;
}

async function pinFileToIPFS(file) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("pinataOptions", JSON.stringify({ cidVersion: 1 }));
  formData.append(
    "pinataMetadata",
    JSON.stringify({
      name: file.name || "training-image",
    })
  );

  const response = await fetch(PINATA_FILE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PINATA_JWT}`,
    },
    body: formData,
  });

  return readPinataResponse(response);
}

async function pinJSONToIPFS(metadata) {
  const response = await fetch(PINATA_JSON_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${PINATA_JWT}`,
    },
    body: JSON.stringify({
      pinataOptions: { cidVersion: 1 },
      pinataMetadata: {
        name: `${metadata.name || "training-nft"}.json`,
      },
      pinataContent: metadata,
    }),
  });

  return readPinataResponse(response);
}

export function useNFTStorage() {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const uploadMetadata = useCallback(async ({ name, description, image, coachName, trainingDate, location }) => {
    setUploading(true);
    setUploadError(null);

    try {

      const imageHash = await pinFileToIPFS(image);
      const metadataHash = await pinJSONToIPFS({
        name,
        description,
        image: `ipfs://${imageHash}`,
        properties: {
          coachName,
          trainingDate,
          location,
        },
      });

      return `ipfs://${metadataHash}`;
    } catch (err) {
      setUploadError("IPFS upload error: " + err.message);
      return null;
    } finally {
      setUploading(false);
    }
  }, []);

  return { uploadMetadata, uploading, uploadError };
}
