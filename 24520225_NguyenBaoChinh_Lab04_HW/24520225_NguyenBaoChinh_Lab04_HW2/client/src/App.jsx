import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import TribunalLayout from './components/TribunalLayout';
import DossierView from './components/DossierView';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TribunalLayout />}>
          <Route index element={<Navigate to="/dossier/himass" replace />} />
          <Route path="dossier/:playerID" element={<DossierView />} />
          <Route path="*" element={<div role="alert">404: Route Not Found</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
