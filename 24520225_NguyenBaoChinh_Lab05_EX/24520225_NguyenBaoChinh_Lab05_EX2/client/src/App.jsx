import { BrowserRouter, Routes, Route, NavLink } from 'react-router';
import SwipeDeck from './components/SwipeDeck';
import FairPlayAppealPortal from './components/FairPlayAppealPortal';
import RealtimeChatRoom from './components/RealtimeChatRoom';

export default function App() {
  return (
    <BrowserRouter>
      <header className="top-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Swipe Deck
        </NavLink>
        <NavLink to="/chat" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Real-Time Chat (Ex 2.1 &amp; 2.2)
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
          <Route path="/chat" element={<RealtimeChatRoom />} />
          <Route path="/*" element={<FairPlayAppealPortal />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
