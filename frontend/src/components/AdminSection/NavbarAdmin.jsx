import React from 'react';
import { Link } from 'react-router-dom';
import ThemeToggle from '../Buttons/ThemeToggle';


const NavbarAdmin = ({ handleLogout, isDropdownOpen, setIsDropdownOpen }) => (
    <nav className="navbar navbar-expand-lg navbar-dark bg-danger border-bottom">
        <div className="container">
            <Link className="navbar-brand fw-bold fs-4" to="/admin">
                <i className="bi bi-shield-lock me-2"></i>Admin Panel
            </Link>
            <button className="navbar-toggler" type="button" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                <span className="navbar-toggler-icon"></span>
            </button>
            <div className={`collapse navbar-collapse ${isDropdownOpen ? 'show' : ''}`} id="navbarNav">
                {/* Actions rapides Mobile (Haut Droite) */}
                <div className="nav-mobile-actions d-lg-none d-flex gap-2">
                    <ThemeToggle />
                    <button className="nav-logout-btn shadow-sm" onClick={handleLogout} title="Déconnexion">
                        <i className="bi bi-power"></i>
                    </button>
                </div>
                <ul className="navbar-nav ms-auto align-items-center mt-3 mt-lg-0">
                    <li className="nav-item">
                        <Link className="nav-link fw-bold text-white px-3" to="/admin">Dashboard Admin</Link>
                    </li>
                    <li className="nav-item ms-lg-2 d-none d-lg-block">
                        <ThemeToggle />
                    </li>
                    <li className="nav-item ms-lg-3 d-none d-lg-block">
                        <button className="btn btn-outline-light rounded-pill px-4" onClick={handleLogout}>
                            <i className="bi bi-power me-2"></i>Quitter
                        </button>
                    </li>
                </ul>
            </div>
        </div>
    </nav>
);

export default NavbarAdmin;
