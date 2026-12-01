import { BrowserRouter, Routes, Route } from 'react-router';
import SwipeDeck from './components/SwipeDeck';

export default function App() {
  return (
    <BrowserRouter>
      <main className="app-shell">
        <Routes>
          <Route path="/" element={<SwipeDeck />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
