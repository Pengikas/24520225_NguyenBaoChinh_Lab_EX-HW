import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Outlet } from 'react-router';

const PhotoGalleryLayout = lazy(() => import('./components/PhotoGalleryLayout'));

function GallerySkeleton() {
  return (
    <div
      className="gallery-skeleton"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      Loading gallery...
    </div>
  );
}

function RootLayout() {
  return (
    <div className="app-frame">
      <nav className="top-nav" aria-label="Primary navigation">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Gallery
        </NavLink>
        <NavLink to="/about" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Guidelines
        </NavLink>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

function AboutPage() {
  return (
    <section className="about-panel">
      <h1>Evidence Handling Guidelines</h1>
      <p>
        Every photo and category filter is deep-linked via URL search parameters
        and displayed in an accessible native HTML5 dialog lightbox.
      </p>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          <Route
            index
            element={
              <Suspense fallback={<GallerySkeleton />}>
                <PhotoGalleryLayout />
              </Suspense>
            }
          />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<p role="alert">404: Page Not Found</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
