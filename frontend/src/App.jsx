import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Movies from './pages/Movies';
import MovieForm from './pages/MovieForm';
import AdminUsers from './pages/AdminUsers';
import AdminAnalytics from './pages/AdminAnalytics';
import AdminGenres from './pages/AdminGenres';
import AdminRooms from './pages/AdminRooms';
import AdminCalendar from './pages/AdminCalendar';
import AdminSeats from './pages/AdminSeats';
import AdminShowtimes from './pages/AdminShowtimes';
import AdminCheckin from './pages/AdminCheckin';
import AdminNotifications from './pages/AdminNotifications';
import EventBooking from './pages/EventBooking';
import NotificationsPage from './pages/Notifications';
import MisTickets from './pages/MisTickets';

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { token, isAdmin } = useAuth();
  if (!token) return <Navigate to="/login" />;
  if (!isAdmin) return <Navigate to="/" />;
  return children;
}

function Layout() {
  const location = useLocation();
  const sinNavbar = ['/login', '/register'];
  const mostrarNavbar = !sinNavbar.includes(location.pathname);
  const isHome = location.pathname === '/';

  return (
      <>
        {mostrarNavbar && <Navbar />}
        <div className={!isHome && mostrarNavbar ? 'pt-[68px]' : ''}>
          <Routes>
            <Route path="/" element={<div className="page"><Home /></div>} />
            <Route path="/register" element={<div className="page"><Register /></div>} />
            <Route path="/login" element={<div className="page"><Login /></div>} />
            <Route path="/movies" element={<div className="page"><ProtectedRoute><Movies /></ProtectedRoute></div>} />
            <Route path="/movies/booking/:id" element={<div className="page"><ProtectedRoute><EventBooking /></ProtectedRoute></div>} />
            <Route path="/movies/new" element={<div className="page"><AdminRoute><MovieForm /></AdminRoute></div>} />
            <Route path="/movies/edit/:id" element={<div className="page"><AdminRoute><MovieForm /></AdminRoute></div>} />
            <Route path="/admin/users" element={<div className="page"><AdminRoute><AdminUsers /></AdminRoute></div>} />
            <Route path="/admin/analytics" element={<div className="page"><AdminRoute><AdminAnalytics /></AdminRoute></div>} />
            <Route path="/admin/genres" element={<div className="page"><AdminRoute><AdminGenres /></AdminRoute></div>} />
            <Route path="/admin/rooms" element={<div className="page"><AdminRoute><AdminRooms /></AdminRoute></div>} />
            <Route path="/admin/calendar" element={<div className="page"><AdminRoute><AdminCalendar /></AdminRoute></div>} />
            <Route path="/admin/seats" element={<div className="page"><AdminRoute><AdminSeats /></AdminRoute></div>} />
            <Route path="/admin/showtimes" element={<div className="page"><AdminRoute><AdminShowtimes /></AdminRoute></div>} />
            <Route path="/admin/checkin" element={<div className="page"><AdminRoute><AdminCheckin /></AdminRoute></div>} />
            <Route path="/admin/notifications" element={<div className="page"><AdminRoute><AdminNotifications /></AdminRoute></div>} />
            <Route path="/notifications" element={<div className="page"><ProtectedRoute><NotificationsPage /></ProtectedRoute></div>} />
            <Route path="/tickets" element={<div className="page"><ProtectedRoute><MisTickets /></ProtectedRoute></div>} />
          </Routes>
        </div>
      </>
  );
}

function App() {
  return (
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <Layout />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
  );
}

export default App;
