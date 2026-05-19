import React, { useEffect, useState, useContext } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { PrimaryButton, OutlineButton } from '../Buttons/Buttons';
import SalaryModal from '../Modal/SalaryModal';

/**
 * Composant Dashboard (Tableau de bord utilisateur).
 * Affiche un résumé financier, des graphiques d'évolution, l'état des budgets et l'historique récent.
 * Permet également de filtrer les données par mois et par année.
 */
const Dashboard = () => {
    const { user, logout, login, updateProfilePic } = useContext(AuthContext);
    
    // États pour les données et l'interface
    const [transactions, setTransactions] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false); // Utilisé pour l'animation des graphiques
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isSalaryModalOpen, setIsSalaryModalOpen] = useState(false);
    
    const navigate = useNavigate();

    // Filtres temporels
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    /**
     * Récupère les données (transactions et budgets) depuis l'API selon les filtres sélectionnés.
     */
    useEffect(() => {
        fetchData();
        const timer = setTimeout(() => setIsMounted(true), 500);
        return () => clearTimeout(timer);
    }, [selectedMonth, selectedYear]);

    const fetchData = async () => {
        setLoading(true);
        try {
            let transUrl = '/transactions/all';
            let budgetsUrl = '/budgets/all';
            
            if (selectedMonth && selectedYear) {
                const params = `?month=${selectedMonth}&year=${selectedYear}`;
                transUrl += params;
                budgetsUrl += params;
            }

            const [transRes, budgetsRes] = await Promise.all([
                api.get(transUrl),
                api.get(budgetsUrl)
            ]);
            setTransactions(Array.isArray(transRes.data) ? transRes.data : []);
            setBudgets(Array.isArray(budgetsRes.data) ? budgetsRes.data : []);
            setLoading(false);
        } catch (error) {
            console.error("Erreur dashboard", error);
            setLoading(false);
        }
    };

    /**
     * Gère la déconnexion et redirige vers la page de login.
     */
    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    /**
     * Enregistre le nouveau salaire de l'utilisateur.
     * @param {number} newSalary 
     */
    const handleSalarySave = async (newSalary) => {
        try {
            const response = await api.put('/auth/salary', { salary: newSalary });
            const token = localStorage.getItem('token');
            login(token, user.username, user.role, response.data.salary, user.profilePic);
            setIsSalaryModalOpen(false);
        } catch (error) {
            console.error("Erreur mise à jour salaire", error);
        }
    };

    /**
     * Gère le changement de photo de profil via un sélecteur de fichier.
     */
    const handleProfilePictureChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                updateProfilePic(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;

    // --- Calculs des statistiques ---
    const safeTransactions = Array.isArray(transactions) ? transactions : [];
    const incomes = safeTransactions.filter(t => t.categoryType === 'INCOME');
    const expenses = safeTransactions.filter(t => t.categoryType === 'EXPENSE');

    const totalIncome = incomes.reduce((acc, curr) => acc + curr.amount, 0);
    const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    
    // Calcul du solde (Salaire + Revenus - Dépenses)
    const salaryValue = parseFloat(user?.salary || 0);
    const salaryMultiplier = selectedMonth ? 1 : (selectedYear ? 12 : 1);
    const balance = (salaryValue * salaryMultiplier) + totalIncome - totalExpenses;

    const minTransaction = safeTransactions.length > 0 ? Math.min(...safeTransactions.map(t => t.amount)) : 0;
    const maxTransaction = safeTransactions.length > 0 ? Math.max(...safeTransactions.map(t => t.amount)) : 0;

    const recentHistory = [...safeTransactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);

    /**
     * Prépare les données pour le graphique Recharts en fonction du niveau de filtre (mois ou année).
     */
    const safeBudgets = Array.isArray(budgets) ? budgets : [];
    const budgetStatus = safeBudgets
        .map(b => {
            const spent = expenses
                .filter(t => t.categoryId === b.categoryId)
                .reduce((acc, curr) => acc + curr.amount, 0);
            const percent = (spent / b.amountLimit) * 100;
            return { ...b, spent, percent };
        });

    let chartData = [];
    let chartTitle = "Aperçu des Dépenses";

    if (selectedMonth && selectedYear) {
        chartTitle = "Évolution Quotidienne";
        const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
        for (let i = 1; i <= daysInMonth; i++) {
            const dayStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const dayTransactions = safeTransactions.filter(t => t.date === dayStr);
            chartData.push({
                name: String(i),
                date: new Date(dayStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
                Revenu: dayTransactions.filter(t => t.categoryType === 'INCOME').reduce((s, t) => s + t.amount, 0),
                Dépense: dayTransactions.filter(t => t.categoryType === 'EXPENSE').reduce((s, t) => s + t.amount, 0),
                details: dayTransactions.map(t => ({
                    label: t.description || t.categoryName,
                    amount: t.amount,
                    type: t.categoryType
                }))
            });
        }
    } else if (selectedYear) {
        chartTitle = "Évolution Mensuelle";
        const monthsNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
        for (let i = 1; i <= 12; i++) {
            const monthPrefix = `${selectedYear}-${String(i).padStart(2, '0')}`;
            const monthTransactions = safeTransactions.filter(t => t.date.startsWith(monthPrefix));
            chartData.push({
                name: monthsNames[i - 1],
                date: `${monthsNames[i - 1]} ${selectedYear}`,
                Revenu: monthTransactions.filter(t => t.categoryType === 'INCOME').reduce((s, t) => s + t.amount, 0),
                Dépense: monthTransactions.filter(t => t.categoryType === 'EXPENSE').reduce((s, t) => s + t.amount, 0)
            });
        }
    } else {
        chartTitle = "Transactions Récentes";
        chartData = safeTransactions.slice(0, 15).reverse().map(t => ({
            name: t.date.substring(5),
            date: t.description || t.categoryName,
            Revenu: t.categoryType === 'INCOME' ? t.amount : 0,
            Dépense: t.categoryType === 'EXPENSE' ? t.amount : 0
        }));
    }

    /**
     * Info-bulle personnalisée pour le graphique Recharts.
     */
    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="glass-card p-3 border-0 shadow-sm" style={{ background: 'var(--card-bg)', border: '1px solid var(--glass-border)', minWidth: '180px', borderRadius: '15px' }}>

                    <p className="small fw-bold mb-2 text-primary border-bottom pb-1">{data.date}</p>
                    {payload.map((entry, index) => (
                        <div key={index} className="d-flex justify-content-between align-items-center mb-1">
                            <span className="small text-muted fw-semibold">{entry.name} :</span>
                            <span className="small fw-bold" style={{ color: entry.color }}>
                                {entry.value.toFixed(0)} DH
                            </span>
                        </div>
                    ))}
                    
                    {data.details && data.details.length > 0 && (
                        <div className="mt-2 pt-2 border-top">
                            <p className="x-small text-muted fw-bold mb-2 text-uppercase" style={{ fontSize: '0.65rem', letterSpacing: '0.5px' }}>Détails des opérations</p>
                            {data.details.slice(0, 5).map((d, idx) => (
                                <div key={idx} className="d-flex justify-content-between align-items-center mb-1 gap-3">
                                    <span className="text-truncate text-muted" style={{ maxWidth: '100px', fontSize: '0.75rem' }}>{d.label}</span>
                                    <span className={`fw-bold ${d.type === 'INCOME' ? 'text-success' : 'text-danger'}`} style={{ fontSize: '0.75rem' }}>
                                        {d.type === 'INCOME' ? '+' : '-'}{d.amount}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="app-layout fade-in">
            {/* Filtres mobiles */}
            <div className="d-lg-none mb-4 glass-card p-3 border-0 shadow-sm" style={{ borderRadius: '20px', background: 'rgba(255,255,255,0.9)' }}>
                <div className="d-flex align-items-center gap-2">
                    <div className="bg-primary bg-opacity-10 p-2 rounded-3 me-2">
                        <i className="bi bi-calendar-event text-primary fs-5"></i>
                    </div>
                    <select 
                        className="form-select border-0 bg-light rounded-pill px-3 fw-bold text-dark shadow-none" 
                        value={selectedMonth} 
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        style={{ height: '45px' }}
                    >
                        <option value="">Tous les mois</option>
                        {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                            <option key={m} value={m}>{new Date(0, m - 1).toLocaleString('fr-FR', { month: 'long' })}</option>
                        ))}
                    </select>
                    <select 
                        className="form-select border-0 bg-light rounded-pill px-3 fw-bold text-dark shadow-none" 
                        value={selectedYear} 
                        onChange={(e) => setSelectedYear(e.target.value)}
                        style={{ height: '45px' }}
                    >
                        <option value="">Années</option>
                        {[2024, 2025, 2026, 2027].map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Sidebar gauche (Profil et Navigation) */}
            <aside className={`sidebar shadow-sm ${isSidebarOpen ? 'mobile-open' : ''}`}>
                <div className="text-center mb-5 mt-4">
                    <div className="position-relative d-inline-block">
                        <div className="avatar-circle mx-auto mb-3 shadow-sm overflow-hidden">
                            {user?.profilePic ? (
                                <img src={user.profilePic} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <i className="bi bi-person-fill text-primary" style={{ fontSize: '2.5rem' }}></i>
                            )}
                        </div>
                        <label htmlFor="profile-upload" className="camera-icon shadow-sm" title="Changer la photo">
                            <i className="bi bi-camera-fill"></i>
                        </label>
                        <input 
                            type="file" 
                            id="profile-upload" 
                            className="d-none" 
                            accept="image/*"
                            onChange={handleProfilePictureChange}
                        />
                    </div>
                    <h4 className="fw-bold m-0">{user?.username || 'Utilisateur'}</h4>
                    <p className="text-muted small">Espace Personnel</p>
                </div>

                <nav className="nav-menu">
                    <div className="px-3 mb-4 d-flex flex-column gap-2">
                        <select 
                            className="form-select form-select-sm border-0 shadow-sm" 
                            value={selectedMonth} 
                            onChange={(e) => setSelectedMonth(e.target.value)}
                        >
                            <option value="">Tous les mois</option>
                            {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                                <option key={m} value={m}>{new Date(0, m - 1).toLocaleString('fr-FR', { month: 'long' })}</option>
                            ))}
                        </select>
                        <select 
                            className="form-select form-select-sm border-0 shadow-sm" 
                            value={selectedYear} 
                            onChange={(e) => setSelectedYear(e.target.value)}
                        >
                            <option value="">Toutes les années</option>
                            {[2024, 2025, 2026, 2027].map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>

                    <Link to="/dashboard" className="nav-link-custom active" onClick={() => setIsSidebarOpen(false)}><i className="bi bi-grid-1x2-fill"></i> Tableau de bord</Link>
                    <Link to="/transactions" className="nav-link-custom" onClick={() => setIsSidebarOpen(false)}><i className="bi bi-list-ul"></i> Transactions</Link>
                    <Link to="/categories" className="nav-link-custom" onClick={() => setIsSidebarOpen(false)}><i className="bi bi-tags"></i> Catégories</Link>
                    <Link to="/budgets" className="nav-link-custom" onClick={() => setIsSidebarOpen(false)}><i className="bi bi-wallet2"></i> Budgets</Link>
                    <hr className="my-3 opacity-25" />
                    <Link to="/profile" className="nav-link-custom text-primary" onClick={() => setIsSidebarOpen(false)}><i className="bi bi-person-gear"></i> Mon Profil</Link>
                </nav>

                <button onClick={handleLogout} className="nav-link-custom mt-auto border-0 bg-transparent text-danger text-start">
                    <i className="bi bi-box-arrow-left"></i> Déconnexion
                </button>
            </aside>

            {/* Contenu principal */}
            <main className="main-content">
                <div className="row g-4">
                    <div className="col-lg-8">
                        {/* Graphique principal */}
                        <div className="glass-card mb-4" style={{ minHeight: '400px' }}>
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h4 className="fw-bold m-0">{chartTitle}</h4>
                            </div>
                            
                            {isMounted ? (
                                <div className="recharts-wrapper" style={{ width: '100%', height: '320px', minWidth: '0' }}>
                                    <ResponsiveContainer width="100%" height={320} minWidth={0} debounce={50}>
                                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 15, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--glass-border)" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: 'var(--text-muted)'}} />
                                            <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: 'var(--text-muted)'}} />
                                            <Tooltip content={<CustomTooltip />} cursor={{fill: 'var(--sidebar-active-bg)'}} />
                                            <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '20px' }} />

                                            <Bar dataKey="Revenu" fill="#2ecc71" stackId="a" radius={[4, 4, 0, 0]} barSize={25} />
                                            <Bar dataKey="Dépense" fill="#ff4757" stackId="a" radius={[4, 4, 0, 0]} barSize={25} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="d-flex align-items-center justify-content-center" style={{ height: '320px' }}>
                                    <div className="spinner-border text-primary-subtle" role="status"></div>
                                </div>
                            )}
                        </div>

                        {/* Section Alertes Budgets */}
                        <div className="glass-card mb-4">
                            <h4 className="fw-bold mb-4">Alertes Budgets (Ce mois)</h4>
                            {budgetStatus.length === 0 ? (
                                <p className="text-muted small">Aucun budget défini pour ce mois.</p>
                            ) : (
                                <div className="row g-3">
                                    {budgetStatus.map(b => (
                                        <div key={b.id} className="col-md-6">
                                            <div className="p-3 border-0 rounded-4" style={{ background: 'var(--sidebar-active-bg)', border: '1px solid var(--glass-border) !important' }}>
                                                <div className="d-flex justify-content-between mb-2">
                                                    <span className="fw-bold">{b.categoryName}</span>
                                                    <span className={`small fw-bold ${b.percent > 100 ? 'text-danger' : 'text-muted'}`}>
                                                        {b.spent.toFixed(0)} / {b.amountLimit} DH
                                                    </span>
                                                </div>
                                                <div className="progress rounded-pill bg-dark bg-opacity-10" style={{ height: '8px' }}>
                                                    <div 
                                                        className={`progress-bar rounded-pill ${b.percent > 100 ? 'bg-danger' : b.percent > 80 ? 'bg-warning' : 'bg-primary'}`} 
                                                        style={{ width: `${Math.min(b.percent, 100)}%` }}
                                                    ></div>
                                                </div>
                                                {b.spent > b.amountLimit ? (
                                                    <div className="mt-2 text-danger small fw-bold">
                                                        <i className="bi bi-exclamation-triangle-fill me-1"></i>
                                                        Budget dépassé de {(b.spent - b.amountLimit).toFixed(0)} DH !
                                                    </div>
                                                ) : b.spent === b.amountLimit ? (
                                                    <div className="mt-2 text-danger small fw-bold">
                                                        <i className="bi bi-exclamation-triangle-fill me-1"></i>
                                                        Budget atteint !
                                                    </div>
                                                ) : b.percent >= 75 ? (
                                                    <div className="mt-2 text-warning small fw-bold">
                                                        <i className="bi bi-exclamation-circle-fill me-1"></i>
                                                        Budget presque atteint.
                                                    </div>
                                                ) : null}
                                            </div>

                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Cartes récapitulatives (Widgets) */}
                        <div className="row g-3">
                            <div className="col-md-4">
                                <div className="glass-card text-center h-100 p-3">
                                    <p className="text-muted small mb-1">Revenu Total</p>
                                    <h4 className="fw-bold text-success">{totalIncome.toFixed(0)} DH</h4>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="glass-card text-center h-100 p-3">
                                    <p className="text-muted small mb-1">Dépense Totale</p>
                                    <h4 className="fw-bold text-danger">{totalExpenses.toFixed(0)} DH</h4>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="glass-card text-center h-100 p-3 shadow-sm" style={{ border: '1px solid var(--glass-border)' }}>
                                    <p className="text-muted small mb-1">Solde Total</p>
                                    <h4 className="fw-bold" style={{color: 'var(--income)'}}>{balance.toFixed(0)} DH</h4>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="col-lg-4">
                        {/* Historique rapide */}
                        <div className="glass-card mb-4">
                            <h5 className="fw-bold mb-4">Historique Récent</h5>
                            {recentHistory.map(t => (
                                <div key={t.id} className="history-item shadow-sm border-0 mb-3">
                                    <span className="small fw-semibold">{t.description || 'Transaction'} : </span>
                                    <span className={`fw-bold ${t.categoryType === 'INCOME' ? 'income-text' : 'expense-text'}`}>
                                        {t.categoryType === 'INCOME' ? '+' : '-'}{t.amount.toFixed(0)} DH
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Widget Salaire et Records */}
                        <div className="glass-card mb-4 bg-light border-0 text-center">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <h6 className="fw-bold m-0">Mon Salaire Fixe</h6>
                                <OutlineButton className="btn-xs border-0" onClick={() => setIsSalaryModalOpen(true)} icon="pencil" />
                            </div>
                            
                            <h3 className="fw-bold text-primary m-0">{user?.salary || 0} DH</h3>

                            <div className="d-flex justify-content-between px-2 mt-3 border-top pt-2">
                                <span className="text-muted x-small">MIN (TRANSAC)</span>
                                <span className="text-muted x-small">MAX (TRANSAC)</span>
                            </div>
                            <div className="d-flex justify-content-between px-2">
                                <span className="fw-bold small text-success">{minTransaction.toFixed(0)} DH</span>
                                <span className="fw-bold small text-danger">{maxTransaction.toFixed(0)} DH</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <SalaryModal 
                show={isSalaryModalOpen} 
                currentSalary={user?.salary} 
                onSave={handleSalarySave} 
                onCancel={() => setIsSalaryModalOpen(false)} 
            />

            <style dangerouslySetInnerHTML={{ __html: `
                .avatar-circle {
                    width: 70px;
                    height: 70px;
                    background: var(--card-bg);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 3px solid var(--primary);
                    position: relative;
                }

                .camera-icon {
                    position: absolute;
                    bottom: 15px;
                    right: -5px;
                    background: #4a3aff;
                    color: white;
                    width: 26px;
                    height: 26px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    border: 2px solid white;
                    transition: all 0.2s ease;
                    z-index: 10;
                }
                .camera-icon:hover {
                    transform: scale(1.1);
                    background: #3929e0;
                }
                .camera-icon i {
                    font-size: 0.85rem;
                }

                .x-small { font-size: 0.7rem; font-weight: bold; text-transform: uppercase; }
                .btn-xs { padding: 0.2rem 0.4rem; font-size: 0.75rem; }
                
                @media (max-width: 991px) {
                    .app-layout { flex-direction: column; padding: 10px; }
                    .sidebar { display: none; }
                    .main-content { padding: 5px; margin-top: 0; width: 100%; }
                    .glass-card { margin-bottom: 20px; }
                }
            `}} />
        </div>
    );
};

export default Dashboard;
