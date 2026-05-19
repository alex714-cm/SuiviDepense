import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import Navbar from './components/UserSection/NavbarUser';
import Login from './components/Authentification/Login';
import Register from './components/Authentification/Register';
import Dashboard from './components/UserSection/Dashboard';
import Transactions from './components/UserSection/Transactions';
import Categories from './components/UserSection/Categories';
import Budgets from './components/UserSection/Budgets';
import Reports from './components/UserSection/Reports';
import AdminDashboard from './components/AdminSection/AdminDashboard';
import AdminLayout from './components/AdminSection/AdminLayout';
import AdminUsers from './components/AdminSection/AdminUsers';
import AdminReports from './components/AdminSection/AdminReports';
import Profile from './components/UserSection/Profile';
import Home from './components/home/Home';


/**
 * Composant de protection de route.
 * Redirige vers la page de connexion si l'utilisateur n'est pas authentifié.
 * Gère également les restrictions d'accès pour les administrateurs et les utilisateurs standards.
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Composants à afficher si l'accès est autorisé.
 * @param {boolean} props.adminOnly - Si vrai, seul un admin peut accéder.
 * @param {boolean} props.userOnly - Si vrai, seul un utilisateur standard peut accéder.
 */
const ProtectedRoute = ({ children, adminOnly = false, userOnly = false }) => {
  const { user, loading, isAdmin } = useContext(AuthContext);
  
  if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary" role="status"></div></div>;
  
  if (!user) return <Navigate to="/login" />;
  
  // Restriction Admin : redirige l'utilisateur standard vers son dashboard
  if (adminOnly && !isAdmin()) {
    return <Navigate to="/dashboard" />;
  }

  // Restriction User : redirige l'admin vers son interface dédiée
  if (userOnly && isAdmin()) {
    return <Navigate to="/admin" />;
  }
  
  return children;
};

/**
 * Point d'entrée principal de l'application React.
 * Configure les fournisseurs de contexte (Thème, Auth) et définit l'ensemble des routes.
 */
function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="app-container">
            <Navbar />
            <div className="content-wrapper">
              <Routes>
                {/* Routes publiques */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Routes Utilisateur (protégées) */}
                <Route path="/dashboard" element={
                  <ProtectedRoute userOnly={true}>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                
                <Route path="/transactions" element={
                  <ProtectedRoute userOnly={true}>
                    <Transactions />
                  </ProtectedRoute>
                } />
                
                <Route path="/categories" element={
                  <ProtectedRoute userOnly={true}>
                    <Categories />
                  </ProtectedRoute>
                } />
                
                <Route path="/budgets" element={
                  <ProtectedRoute userOnly={true}>
                    <Budgets />
                  </ProtectedRoute>
                } />

                <Route path="/reports" element={
                  <ProtectedRoute userOnly={true}>
                    <Reports />
                  </ProtectedRoute>
                } />

                <Route path="/profile" element={
                  <ProtectedRoute userOnly={true}>
                    <Profile />
                  </ProtectedRoute>
                } />

                {/* Routes Administration (protégées) */}
                <Route path="/admin" element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminLayout>
                      <AdminDashboard />
                    </AdminLayout>
                  </ProtectedRoute>
                } />

                <Route path="/admin/users" element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminLayout>
                      <AdminUsers />
                    </AdminLayout>
                  </ProtectedRoute>
                } />

                <Route path="/admin/reports" element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminLayout>
                      <AdminReports />
                    </AdminLayout>
                  </ProtectedRoute>
                } />
              </Routes>
            </div>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
