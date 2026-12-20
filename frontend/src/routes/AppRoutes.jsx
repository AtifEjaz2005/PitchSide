import { Navigate, Route, Routes } from 'react-router-dom';
import HomePage from '../pages/home/HomePage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import ProfilePage from '../pages/dashboard/ProfilePage';
import NotificationsPage from '../pages/dashboard/NotificationsPage';
import PlayersDirectoryPage from '../pages/players/PlayersDirectoryPage';
import PlayerProfilePage from '../pages/players/PlayerProfilePage';
import TeamsListPage from '../pages/teams/TeamsListPage';
import TeamDetailPage from '../pages/teams/TeamDetailPage';
import TournamentsListPage from '../pages/tournaments/TournamentsListPage';
import TournamentDetailPage from '../pages/tournaments/TournamentDetailPage';
import MatchesSchedulePage from '../pages/matches/MatchesSchedulePage';
import MatchDetailPage from '../pages/matches/MatchDetailPage';
import StatisticsPage from '../pages/statistics/StatisticsPage';
import SponsorsPage from '../pages/sponsors/SponsorsPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import ProtectedRoute from './ProtectedRoute';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/players" element={<PlayersDirectoryPage />} />
      <Route path="/players/:id" element={<PlayerProfilePage />} />
      <Route path="/teams" element={<TeamsListPage />} />
      <Route path="/teams/:id" element={<TeamDetailPage />} />
      <Route path="/tournaments" element={<TournamentsListPage />} />
      <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
      <Route path="/matches" element={<MatchesSchedulePage />} />
      <Route path="/matches/:id" element={<MatchDetailPage />} />
      <Route path="/statistics" element={<StatisticsPage />} />
      <Route path="/sponsors" element={<SponsorsPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
