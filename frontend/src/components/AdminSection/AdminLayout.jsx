import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const AdminLayout = ({ children }) => {
    const { user, logout } = useContext(AuthContext);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <div className="app-layout fade-in">
            {/* MOBILE HEADER */}
            <div className="d-lg-none mobile-header d-flex justify-content-between align-items-center p-3 mb-3 glass-card">
                <h4 className="fw-bold text-danger m-0">AdminPanel</h4>
                <button className="btn btn-danger" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                    <i className={`bi bi-${isSidebarOpen ? 'x' : 'list'}`}></i>
                </button>
            </div>

            {/* SIDEBAR */}
            <aside className={`sidebar shadow-sm border-end border-danger border-opacity-25 ${isSidebarOpen ? 'mobile-open' : ''}`}>
                <div className="text-center mb-5">
                    <div className="avatar-circle mx-auto mb-3 shadow-sm border-danger">
                        <i className="bi bi-shield-lock-fill text-danger" style={{ fontSize: '2.5rem' }}></i>
                    </div>
                    <h4 className="fw-bold m-0 text-danger">Administration</h4>
                    <p className="text-muted small">{user?.username || 'Admin'}</p>
                </div>

                <nav className="nav-menu">
                    <Link to="/admin" className={`nav-link-custom ${isActive('/admin')}`} onClick={() => setIsSidebarOpen(false)}>
                        <i className="bi bi-speedometer2"></i> Dashboard
                    </Link>
                    <Link to="/admin/users" className={`nav-link-custom ${isActive('/admin/users')}`} onClick={() => setIsSidebarOpen(false)}>
                        <i className="bi bi-people-fill"></i> Utilisateurs
                    </Link>

                    <Link to="/admin/reports" className={`nav-link-custom ${isActive('/admin/reports')}`} onClick={() => setIsSidebarOpen(false)}>
                        <i className="bi bi-bar-chart-line-fill"></i> Rapports
                    </Link>
                </nav>

                <button onClick={handleLogout} className="nav-link-custom mt-auto border-0 bg-transparent text-danger text-start">
                    <i className="bi bi-box-arrow-left"></i> Déconnexion
                </button>
            </aside>

            {/* MAIN CONTENT */}
            <main className="main-content">
                {children}
            </main>

            <style dangerouslySetInnerHTML={{ __html: `
                .app-layout { display: flex; gap: 20px; }
                .sidebar {
                    width: 280px;
                    background: var(--glass-bg);
                    backdrop-filter: blur(10px);
                    border-radius: 24px;
                    padding: 30px 20px;
                    display: flex;
                    flex-direction: column;
                    min-height: calc(100vh - 100px);
                    position: sticky;
                    top: 90px;
                    transition: all 0.3s ease;
                }
                .avatar-circle.border-danger { border-color: #dc3545 !important; }
                .nav-link-custom {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 12px 20px;
                    color: var(--text-muted);
                    text-decoration: none;
                    border-radius: 12px;
                    margin-bottom: 8px;
                    font-weight: 600;
                    transition: all 0.3s ease;
                }
                .nav-link-custom:hover {
                    background: rgba(220, 53, 69, 0.1);
                    color: #dc3545;
                }
                .nav-link-custom.active {
                    background: #dc3545;
                    color: white;
                    box-shadow: 0 4px 15px rgba(220, 53, 69, 0.3);
                }
                .nav-link-custom i { font-size: 1.2rem; }
                .main-content { 
                    flex: 1; 
                    min-width: 0; 
                    background: var(--glass-bg);
                    backdrop-filter: blur(10px);
                    border-radius: 24px;
                    padding: 30px;
                    transition: all 0.3s ease;
                }
                
                @media (max-width: 991px) {
                    .app-layout { flex-direction: column; padding: 10px; }
                    .sidebar {
                        position: fixed;
                        top: 0;
                        left: -100%;
                        height: 100vh;
                        z-index: 1050;
                        transition: all 0.3s ease;
                        width: 280px;
                    }
                    .sidebar.mobile-open { left: 0; }
                    .main-content { padding: 15px; margin-top: 0; }
                }
            `}} />

        </div>
    );
};

export default AdminLayout;
