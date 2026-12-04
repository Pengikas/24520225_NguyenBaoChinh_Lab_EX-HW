import { useEffect, useState } from 'react';
import { useAppState, useAppDispatch } from '../context/AppProvider.jsx';
import { EvidenceGrid } from '../components/EvidenceGrid.jsx';
import { MOCK_CLIPS } from '../data/clips.js';

const TABS = ['reels', 'feed', 'profile'];

function EvidenceTabView({ clips }) {
  const [page, setPage] = useState(1);

  return (
    <EvidenceGrid
      clips={clips}
      page={page}
      pageSize={6}
      onPageChange={setPage}
    />
  );
}

export default function EvidencePage() {
  // Fix React 8 Bug: khởi tạo useState([]) đúng chuẩn
  const [clips, setClips] = useState([]);
  const { activeTab, theme } = useAppState();
  const dispatch = useAppDispatch();

  // Tải dữ liệu ban đầu (external data sync — KHÔNG dùng useEffect cho pagination)
  useEffect(() => {
    let isCancelled = false;
    const timerId = setTimeout(() => {
      if (!isCancelled) {
        setClips(MOCK_CLIPS);
      }
    }, 80);

    return () => {
      isCancelled = true;
      clearTimeout(timerId);
    };
  }, []);

  // Pure derivation trong lúc render (Zero useEffect)
  const filteredClips = clips.filter(clip => clip.tab === activeTab);

  return (
    <section className="lab5-evidence-section">
      <div className="lab5-section-header">
        <div>
          <h2>Lab 5 — Evidence Grid (Ex 0.1 &amp; 0.2)</h2>
          <p>
            Active Tab: <strong>{activeTab.toUpperCase()}</strong> • Theme:{' '}
            <strong>{theme}</strong> • Zero-useEffect Pagination &amp; CSS @container
          </p>
        </div>

        <div className="lab5-tab-group" role="tablist" aria-label="Evidence Categories">
          {TABS.map(tab => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`lab5-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', payload: tab })}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Đổi key={activeTab} giúp tự reset page về 1 mà không cần useEffect */}
      <EvidenceTabView key={activeTab} clips={filteredClips} />
    </section>
  );
}
