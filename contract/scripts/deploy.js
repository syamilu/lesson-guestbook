import { network } from "hardhat";

// Connect to the network defined in hardhat.config.js (Sepolia in our case)
const { ethers } = await network.connect();

async function main() {
  // Get the wallet derived from PRIVATE_KEY in your .env — this wallet pays for gas
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // Show current balance so you can confirm you have enough Sepolia ETH for gas
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  // Load the compiled Guestbook contract bytecode, ready to deploy
  const Guestbook = await ethers.getContractFactory("Guestbook");

  // Send the deployment transaction — this is where gas is spent
  const guestbook = await Guestbook.deploy();

  // Wait until the transaction is mined (confirmed on-chain)
  await guestbook.waitForDeployment();

  // Get the address where your contract now lives permanently on Sepolia
  const address = await guestbook.getAddress();
  console.log("Guestbook deployed to:", address);

  // Copy this address into frontend/src/constants/contract.js
  console.log("View on Etherscan: https://sepolia.etherscan.io/address/" + address);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
