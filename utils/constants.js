// utils/constants.js
// ─────────────────────────────────────────────────────────────────────────────
// HOW TO GET YOUR CONTRACT ADDRESS & ABI:
//
//  1. Open https://remix.ethereum.org
//  2. Create a new file: AgriInputChain.sol  →  paste the contract code
//  3. Compile → Solidity compiler 0.8.19, EVM version: paris
//  4. Deploy & Run → Environment: "Injected Provider - MetaMask"
//  5. Make sure MetaMask is on Polygon Mumbai (chainId 80001)
//     - Network name : Mumbai Testnet
//     - RPC URL      : https://rpc-mumbai.maticvigil.com
//     - Chain ID     : 80001
//     - Symbol       : MATIC
//     - Explorer     : https://mumbai.polygonscan.com
//  6. Click "Deploy" → confirm in MetaMask
//  7. Copy the deployed contract address into NEXT_PUBLIC_CONTRACT_ADDRESS in .env.local
//  8. In Remix, click the contract name → copy ABI (the JSON array) → paste below
// ─────────────────────────────────────────────────────────────────────────────

export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";

export const NETWORK_ID = parseInt(process.env.NEXT_PUBLIC_NETWORK_ID || "80002");

export const NETWORK_CONFIG = {
  80002: {
  name: "Polygon Amoy Testnet",
  rpcUrl: "https://rpc-amoy.polygon.technology",
  explorerUrl: "https://amoy.polygonscan.com",
  symbol: "POL",
  faucet: "https://faucet.polygon.technology/",
},
  137: {
    name: "Polygon Mainnet",
    rpcUrl: "https://polygon-rpc.com",
    explorerUrl: "https://polygonscan.com",
    symbol: "MATIC",
    faucet: null,
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// PASTE YOUR ABI HERE (copy from Remix after deployment)
// ──────────────────────────────────────────────────────────────────────────────
export const CONTRACT_ABI = [
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "internalType": "string",  "name": "batchId",          "type": "string"  },
      { "indexed": false, "internalType": "string",  "name": "productName",      "type": "string"  },
      { "indexed": false, "internalType": "string",  "name": "manufacturerName", "type": "string"  },
      { "indexed": false, "internalType": "address", "name": "registeredBy",     "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "registeredAt",     "type": "uint256" }
    ],
    "name": "BatchRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "internalType": "string",  "name": "batchId",       "type": "string"  },
      { "indexed": true,  "internalType": "address", "name": "newCustodian",  "type": "address" },
      { "indexed": false, "internalType": "string",  "name": "custodianName", "type": "string"  },
      { "indexed": false, "internalType": "string",  "name": "location",      "type": "string"  },
      { "indexed": false, "internalType": "uint256", "name": "transferredAt", "type": "uint256" }
    ],
    "name": "CustodyTransferred",
    "type": "event"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ],
    "name": "allBatchIds",
    "outputs": [
      { "internalType": "string", "name": "", "type": "string" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "batchId",         "type": "string"  },
      { "internalType": "string", "name": "productName",     "type": "string"  },
      { "internalType": "string", "name": "chemicalGrade",   "type": "string"  },
      { "internalType": "string", "name": "manufacturerName","type": "string"  },
      { "internalType": "string", "name": "plantLocation",   "type": "string"  },
      { "internalType": "uint256","name": "mfgDate",         "type": "uint256" },
      { "internalType": "uint256","name": "expiryDate",      "type": "uint256" },
      { "internalType": "string", "name": "ipfsCID",         "type": "string"  }
    ],
    "name": "registerBatch",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "batchId",       "type": "string" },
      { "internalType": "string", "name": "custodianName", "type": "string" },
      { "internalType": "string", "name": "location",      "type": "string" },
      { "internalType": "string", "name": "notes",         "type": "string" }
    ],
    "name": "transferCustody",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "batchId", "type": "string" }
    ],
    "name": "verifyBatch",
    "outputs": [
      { "internalType": "bool", "name": "isGenuine", "type": "bool" },
      { "internalType": "bool", "name": "isExpired",  "type": "bool" },
      {
        "components": [
          { "internalType": "string",  "name": "batchId",          "type": "string"  },
          { "internalType": "string",  "name": "productName",      "type": "string"  },
          { "internalType": "string",  "name": "chemicalGrade",    "type": "string"  },
          { "internalType": "string",  "name": "manufacturerName", "type": "string"  },
          { "internalType": "string",  "name": "plantLocation",    "type": "string"  },
          { "internalType": "uint256", "name": "mfgDate",          "type": "uint256" },
          { "internalType": "uint256", "name": "expiryDate",       "type": "uint256" },
          { "internalType": "string",  "name": "ipfsCID",          "type": "string"  },
          { "internalType": "address", "name": "registeredBy",     "type": "address" },
          { "internalType": "uint256", "name": "registeredAt",     "type": "uint256" },
          { "internalType": "bool",    "name": "isRegistered",     "type": "bool"    }
        ],
        "internalType": "struct AgriInputChain.Batch",
        "name": "batch",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "batchId", "type": "string" }
    ],
    "name": "getBatchDetails",
    "outputs": [
      {
        "components": [
          { "internalType": "string",  "name": "batchId",          "type": "string"  },
          { "internalType": "string",  "name": "productName",      "type": "string"  },
          { "internalType": "string",  "name": "chemicalGrade",    "type": "string"  },
          { "internalType": "string",  "name": "manufacturerName", "type": "string"  },
          { "internalType": "string",  "name": "plantLocation",    "type": "string"  },
          { "internalType": "uint256", "name": "mfgDate",          "type": "uint256" },
          { "internalType": "uint256", "name": "expiryDate",       "type": "uint256" },
          { "internalType": "string",  "name": "ipfsCID",          "type": "string"  },
          { "internalType": "address", "name": "registeredBy",     "type": "address" },
          { "internalType": "uint256", "name": "registeredAt",     "type": "uint256" },
          { "internalType": "bool",    "name": "isRegistered",     "type": "bool"    }
        ],
        "internalType": "struct AgriInputChain.Batch",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "batchId", "type": "string" }
    ],
    "name": "getCustodyChain",
    "outputs": [
      {
        "components": [
          { "internalType": "address", "name": "custodian",     "type": "address" },
          { "internalType": "string",  "name": "custodianName", "type": "string"  },
          { "internalType": "string",  "name": "location",      "type": "string"  },
          { "internalType": "uint256", "name": "transferredAt", "type": "uint256" },
          { "internalType": "string",  "name": "notes",         "type": "string"  }
        ],
        "internalType": "struct AgriInputChain.CustodyRecord[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalBatches",
    "outputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "batchId", "type": "string" }
    ],
    "name": "isBatchRegistered",
    "outputs": [
      { "internalType": "bool", "name": "", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];
