import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HackathonProvider } from './context/HackathonContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { HomePage } from './pages/HomePage';
import { JudgeFlowPage } from './pages/JudgeFlowPage';
import { LiveScoreboardPage } from './pages/LiveScoreboardPage';

export const App: React.FC = () => {
  return (
    <HackathonProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/jurado" element={<JudgeFlowPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/placar" element={<LiveScoreboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </HackathonProvider>
  );
};

export default App;
