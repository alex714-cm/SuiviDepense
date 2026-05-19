import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ThemeToggle from '../Buttons/ThemeToggle';

const NavbarHome = ({ isDropdownOpen, setIsDropdownOpen, user, handleLogout }) => {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 30);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollTo = (id) => (e) => {
        e.preventDefault();
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        setIsDropdownOpen(false);
    };

    return (
        <nav className={`custom-navbar ${scrolled ? 'shadow-sm' : ''}`}>
            <div className="container d-flex align-items-center justify-content-between py-2">
                {/* LOGO */}
                <Link className="d-flex align-items-center text-decoration-none" to="/">
                    <div className="nav-logo-icon me-2">
                        <i className="bi bi-wallet2"></i>
                    </div>
                    <span className="nav-brand">Suivi<span>Dépenses</span></span>
                </Link>

                {/* HAMBURGER */}
                <button
                    className="nav-hamburger d-lg-none"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    aria-label="Menu"
                >
                    <i className={`bi ${isDropdownOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
                </button>

                {/* MENU WRAPPER */}
                <div className={`nav-menu-collapsible d-lg-flex align-items-center justify-content-between flex-grow-1 ms-lg-4 ${isDropdownOpen ? 'show' : ''}`}>
                    {/* Actions rapides Mobile (Haut Droite) */}
                    <div className="nav-mobile-actions d-lg-none d-flex gap-2">
                        <ThemeToggle />
                        {user && (
                            <button className="nav-logout-btn shadow-sm" onClick={handleLogout} title="Déconnexion">
                                <i className="bi bi-box-arrow-right"></i>
                            </button>
                        )}
                    </div>

                    {/* LINKS */}
                    <ul className="list-unstyled mb-0 d-lg-flex align-items-center gap-1">
                        <li><a className="nav-lnk" href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({top: 0, behavior: 'smooth'}); setIsDropdownOpen(false); }}>Accueil</a></li>
                        <li><a className="nav-lnk" href="#apropos" onClick={scrollTo('apropos')}>À propos</a></li>
                        <li><a className="nav-lnk" href="#contact" onClick={scrollTo('contact')}>Contact</a></li>
                    </ul>

                    {/* AUTH & THEME */}
                    <ul className="list-unstyled mb-0 d-lg-flex align-items-center gap-3 mt-3 mt-lg-0">
                        <li className="d-none d-lg-block"><ThemeToggle /></li>
                        {user ? (
                            <>
                                <li>
                                    <Link className="nav-user-pill shadow-sm" to="/dashboard" onClick={() => setIsDropdownOpen(false)}>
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
                            </>
                        ) : (
                            <>
                                <li><Link className="nav-lnk fw-bold" to="/login" onClick={() => setIsDropdownOpen(false)}>Connexion</Link></li>
                                <li><Link className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm" style={{ textDecoration: 'none' }} to="/register" onClick={() => setIsDropdownOpen(false)}>S'inscrire</Link></li>
                            </>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default NavbarHome;

