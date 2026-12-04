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
      <div className="lab5-archive-banner">
        <div className="lab5-banner-top">
          <span className="lab5-hashtag-badge">#JusticeForHimassTanVuu</span>
          <span className="lab5-meta-chip">
            Profiler Guard: <strong>ThemeToggle (memo / dispatch-only)</strong>
          </span>
        </div>

        <h2 className="lab5-banner-title">
          Technical Evidence Archive — Himass &amp; TanVuu
        </h2>
        <p className="lab5-banner-desc">
          Kho lưu trữ và đối chiếu chứng cứ kỹ thuật PUBG (POV 240fps, đồng bộ LAN handcam,
          telemetry đường đạn và server-tick) dành cho hai tuyển thủ Việt Nam Himass &amp; TanVuu
          sau án phạt của KRAFTON.
        </p>

        <div className="lab5-meta-strip">
          <span className="lab5-meta-chip">
            Category: <strong>{activeTab.toUpperCase()}</strong>
          </span>
          <span className="lab5-meta-chip">
            Clips in Tab: <strong>{filteredClips.length}</strong> / {clips.length}
          </span>
          <span className="lab5-meta-chip">
            Theme: <strong>{theme}</strong>
          </span>
          <span className="lab5-meta-chip">
            Architecture: <strong>Zero-useEffect Pagination &amp; @container</strong>
          </span>
        </div>
      </div>

      <div className="lab5-section-header">
        <div>
          <h3>Evidence Categories</h3>
          <p className="lab5-section-subtitle">
            Chuyển tab tự reset về Page 1 bằng <code>key=&#123;activeTab&#125;</code>; đổi trang{' '}
            <code>1 → 2 → 3</code> không làm <code>ThemeToggle</code> re-render.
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
