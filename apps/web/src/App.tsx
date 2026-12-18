import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import SystemOverviewPage from './pages/SystemOverviewPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SystemOverviewPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
