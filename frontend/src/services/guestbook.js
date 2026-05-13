import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../constants/contract.js';

// Read-only: fetch all messages from the contract (no wallet needed, no gas)
// Uses provider (not signer) because we're only reading from the blockchain
export async function fetchMessages(provider) {
  const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

  // getMessages() maps to the function defined in Guestbook.sol
  const raw = await contract.getMessages();

  // ethers returns special Result objects — convert them to plain JS objects
  return raw.map((m) => ({
    sender: m.sender,
    text: m.text,
    timestamp: Number(m.timestamp) * 1000, // Solidity uses seconds, JS Date needs milliseconds
  }));
}

// Write: post a message to the contract (requires signer — costs gas)
// The user's wallet signs and broadcasts the transaction to Sepolia
export async function postMessage(signer, text) {
  const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

  // This sends a transaction — MetaMask will ask the user to confirm and pay gas
  const tx = await contract.postMessage(text);

  // Wait for the transaction to be included in a block (confirmed on-chain)
  await tx.wait();
}
