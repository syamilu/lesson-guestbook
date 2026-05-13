import { expect } from "chai";
import { network } from "hardhat";
import { anyValue } from "@nomicfoundation/hardhat-ethers-chai-matchers/withArgs";

const { ethers } = await network.connect();

describe("Guestbook", function () {
  async function deploy() {
    const [owner, alice, bob] = await ethers.getSigners();
    const Guestbook = await ethers.getContractFactory("Guestbook");
    const guestbook = await Guestbook.deploy();
    return { guestbook, owner, alice, bob };
  }

  it("should start with zero messages", async function () {
    const { guestbook } = await deploy();
    expect(await guestbook.getMessageCount()).to.equal(0);
  });

  it("should store a posted message with sender and text", async function () {
    const { guestbook, alice } = await deploy();
    await guestbook.connect(alice).postMessage("Hello from Alice");
    const messages = await guestbook.getMessages();
    expect(messages.length).to.equal(1);
    expect(messages[0].text).to.equal("Hello from Alice");
    expect(messages[0].sender).to.equal(alice.address);
  });

  it("should store a timestamp on each message", async function () {
    const { guestbook, alice } = await deploy();
    const tx = await guestbook.connect(alice).postMessage("Timestamped");
    const receipt = await tx.wait();
    const block = await ethers.provider.getBlock(receipt.blockNumber);
    const messages = await guestbook.getMessages();
    expect(messages[0].timestamp).to.equal(BigInt(block.timestamp));
  });

  it("should store multiple messages from different senders", async function () {
    const { guestbook, alice, bob } = await deploy();
    await guestbook.connect(alice).postMessage("First");
    await guestbook.connect(bob).postMessage("Second");
    expect(await guestbook.getMessageCount()).to.equal(2);
    const messages = await guestbook.getMessages();
    expect(messages[0].sender).to.equal(alice.address);
    expect(messages[1].sender).to.equal(bob.address);
  });

  it("should emit MessagePosted event", async function () {
    const { guestbook, alice } = await deploy();
    await expect(guestbook.connect(alice).postMessage("Event test"))
      .to.emit(guestbook, "MessagePosted")
      .withArgs(alice.address, "Event test", anyValue);
  });
});
