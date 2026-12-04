import { BrowserRouter, Routes, Route, NavLink } from 'react-router';
import SwipeDeck from './components/SwipeDeck';
import FairPlayAppealPortal from './components/FairPlayAppealPortal';
import ReelsFeed from './components/ReelsFeed';

export default function App() {
  return (
    <BrowserRouter>
      <header className="top-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Swipe Deck
        </NavLink>
        <NavLink to="/reels" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Vertical Reels
        </NavLink>
        <NavLink to="/dossier/himass" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Himass Dossier
        </NavLink>
        <NavLink to="/dossier/tanvuu" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          TanVuu Dossier
        </NavLink>
      </header>
      <main className="app-shell">
        <Routes>
          <Route path="/" element={<SwipeDeck />} />
          <Route path="/reels" element={<ReelsFeed />} />
          <Route path="/*" element={<FairPlayAppealPortal />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
