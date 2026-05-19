import React, { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import SalaryModal from '../Modal/SalaryModal';
import ThemeToggle from '../Buttons/ThemeToggle';
import NavbarHome from '../home/NavbarHome';

import NavbarAdmin from '../AdminSection/NavbarAdmin';

const NavbarUserContent = ({ user, isDropdownOpen, setIsDropdownOpen, isMobileMenuOpen, setIsMobileMenuOpen, handleLogout }) => {
    const location = useLocation();
    
    return (
        <nav className="custom-navbar">
            <div className="container d-flex align-items-center justify-content-between py-2">
                {/* LOGO */}
                <Link className="d-flex align-items-center text-decoration-none" to="/" onClick={() => setIsMobileMenuOpen(false)}>
                    <div className="nav-logo-icon me-2">
                        <i className="bi bi-wallet2"></i>
                    </div>
                    <span className="nav-brand">Suivi<span>Dépenses</span></span>
                </Link>

                {/* HAMBURGER */}
                <button
                    className="nav-hamburger d-lg-none"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    <i className={`bi ${isMobileMenuOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
                </button>

                {/* MENU WRAPPER */}
                <div className={`nav-menu-collapsible d-lg-flex align-items-center justify-content-between flex-grow-1 ms-lg-4 ${isMobileMenuOpen ? 'show' : ''}`}>
                    {/* Actions rapides Mobile (Haut Droite) */}
                    <div className="nav-mobile-actions d-lg-none d-flex gap-2">
                        <ThemeToggle />
                        <button className="nav-logout-btn shadow-sm" onClick={handleLogout} title="Déconnexion">
                            <i className="bi bi-box-arrow-right"></i>
                        </button>
                    </div>

                    {/* LINKS */}
                    <ul className="list-unstyled mb-0 d-lg-flex align-items-center gap-1">
                        <li><Link className={`nav-lnk ${location.pathname === '/dashboard' ? 'active' : ''}`} to="/dashboard" onClick={() => setIsMobileMenuOpen(false)}>Dashboard</Link></li>
                        <li><Link className={`nav-lnk ${location.pathname === '/transactions' ? 'active' : ''}`} to="/transactions" onClick={() => setIsMobileMenuOpen(false)}>Transactions</Link></li>
                        <li><Link className={`nav-lnk ${location.pathname === '/categories' ? 'active' : ''}`} to="/categories" onClick={() => setIsMobileMenuOpen(false)}>Catégories</Link></li>
                        <li><Link className={`nav-lnk ${location.pathname === '/budgets' ? 'active' : ''}`} to="/budgets" onClick={() => setIsMobileMenuOpen(false)}>Budgets</Link></li>
                        <li><Link className={`nav-lnk ${location.pathname === '/reports' ? 'active' : ''}`} to="/reports" onClick={() => setIsMobileMenuOpen(false)}><i className="bi bi-graph-up me-1"></i>Rapports</Link></li>
                    </ul>

                    {/* AUTH & THEME */}
                    <ul className="list-unstyled mb-0 d-lg-flex align-items-center gap-3 mt-3 mt-lg-0">
                        <li className="d-none d-lg-block"><ThemeToggle /></li>
                        <li>
                            <Link className="nav-user-pill shadow-sm" to="/profile" onClick={() => setIsMobileMenuOpen(false)}>
                                {user?.profilePic
                                    ? <img src={user.profilePic} alt="avatar" className="nav-avatar-img" />
                                    : <div className="nav-avatar-img d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary"><i className="bi bi-person"></i></div>
                                }
                                <span>{user.username}</span>
                            </Link>
                        </li>
                        <li className="d-none d-lg-block">
                            <button className="nav-logout-btn" onClick={handleLogout} title="Déconnexion">
                                <i className="bi bi-box-arrow-right"></i>
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
};


const NavbarUser = () => {
    const { user, logout, isAdmin, login } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [isSalaryModalOpen, setIsSalaryModalOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Close all menus on route change
    useEffect(() => {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
        logout();
        navigate('/');
    };

    const handleSalarySave = async (newSalary) => {
        try {
            const response = await api.put('/auth/salary', { salary: newSalary });
            const token = localStorage.getItem('token');
            login(token, user.username, user.role, response.data.salary, user.profilePic);
            setIsSalaryModalOpen(false);
            setIsDropdownOpen(false);
        } catch (error) {
            console.error("Erreur mise à jour salaire", error);
        }
    };

    const commonProps = {
        user,
        handleLogout,
        isDropdownOpen,
        setIsDropdownOpen,
        isMobileMenuOpen,
        setIsMobileMenuOpen
    };

    // If on the Home page, show the NavbarHome
    if (location.pathname === '/') {
        return (
            <>
                <NavbarHome {...commonProps} />
                <SalaryModal 
                    show={isSalaryModalOpen} 
                    currentSalary={user?.salary} 
                    onSave={handleSalarySave} 
                    onCancel={() => setIsSalaryModalOpen(false)} 
                />
            </>
        );
    }

    // Otherwise, check authentication
    if (!user) {
        return <NavbarHome {...commonProps} />;
    }

    if (isAdmin()) {
        return <NavbarAdmin {...commonProps} />;
    }

    return (
        <>
            <NavbarUserContent 
                {...commonProps}
                onOpenSalaryModal={() => { setIsSalaryModalOpen(true); setIsDropdownOpen(false); }}
            />
            <SalaryModal 
                show={isSalaryModalOpen} 
                currentSalary={user?.salary} 
                onSave={handleSalarySave} 
                onCancel={() => setIsSalaryModalOpen(false)} 
            />
        </>
    );
};

const styles = `
    .navbar-avatar {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        object-fit: cover;
        border: 1px solid rgba(74, 58, 255, 0.2);
    }
`;

if (typeof document !== 'undefined') {
    const styleSheet = document.createElement("style");
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
}

export default NavbarUser;

