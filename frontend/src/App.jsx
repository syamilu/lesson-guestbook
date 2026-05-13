import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useWallet } from './hooks/useWallet.js';
import { fetchMessages, postMessage } from './services/guestbook.js';

// Shorten a wallet address for display: "0x1234...abcd"
function truncate(addr) {
  return addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '';
}

export default function App() {
  // useWallet handles MetaMask connection — gives us account, provider, and signer
  const { account, provider, signer, connectWallet, disconnectWallet } = useWallet();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);

  // Fetch messages from the contract whenever the provider becomes available
  // provider is set after wallet connects — this runs automatically on connect
  useEffect(() => {
    if (!provider) return;
    loadMessages();
  }, [provider]);

  async function loadMessages() {
    setLoading(true);
    try {
      const msgs = await fetchMessages(provider);
      setMessages(msgs.reverse()); // show newest messages first
    } catch {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  }

  async function handlePost(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setPosting(true);
    try {
      // postMessage sends a blockchain transaction — MetaMask will ask for confirmation
      await postMessage(signer, text.trim());
      toast.success('Message posted to the blockchain!');
      setText('');
      await loadMessages(); // refresh the list after posting
    } catch (err) {
      // ACTION_REJECTED = user clicked "Reject" in MetaMask
      if (err.code === 'ACTION_REJECTED') {
        toast.error('Transaction cancelled');
      } else {
        toast.error('Failed to post message');
      }
    } finally {
      setPosting(false);
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: '40px auto', padding: '0 16px' }}>
      {/* Header — shows wallet address when connected, connect button when not */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>Guestbook</h1>
        {account ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 14, color: '#6b7280', fontFamily: 'monospace' }}>
              {truncate(account)}
            </span>
            <button onClick={disconnectWallet} style={btnStyle('#6b7280')}>
              Disconnect
            </button>
          </div>
        ) : (
          <button onClick={connectWallet} style={btnStyle('#2563eb')}>
            Connect Wallet
          </button>
        )}
      </div>

      {/* Post form — only shown when wallet is connected */}
      {account && (
        <form onSubmit={handlePost} style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: 24 }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
            Leave a message
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write something permanent..."
            rows={3}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 14, resize: 'vertical', fontFamily: 'inherit' }}
          />
          <button
            type="submit"
            disabled={posting || !text.trim()}
            style={{ ...btnStyle('#2563eb'), marginTop: 12, opacity: posting || !text.trim() ? 0.5 : 1 }}
          >
            {posting ? 'Posting...' : 'Post to Blockchain'}
          </button>
        </form>
      )}

      {/* Message list — visible to everyone, wallet or not */}
      <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>
          Messages {messages.length > 0 && `(${messages.length})`}
        </h2>

        {!provider && (
          <p style={{ color: '#6b7280', fontSize: 14 }}>Connect your wallet to load messages.</p>
        )}

        {provider && loading && (
          <p style={{ color: '#6b7280', fontSize: 14 }}>Loading...</p>
        )}

        {provider && !loading && messages.length === 0 && (
          <p style={{ color: '#6b7280', fontSize: 14 }}>No messages yet. Be the first!</p>
        )}

        {messages.map((m, i) => (
          <div key={i} style={{ borderBottom: i < messages.length - 1 ? '1px solid #f3f4f6' : 'none', paddingBottom: 16, marginBottom: 16 }}>
            <p style={{ margin: '0 0 6px', fontSize: 15 }}>{m.text}</p>
            <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#9ca3af', fontFamily: 'monospace' }}>
              <span>{truncate(m.sender)}</span>
              <span>{new Date(m.timestamp).toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function btnStyle(bg) {
  return {
    background: bg,
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '8px 16px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  };
}
