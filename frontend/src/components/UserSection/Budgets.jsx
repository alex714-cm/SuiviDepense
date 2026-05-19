import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import ConfirmModal from '../Modal/ConfirmModal';
import { PrimaryButton, BackButton, OutlineButton } from '../Buttons/Buttons';
import Pagination from '../pagination/Pagination';

/**
 * Composant Budgets (Gestion des plafonds de dépenses).
 * Permet à l'utilisateur de définir des limites financières par catégorie pour chaque mois/année.
 * Affiche des jauges de progression et des alertes basées sur les dépenses réelles.
 */
const Budgets = () => {
    const navigate = useNavigate();
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [budgetAlerts, setBudgetAlerts] = useState([]); // Données calculées pour le suivi visuel
    const [loading, setLoading] = useState(true);

    // États pour la pagination
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const pageSize = 8;

    // États pour la modal de création/édition
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [amountLimit, setAmountLimit] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());

    // États pour la modal de confirmation
    const [showConfirm, setShowConfirm] = useState(false);
    const [idToDelete, setIdToDelete] = useState(null);

    // Filtres temporels pour la vue liste et jauges
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    /**
     * Charge les catégories (uniquement de type EXPENSE) pour le formulaire.
     */
    useEffect(() => {
        fetchCategories();
    }, []);

    /**
     * Recharge les budgets et les alertes à chaque changement de page ou de filtre.
     */
    useEffect(() => {
        fetchBudgets();
        if (selectedMonth && selectedYear) {
            fetchAlerts();
        } else {
            setBudgetAlerts([]);
        }
    }, [currentPage, selectedMonth, selectedYear]);

    /**
     * Récupère l'état d'avancement des budgets (dépenses réelles vs limites).
     */
    const fetchAlerts = async () => {
        try {
            const res = await api.get(`/budgets/alerts?month=${selectedMonth}&year=${selectedYear}`);
            setBudgetAlerts(res.data);
        } catch (error) {
            console.error("Erreur alertes", error);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories?size=100');
            const expenseCategories = (res.data.content || res.data).filter(c => c.type === 'EXPENSE');
            setCategories(expenseCategories);
        } catch (error) {
            console.error("Erreur catégories", error);
        }
    };

    /**
     * Récupère la liste paginée des budgets définis.
     */
    const fetchBudgets = async () => {
        setLoading(true);
        try {
            let url = `/budgets?page=${currentPage}&size=${pageSize}`;
            if (selectedMonth && selectedYear) {
                url += `&month=${selectedMonth}&year=${selectedYear}`;
            }
            const res = await api.get(url);
            setBudgets(res.data.content);
            setTotalPages(res.data.totalPages);
            setLoading(false);
        } catch (error) {
            console.error("Erreur budgets", error);
            setLoading(false);
        }
    };

    /**
     * Ouvre la modal pour créer un nouveau budget.
     */
    const openCreateModal = () => {
        setEditingId(null);
        setAmountLimit('');
        setMonth(new Date().getMonth() + 1);
        setYear(new Date().getFullYear());
        setCategoryId(categories.length > 0 ? categories[0].id : '');
        setShowModal(true);
    };

    /**
     * Ouvre la modal pour modifier un budget existant.
     */
    const openEditModal = (budget) => {
        setEditingId(budget.id);
        setAmountLimit(budget.amountLimit);
        setMonth(budget.month);
        setYear(budget.year);
        setCategoryId(budget.categoryId);
        setShowModal(true);
    };

    /**
     * Enregistre les données du budget (POST ou PUT).
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                amountLimit: parseFloat(amountLimit),
                categoryId: parseInt(categoryId),
                month: parseInt(month),
                year: parseInt(year)
            };
            if (editingId) {
                await api.put(`/budgets/${editingId}`, payload);
            } else {
                await api.post('/budgets', payload);
            }
            setShowModal(false);
            fetchBudgets();
            fetchAlerts();
        } catch (error) {
            console.error("Erreur lors de la sauvegarde", error);
        }
    };

    /**
     * Supprime un budget via l'API.
     */
    const handleDelete = async () => {
        try {
            await api.delete(`/budgets/${idToDelete}`);
            setShowConfirm(false);
            fetchBudgets();
            fetchAlerts();
        } catch (error) {
            console.error("Erreur lors de la suppression", error);
        }
    };

    const MONTHS_FR = [
        '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
        'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];

    return (
        <div className="fade-in container py-5">
            {/* En-tête et sélecteurs de filtres */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <div className="d-flex align-items-center gap-3">
                    <BackButton onClick={() => navigate('/dashboard')} />
                    <h2 className="fw-bold text-dark mb-0">Budgets</h2>
                </div>
                <div className="d-flex align-items-center gap-2">
                    <select 
                        className="form-select form-select-sm shadow-sm" 
                        value={selectedMonth} 
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        style={{ width: 'auto' }}
                    >
                        <option value="">Tous les mois</option>
                        {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                            <option key={m} value={m}>{new Date(0, m - 1).toLocaleString('fr-FR', { month: 'long' })}</option>
                        ))}
                    </select>
                    <select 
                        className="form-select form-select-sm shadow-sm" 
                        value={selectedYear} 
                        onChange={(e) => setSelectedYear(e.target.value)}
                        style={{ width: 'auto' }}
                    >
                        <option value="">Toutes les années</option>
                        {[2024, 2025, 2026, 2027].map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>

                    {categories.length > 0 && (
                        <PrimaryButton onClick={openCreateModal} icon="plus-lg" className="ms-2">
                            Nouveau budget
                        </PrimaryButton>
                    )}
                </div>
            </div>

            {categories.length === 0 && !loading && (
                <div className="alert alert-warning">
                    Veuillez d'abord créer une catégorie de type "Dépense" avant de définir un budget.
                </div>
            )}

            {/* Section des jauges de suivi visuel (Alertes) */}
            {budgetAlerts.length > 0 && (
                <div className="row g-4 mb-5">
                    {budgetAlerts.map(alert => {
                        const percent = Math.min((alert.currentSpent / alert.budgetLimit) * 100, 100);
                        let colorClass = "bg-success";
                        if (percent > 90) colorClass = "bg-danger";
                        else if (percent > 75) colorClass = "bg-warning";
                        
                        return (
                            <div className="col-md-6 col-lg-4" key={alert.categoryId}>
                                <div className="glass-card p-4 h-100 border-0" style={{ borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.03)' }}>
                                    <div className="d-flex justify-content-between mb-3">
                                        <h6 className="fw-bolder m-0 text-dark d-flex align-items-center"><i className="bi bi-pie-chart-fill text-primary me-2"></i>{alert.categoryName}</h6>
                                        <span className="fw-bold text-muted small">{alert.currentSpent.toFixed(2)} / {alert.budgetLimit.toFixed(2)} DH</span>
                                    </div>
                                    <div className="progress mb-3" style={{ height: '12px', borderRadius: '10px', backgroundColor: '#f3f4f6' }}>
                                        <div className={`progress-bar ${colorClass} rounded-pill`} role="progressbar" style={{ width: `${percent}%` }}></div>
                                    </div>
                                    
                                    {/* Messages d'alerte contextuels */}
                                    {alert.currentSpent > alert.budgetLimit ? (
                                        <div className="alert alert-danger p-2 m-0 small d-flex align-items-center fw-semibold border-0" style={{ backgroundColor: 'var(--alert-danger-bg)', color: 'var(--alert-danger-text)' }}>
                                            <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                                            Attention : Vous avez dépassé votre budget !
                                        </div>
                                    ) : alert.currentSpent === alert.budgetLimit ? (
                                        <div className="alert alert-danger p-2 m-0 small d-flex align-items-center fw-semibold border-0" style={{ backgroundColor: 'var(--alert-danger-bg)', color: 'var(--alert-danger-text)' }}>
                                            <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                                            Attention : Vous avez atteint votre budget !
                                        </div>
                                    ) : percent >= 75 ? (
                                        <div className="alert alert-warning p-2 m-0 small d-flex align-items-center fw-semibold border-0" style={{ backgroundColor: 'var(--alert-warning-bg)', color: 'var(--alert-warning-text)' }}>
                                            <i className="bi bi-exclamation-circle-fill me-2 fs-5"></i>
                                            Note : Vous avez presque atteint votre budget.
                                        </div>
                                    ) : (
                                        <div className="alert alert-success p-2 m-0 small d-flex align-items-center fw-semibold border-0" style={{ backgroundColor: 'var(--alert-success-bg)', color: 'var(--alert-success-text)' }}>
                                            <i className="bi bi-check-circle-fill me-2 fs-5"></i>
                                            Félicitations : Votre budget est bien maîtrisé.
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Tableau récapitulatif des budgets */}
            <div className="glass-card">
                {loading ? (
                    <div className="text-center p-5"><div className="spinner-border text-primary"></div></div>
                ) : budgets.length === 0 ? (
                    <p className="text-muted">Aucun budget défini.</p>
                ) : (
                    <>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Catégorie</th>
                                        <th>Plafond</th>
                                        <th>Mois / Année</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {budgets.map(budget => (
                                        <tr key={budget.id}>
                                            <td className="fw-semibold">{budget.categoryName}</td>
                                            <td className="text-primary fw-bold">{budget.amountLimit.toFixed(2)} DH</td>
                                            <td>{MONTHS_FR[budget.month]} {budget.year}</td>
                                            <td className="text-end">
                                                <OutlineButton 
                                                    className="me-2" 
                                                    onClick={() => openEditModal(budget)} 
                                                    icon="pencil"
                                                >
                                                    Modifier
                                                </OutlineButton>
                                                <OutlineButton 
                                                    color="danger" 
                                                    onClick={() => { setIdToDelete(budget.id); setShowConfirm(true); }} 
                                                    icon="trash"
                                                >
                                                    Supprimer
                                                </OutlineButton>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <Pagination 
                            currentPage={currentPage} 
                            totalPages={totalPages} 
                            onPageChange={setCurrentPage} 
                        />
                    </>
                )}
            </div>

            {/* Modal de formulaire Créer / Modifier */}
            {showModal && (
                <>
                    <div className="modal show d-block" tabIndex="-1">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content shadow-lg">
                                <div className="modal-header border-0 pb-0">
                                    <h5 className="modal-title fw-bold text-primary">
                                        {editingId ? 'Modifier le budget' : 'Nouveau budget'}
                                    </h5>
                                    <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                </div>
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Catégorie</label>
                                            <select
                                                className="form-select"
                                                value={categoryId}
                                                onChange={(e) => setCategoryId(e.target.value)}
                                                required
                                            >
                                                {categories.map(c => (
                                                    <option key={c.id} value={c.id}>{c.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Plafond (DH)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0.01"
                                                className="form-control"
                                                value={amountLimit}
                                                onChange={(e) => setAmountLimit(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="row">
                                            <div className="col-6 mb-3">
                                                <label className="form-label fw-semibold">Mois</label>
                                                <select
                                                    className="form-select"
                                                    value={month}
                                                    onChange={(e) => setMonth(e.target.value)}
                                                    required
                                                >
                                                    {MONTHS_FR.slice(1).map((m, i) => (
                                                        <option key={i + 1} value={i + 1}>{m}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <label className="form-label fw-semibold">Année</label>
                                                <input
                                                    type="number"
                                                    min="2000"
                                                    className="form-control"
                                                    value={year}
                                                    onChange={(e) => setYear(e.target.value)}
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="modal-footer border-0 pt-0">
                                        <button type="button" className="btn btn-secondary rounded-pill" onClick={() => setShowModal(false)}>
                                            Annuler
                                        </button>
                                        <PrimaryButton type="submit">
                                            {editingId ? 'Enregistrer les modifications' : 'Créer'}
                                        </PrimaryButton>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop show"></div>
                </>
            )}

            <ConfirmModal 
                show={showConfirm}
                title="Supprimer le budget"
                message="Voulez-vous vraiment supprimer ce budget ? Votre suivi pour ce mois sera désactivé."
                onConfirm={handleDelete}
                onCancel={() => setShowConfirm(false)}
            />
        </div>
    );
};

export default Budgets;
