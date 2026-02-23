import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Orders from './pages/Orders';
import NewOrder from './pages/NewOrder';
import Settings from './pages/Settings';
import Services from './pages/Services';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { PressingProvider, usePressing } from './context/PressingContext';
import { Loader2 } from 'lucide-react';

const AppContent = () => {
  const { currentUser, loading } = usePressing();

  if (loading) {
    return (
      <div className="loading-screen">
        <Loader2 size={48} className="animate-spin text-primary" />
        <p>Chargement de votre PressingManager...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <div className="main-wrapper">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/new" element={<NewOrder />} />
              <Route path="/services" element={<Services />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
};

function App() {
  return (
    <PressingProvider>
      <AppContent />
    </PressingProvider>
  );
}

export default App;
