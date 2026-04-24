// utils/ipfs.js
// Handles uploading files to IPFS via the Pinata API
// Returns the CID (Content Identifier) which is stored on-chain

import axios from "axios";

// ─────────────────────────────────────────────────────────────────────────────
// Upload a file (PDF / image) to Pinata IPFS
// Returns the IPFS CID  e.g. "QmXyz..."
// ─────────────────────────────────────────────────────────────────────────────
export async function uploadFileToIPFS(file, batchId) {
  const JWT = process.env.NEXT_PUBLIC_PINATA_JWT;

  if (!JWT) {
    throw new Error(
      "Pinata JWT not set. Add NEXT_PUBLIC_PINATA_JWT to your .env.local file.\n" +
        "Get it from: https://app.pinata.cloud → API Keys → New Key → Admin → JWT"
    );
  }

  const formData = new FormData();
  formData.append("file", file);

  // Metadata for Pinata dashboard
  const metadata = JSON.stringify({
    name: `AgriInputChain_${batchId}_${file.name}`,
    keyvalues: {
      batchId: batchId,
      uploadedAt: new Date().toISOString(),
      project: "AgriInputChain",
    },
  });
  formData.append("pinataMetadata", metadata);

  // Pinata options
  const options = JSON.stringify({ cidVersion: 1 });
  formData.append("pinataOptions", options);

  try {
    const response = await axios.post(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      formData,
      {
        maxBodyLength: "Infinity",
        headers: {
          "Content-Type": `multipart/form-data`,
          Authorization: `Bearer ${JWT}`,
        },
      }
    );

    const cid = response.data.IpfsHash;
    console.log("✅ File uploaded to IPFS. CID:", cid);
    return cid;
  } catch (error) {
    if (error.response?.status === 401) {
      throw new Error(
        "Pinata authentication failed. Check your PINATA_JWT in .env.local"
      );
    }
    throw new Error(`IPFS upload failed: ${error.message}`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Get the public IPFS gateway URL for a CID
// ─────────────────────────────────────────────────────────────────────────────
export function getIPFSUrl(cid) {
  if (!cid || cid === "") return null;
  // Use Pinata public gateway (fast & reliable)
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Test Pinata connectivity (optional — useful for debugging)
// ─────────────────────────────────────────────────────────────────────────────
export async function testPinataConnection() {
  const JWT = process.env.NEXT_PUBLIC_PINATA_JWT;
  if (!JWT) return { success: false, error: "JWT not set" };

  try {
    const res = await axios.get("https://api.pinata.cloud/data/testAuthentication", {
      headers: { Authorization: `Bearer ${JWT}` },
    });
    return { success: true, message: res.data.message };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
