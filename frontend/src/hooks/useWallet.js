import { useState, useCallback, useEffect } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';

// Custom hook that manages wallet connection state for the whole app
export function useWallet() {
  const [account, setAccount] = useState(null);   // connected wallet address
  const [provider, setProvider] = useState(null); // used for read-only contract calls
  const [signer, setSigner] = useState(null);     // used for write contract calls (costs gas)

  const connectWallet = useCallback(async () => {
    // window.ethereum is injected by MetaMask into the browser
    if (!window.ethereum) {
      toast.error('MetaMask not found. Please install it.');
      return;
    }
    try {
      // BrowserProvider wraps MetaMask so ethers.js can talk to it
      const _provider = new ethers.BrowserProvider(window.ethereum);

      // getSigner triggers the MetaMask popup asking the user to connect
      const _signer = await _provider.getSigner();
      const _account = await _signer.getAddress();

      setProvider(_provider);
      setSigner(_signer);
      setAccount(_account);
      toast.success('Wallet connected!');
    } catch (err) {
      // -32002 means MetaMask already has a pending request — user needs to open MetaMask manually
      if (err?.code === -32002 || err?.error?.code === -32002) {
        toast.error('Check MetaMask — there is a pending connection request waiting for your approval.');
      } else {
        toast.error('Failed to connect wallet');
        console.error(err);
      }
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    // Clears local state — MetaMask itself stays connected but our app forgets the session
    setAccount(null);
    setProvider(null);
    setSigner(null);
  }, []);

  // Listen for account changes in MetaMask (switch account or disconnect)
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        // User disconnected all accounts in MetaMask
        disconnectWallet();
      } else if (account) {
        // User switched to a different account while already connected — re-sync
        connectWallet();
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);

    // Cleanup: remove the listener when the component unmounts
    return () => window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
  }, [account, connectWallet, disconnectWallet]);

  return { account, provider, signer, connectWallet, disconnectWallet };
}
