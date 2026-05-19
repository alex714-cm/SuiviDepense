import React, { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './Home.css';

/**
 * Composant Home (Page d'accueil).
 * Présente les fonctionnalités de l'application avec un design moderne et des animations au défilement.
 */
const Home = () => {
    const { user } = useContext(AuthContext);

    /**
     * Initialise l'IntersectionObserver pour déclencher les animations "reveal" 
     * lorsque les éléments entrent dans le champ de vision de l'utilisateur.
     */
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                }
            });
        }, { threshold: 0.1 });

        // Observe tous les éléments ayant les classes de révélation
        document.querySelectorAll('.reveal, .reveal-left').forEach(el => observer.observe(el));
        
        return () => observer.disconnect();
    }, []);

    return (
        <div className="home-container">
            {/* Décorations d'arrière-plan (Blobs colorés) */}
            <div className="bg-decorations" aria-hidden="true">
                <div className="blob blob-1"></div>
                <div className="blob blob-2"></div>
                <div className="blob blob-3"></div>
            </div>

            {/* Section Héro : Titre principal et appel à l'action */}
            <section className="hero-section">
                <div className="container">
                    <div className="row align-items-center g-5">
                        <div className="col-lg-6 reveal">
                            <h1 className="hero-title mt-3">
                                Maîtrisez Votre <br />
                                <span className="gradient-text">Argent</span>, Forgez <br />
                                Votre <span className="gradient-text">Avenir</span>.
                            </h1>
                            <p className="hero-desc">
                                SuiviDépenses est l'outil intelligent conçu pour simplifier votre gestion financière.
                                Visualisez vos flux, fixez des budgets et atteignez vos rêves plus rapidement.
                            </p>
                            <div className="d-flex flex-wrap gap-3 mt-4">
                                {!user ? (
                                    <>
                                        <Link to="/register" className="btn-cta-primary">Démarrer Maintenant</Link>
                                        <Link to="/login" className="btn-cta-secondary">Se Connecter</Link>
                                    </>
                                ) : (
                                    <Link to="/dashboard" className="btn-cta-primary">Tableau de Bord →</Link>
                                )}
                            </div>
                        </div>
                        <div className="col-lg-6 text-center reveal">
                            <div className="hero-image-wrapper">
                                <img
                                    src="/images/Dash.png"
                                    alt="Finance Dashboard"
                                    className="img-fluid hero-img shadow-lg rounded-4"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Section Fonctionnalités (Features) */}
            <section id="apropos" className="features-section">
                <div className="container">
                    <div className="text-center mb-5 reveal">
                        <span className="section-badge">L'Innovation à votre service</span>
                        <h2 className="section-title mt-3">Tout ce dont vous avez besoin</h2>
                        <div className="gradient-line mx-auto my-3"></div>
                        <p className="section-desc">Une interface puissante pour transformer la complexité de vos finances en clarté absolue.</p>
                    </div>
                    <div className="row g-4">
                        <div className="col-md-4 reveal">
                            <div className="feature-card">
                                <div className="feature-icon icon-blue"><i className="bi bi-graph-up-arrow"></i></div>
                                <h4 className="fw-bold mt-4 mb-3">Analyses Visuelles</h4>
                                <p className="text-muted mb-0">Des graphiques interactifs pour comprendre vos habitudes de dépense en un coup d'œil.</p>
                            </div>
                        </div>
                        <div className="col-md-4 reveal">
                            <div className="feature-card feature-card-highlight">
                                <div className="feature-icon icon-purple"><i className="bi bi-wallet2"></i></div>
                                <h4 className="fw-bold mt-4 mb-3">Budgets Intelligents</h4>
                                <p className="text-muted mb-0">Fixez des limites par catégorie et recevez des alertes automatiques avant de les dépasser.</p>
                            </div>
                        </div>
                        <div className="col-md-4 reveal">
                            <div className="feature-card">
                                <div className="feature-icon icon-teal"><i className="bi bi-shield-lock"></i></div>
                                <h4 className="fw-bold mt-4 mb-3">Sécurité Maximale</h4>
                                <p className="text-muted mb-0">Vos données personnelles sont cryptées et protégées avec les standards de sécurité les plus élevés.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Section d'information supplémentaire avec illustration */}
            <section className="info-section">
                <div className="container">
                    <div className="row align-items-center g-5">
                        <div className="col-lg-6 text-center reveal">
                            <div className="illustration-wrap">
                                <img
                                    src="/images/Budj.png"
                                    alt="Smart Budgets"
                                    className="img-fluid info-img shadow-lg rounded-4"
                                />
                            </div>
                        </div>
                        <div className="col-lg-6 reveal">
                            <span className="section-badge">Technologie avancée</span>
                            <h2 className="section-title mt-3 mb-4">L'Intelligence au service de votre portefeuille</h2>
                            <p className="text-muted mb-4">Notre plateforme automatise les calculs fastidieux pour vous laisser vous concentrer sur l'essentiel.</p>
                            <div className="info-list">
                                <div className="info-item reveal-left">
                                    <div className="info-icon"><i className="bi bi-file-earmark-pdf"></i></div>
                                    <div>
                                        <h6 className="fw-bold mb-1">Rapports PDF/Excel</h6>
                                        <p className="text-muted small mb-0">Exportation en un clic.</p>
                                    </div>
                                </div>
                                <div className="info-item reveal-left">
                                    <div className="info-icon info-icon-blue"><i className="bi bi-cloud-check"></i></div>
                                    <div>
                                        <h6 className="fw-bold mb-1">Sync Temps Réel</h6>
                                        <p className="text-muted small mb-0">Accédez à vos données partout.</p>
                                    </div>
                                </div>
                                <div className="info-item reveal-left">
                                    <div className="info-icon info-icon-dark"><i className="bi bi-moon-stars"></i></div>
                                    <div>
                                        <h6 className="fw-bold mb-1">Mode Sombre</h6>
                                        <p className="text-muted small mb-0">Interface élégante et reposante.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Section Contact : Formulaire pour les prospects */}
            <section id="contact" className="contact-section">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-lg-8 reveal">
                            <div className="contact-card">
                                <h2 className="fw-bold text-center mb-5">Contactez Nous!</h2>
                                <form>
                                    <div className="row g-4">
                                        <div className="col-md-6">
                                            <input type="text" className="form-control py-3 rounded-4 shadow-sm border-0" placeholder="Nom" />
                                        </div>
                                        <div className="col-md-6">
                                            <input type="email" className="form-control py-3 rounded-4 shadow-sm border-0" placeholder="Email" />
                                        </div>
                                        <div className="col-12">
                                            <textarea className="form-control py-3 rounded-4 shadow-sm border-0" rows="5" placeholder="Votre Message"></textarea>
                                        </div>
                                        <div className="col-12">
                                            <button type="submit" className="btn-cta-primary w-100 py-3">Envoyer</button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pied de page (Footer) */}
            <footer className="footer-main">
                <div className="container">
                    <div className="row g-4 justify-content-between">
                        <div className="col-lg-4 col-md-6">
                            <h4 className="fw-bold mb-3 text-primary">SuiviDépenses</h4>
                            <p className="text-white-50">Votre partenaire de confiance pour une gestion financière moderne.</p>
                            <div className="social-icons mt-4">
                                <a href="#" className="social-link fb"><i className="bi bi-facebook"></i></a>
                                <a href="#" className="social-link ig"><i className="bi bi-instagram"></i></a>
                                <a href="#" className="social-link wa"><i className="bi bi-whatsapp"></i></a>
                            </div>
                        </div>
                        <div className="col-lg-4 col-md-6">
                            <h5 className="fw-bold mb-3">Contact</h5>
                            <p className="text-white-50 mb-2"><i className="bi bi-geo-alt-fill text-primary me-2"></i>123 Avenue Nahda, Rabat</p>
                            <p className="text-white-50 mb-2"><i className="bi bi-telephone-fill text-primary me-2"></i>+212 522 99 88 78</p>
                            <p className="text-white-50"><i className="bi bi-envelope-fill text-primary me-2"></i>contact@suividepenses.ma</p>
                        </div>
                        <div className="col-lg-3 col-md-6">
                            <h5 className="fw-bold mb-3">Légal</h5>
                            <ul className="list-unstyled">
                                <li className="mb-2"><a href="#" className="footer-link">Mentions légales</a></li>
                                <li className="mb-2"><a href="#" className="footer-link">Confidentialité</a></li>
                                <li><a href="#" className="footer-link">Conditions d'utilisation</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <p className="mb-0 text-white-50 small">© {new Date().getFullYear()} Tous droits réservés — <strong className="text-white">by Alae Sa</strong></p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
