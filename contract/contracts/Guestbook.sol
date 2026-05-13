// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

contract Guestbook {
    // A Message holds everything we want to store on-chain for each entry
    struct Message {
        address sender;    // wallet address of who posted
        string text;       // the message content
        uint256 timestamp; // block time when it was posted (Unix seconds)
    }

    // All messages are stored in a dynamic array on the blockchain — permanent and public
    Message[] public messages;

    // Events let the frontend listen for new messages in real time
    event MessagePosted(address indexed sender, string text, uint256 timestamp);

    // Anyone can call this to post a message — costs gas (write operation)
    function postMessage(string calldata _text) external {
        // msg.sender = the wallet that called this function
        // block.timestamp = the current block's time in Unix seconds
        messages.push(Message(msg.sender, _text, block.timestamp));

        // Emit the event so frontends and Etherscan can see it happened
        emit MessagePosted(msg.sender, _text, block.timestamp);
    }

    // Returns all messages at once — free to call (read-only, no gas)
    function getMessages() external view returns (Message[] memory) {
        return messages;
    }

    // Returns how many messages exist — useful for pagination or counters
    function getMessageCount() external view returns (uint256) {
        return messages.length;
    }
}
