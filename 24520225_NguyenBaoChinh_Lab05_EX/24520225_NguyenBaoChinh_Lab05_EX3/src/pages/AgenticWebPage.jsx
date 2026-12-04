import { useState } from 'react';
import { Bot, FileText, Search, Send, ShieldCheck } from 'lucide-react';
import { useEvidenceMcp } from '../hooks/useEvidenceMcp.js';
import {
  postMessageToApi,
  sendSupportMessageTool,
  useSupportMessageMcp,
} from '../tools/sendSupportMessage.js';
import { queryClips } from '../data/evidenceClips.js';
import styles from './AgenticWebPage.module.css';

export default function AgenticWebPage() {
  // Đăng ký cả 2 WebMCP tools vào navigator.modelContext (tự unregister khi unmount)
  useEvidenceMcp();
  useSupportMessageMcp();

  const hasWebMcp = typeof navigator !== 'undefined' && 'modelContext' in navigator;

  const [playerQuery, setPlayerQuery] = useState('Himass');
  const [clipResults, setClipResults] = useState([]);
  const [roomId, setRoomId] = useState('himass-audit');
  const [message, setMessage] = useState('Requesting transparent handcam review for Himass & TanVuu.');
  const [hitlStatus, setHitlStatus] = useState({ type: '', text: '' });

  const handleSearchTest = async (e) => {
    e.preventDefault();
    const results = await queryClips(playerQuery);
    setClipResults(results);
  };

  const handleHitlTest = async (e) => {
    e.preventDefault();
    setHitlStatus({ type: '', text: '' });

    try {
      if (hasWebMcp && typeof navigator.modelContext.requestUserInteraction === 'function') {
        const result = await sendSupportMessageTool.execute({ roomId, message });
        setHitlStatus({
          type: 'ok',
          text: `Approved via navigator.modelContext.requestUserInteraction() → ID: ${result._id}`,
        });
      } else {
        // Fallback mô phỏng HITL modal trên trình duyệt chưa bật flag WebMCP
        const confirmed = window.confirm(
          `[WebMCP HITL Fallback] Post public appeal to room ${roomId}: "${message}"?`
        );
        if (!confirmed) throw new Error('Action canceled by user');
        const result = await postMessageToApi(roomId, message);
        setHitlStatus({
          type: 'ok',
          text: `Human confirmed & dispatched → ID: ${result._id}`,
        });
      }
    } catch (err) {
      setHitlStatus({ type: 'error', text: err.message });
    }
  };

  return (
    <section className={styles.container}>
      <header className={styles.banner}>
        <div>
          <div className={styles.badgeRow}>
            <Bot size={18} aria-hidden="true" />
            <span>W3C WebMCP • Exercise 3.1 &amp; 3.2</span>
          </div>
          <h2>Agentic Web Governance &amp; Human-in-the-Loop</h2>
          <p>
            Browser <code>navigator.modelContext</code>:{' '}
            <strong>{hasWebMcp ? 'Native WebMCP Detected' : 'Not enabled (HITL fallback ready)'}</strong>
          </p>
        </div>

        <a href="/llms.txt" target="_blank" rel="noreferrer" className={styles.llmsLink}>
          <FileText size={18} aria-hidden="true" />
          <span>Inspect /llms.txt</span>
        </a>
      </header>

      <div className={styles.grid}>
        {/* Exercise 3.1: Read-only Tool */}
        <article className={styles.card}>
          <h3 className={styles.cardTitle}>
            <Search size={18} aria-hidden="true" />
            <span>Ex 3.1: searchEvidenceClips (readOnlyHint: true)</span>
          </h3>

          <form className={styles.row} onSubmit={handleSearchTest}>
            <input
              type="text"
              className={styles.input}
              value={playerQuery}
              onChange={(e) => setPlayerQuery(e.target.value)}
              placeholder="Player name (Himass / TanVuu)..."
              aria-label="Filter evidence clips by player"
            />
            <button type="submit" className={styles.button}>
              <Search size={16} aria-hidden="true" />
              <span>Query</span>
            </button>
          </form>

          <ul className={styles.resultList}>
            {clipResults.map((clip) => (
              <li key={clip._id} className={styles.resultItem}>
                <strong>{clip.player}</strong> — {clip.title} ({clip.fps}fps)
                <div>{clip.verdict}</div>
              </li>
            ))}
          </ul>
        </article>

        {/* Exercise 3.2: Human-in-the-Loop Mutating Tool */}
        <article className={styles.card}>
          <h3 className={styles.cardTitle}>
            <ShieldCheck size={18} aria-hidden="true" />
            <span>Ex 3.2: sendSupportMessage (HITL Consent)</span>
          </h3>

          <form className={styles.container} onSubmit={handleHitlTest}>
            <input
              type="text"
              className={styles.input}
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="Room ID"
              aria-label="Support room ID"
            />
            <input
              type="text"
              className={styles.input}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Public appeal message..."
              aria-label="Public appeal message"
            />
            <button type="submit" className={styles.button}>
              <Send size={16} aria-hidden="true" />
              <span>Test HITL Confirmation</span>
            </button>
          </form>

          {hitlStatus.text && (
            <div
              role="status"
              className={hitlStatus.type === 'ok' ? styles.statusOk : styles.statusError}
            >
              {hitlStatus.text}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
