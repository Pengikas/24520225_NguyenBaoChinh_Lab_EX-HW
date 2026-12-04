// 1. Replace Switch with Routes
import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Outlet } from 'react-router';
import HomePage from './pages/HomePage';
import PeoplePage from './pages/PeoplePage';
import ValidationPage from './pages/ValidationPage';
import NotFoundPage from './pages/NotFoundPage';
import EvidencePage from './pages/EvidencePage.jsx';
import Skeleton from './Skeleton';
import { people } from './data/people';
import { useAppState } from './context/AppProvider.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import './App.css';

// Dynamic import via React.lazy
const PersonDetail = React.lazy(() =>
  import('./PersonDetail.jsx')
);

const Home = () => <HomePage />;

// 3. Layout with Outlet & Active NavLink
const Layout = () => {
  const { theme, activeTab } = useAppState();

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="lab5-header-top">
          <div>
            <h1>Exercise 1.2 &amp; 1.3 + Lab 5</h1>
            <p>
              React Router v7 Layout Architecture, Pure useReducer &amp; Zero-Effect Pagination
            </p>
          </div>
          <div className="lab5-header-controls">
            <span className="lab5-state-pill">
              theme: <strong>{theme}</strong> | tab: <strong>{activeTab}</strong>
            </span>
            <ThemeToggle />
          </div>
        </div>

        <nav className="main-navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Home
          </NavLink>

          <NavLink
            to="/people"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            People
          </NavLink>

          <NavLink
            to="/validation"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Exercise 1.3: Validation
          </NavLink>

          <NavLink
            to="/evidence"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Lab 5: Evidence
          </NavLink>
        </nav>
      </header>

      <main className="content-section">
        <Outlet />
      </main>

      <footer className="app-footer">
        React Router v7 • Lab 5 Split Context ({theme})
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 2. Element prop & Layout nesting */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />

          <Route path="people" element={<PeoplePage />}>
            <Route index element={<p>Select a person to view details.</p>} />
            <Route
              path=":id"
              element={
                // Resilient wrapper with Skeleton fallback
                <Suspense
                  fallback={
                    <Skeleton
                      aria-busy="true"
                      aria-live="polite"
                    />
                  }
                >
                  <PersonDetail people={people} />
                </Suspense>
              }
            />
          </Route>

          <Route path="validation" element={<ValidationPage />} />
          <Route path="evidence" element={<EvidencePage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
