// utils/contract.js
// Sets up an ethers.js provider + signer + contract instance

import { ethers } from "ethers";
import { CONTRACT_ABI, CONTRACT_ADDRESS, NETWORK_ID, NETWORK_CONFIG } from "./constants";

// ─────────────────────────────────────────────────────────────────────────────
// Get the current MetaMask provider
// ─────────────────────────────────────────────────────────────────────────────
export function getProvider() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask not installed. Please install MetaMask from https://metamask.io");
  }
  return new ethers.BrowserProvider(window.ethereum);
}

// ─────────────────────────────────────────────────────────────────────────────
// Connect wallet and return { provider, signer, address }
// ─────────────────────────────────────────────────────────────────────────────
export async function connectWallet() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error(
      "MetaMask not installed. Please visit https://metamask.io and install the extension."
    );
  }

  const provider = new ethers.BrowserProvider(window.ethereum);

  // Request account access
  await provider.send("eth_requestAccounts", []);

  // Check network
  const network = await provider.getNetwork();
  const currentChainId = Number(network.chainId);

  if (currentChainId !== NETWORK_ID) {
    const targetNetwork = NETWORK_CONFIG[NETWORK_ID];
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: `0x${NETWORK_ID.toString(16)}` }],
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: `0x${NETWORK_ID.toString(16)}`,
                chainName: targetNetwork.name,
                rpcUrls: [targetNetwork.rpcUrl],
                nativeCurrency: { name: "POL", symbol: "POL", decimals: 18 },
                blockExplorerUrls: [targetNetwork.explorerUrl],
              },
            ],
          });
        } catch (addError) {
          throw new Error(`Could not add ${targetNetwork.name} to MetaMask: ${addError.message}`);
        }
      } else {
        throw new Error(
          `Please switch MetaMask to ${targetNetwork?.name || "Polygon Amoy"} (Chain ID: ${NETWORK_ID})`
        );
      }
    }
  }

  const signer = await provider.getSigner();
  const address = await signer.getAddress();

  return { provider, signer, address };
}

// ─────────────────────────────────────────────────────────────────────────────
// Return a read-only contract instance (no wallet needed — for verifyBatch)
// ─────────────────────────────────────────────────────────────────────────────
export function getReadOnlyContract() {
  if (!CONTRACT_ADDRESS) {
    throw new Error(
      "Contract address not set. Add NEXT_PUBLIC_CONTRACT_ADDRESS to your .env.local file."
    );
  }
  const networkConfig = NETWORK_CONFIG[NETWORK_ID];
  const provider = new ethers.JsonRpcProvider(networkConfig.rpcUrl);
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
}

// ─────────────────────────────────────────────────────────────────────────────
// Return a write contract instance (wallet needed — for registerBatch etc.)
// ─────────────────────────────────────────────────────────────────────────────
export async function getWriteContract() {
  if (!CONTRACT_ADDRESS) {
    throw new Error(
      "Contract address not set. Add NEXT_PUBLIC_CONTRACT_ADDRESS to your .env.local file."
    );
  }
  const { signer } = await connectWallet();
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
}

// ─────────────────────────────────────────────────────────────────────────────
// ✅ GAS FIX FOR POLYGON AMOY
//
// Problem: Amoy requires minimum 25 Gwei gas tip.
//          ethers.js auto-estimates ~1.5 Gwei → transaction rejected.
// Fix:     We force 30 Gwei tip (safely above minimum).
// Usage:   Pass the result as the last argument to any contract write call.
//          e.g.  contract.registerBatch(...args, await getGasOverrides())
// ─────────────────────────────────────────────────────────────────────────────
export async function getGasOverrides() {
  try {
    const provider = getProvider();
    const feeData = await provider.getFeeData();

    const minPriorityFee = ethers.parseUnits("30", "gwei");
    const minMaxFee      = ethers.parseUnits("35", "gwei");

    return {
      maxPriorityFeePerGas: feeData.maxPriorityFeePerGas > minPriorityFee
        ? feeData.maxPriorityFeePerGas
        : minPriorityFee,
      maxFeePerGas: feeData.maxFeePerGas > minMaxFee
        ? feeData.maxFeePerGas
        : minMaxFee,
    };
  } catch {
    return {
      maxPriorityFeePerGas: ethers.parseUnits("30", "gwei"),
      maxFeePerGas:         ethers.parseUnits("35", "gwei"),
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: shorten a wallet address for display  e.g. 0x1234...abcd
// ─────────────────────────────────────────────────────────────────────────────
export function shortenAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: convert a JS Date to Unix timestamp (seconds)
// ─────────────────────────────────────────────────────────────────────────────
export function dateToTimestamp(dateString) {
  return Math.floor(new Date(dateString).getTime() / 1000);
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: convert Unix timestamp to human-readable date
// ─────────────────────────────────────────────────────────────────────────────
export function timestampToDate(timestamp) {
  if (!timestamp || timestamp === 0n) return "N/A";
  const ts = typeof timestamp === "bigint" ? Number(timestamp) : timestamp;
  return new Date(ts * 1000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: get the block explorer TX link
// ─────────────────────────────────────────────────────────────────────────────
export function getTxExplorerUrl(txHash) {
  const config = NETWORK_CONFIG[NETWORK_ID];
  return config ? `${config.explorerUrl}/tx/${txHash}` : "#";
}