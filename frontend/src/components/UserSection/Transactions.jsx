import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import ConfirmModal from '../Modal/ConfirmModal';
import { PrimaryButton, BackButton, OutlineButton } from '../Buttons/Buttons';
import Pagination from '../pagination/Pagination';

/**
 * Composant Transactions (Gestion des opérations financières).
 * Permet à l'utilisateur de :
 * - Lister ses transactions avec pagination.
 * - Filtrer par mois et année.
 * - Créer, modifier ou supprimer des revenus et dépenses.
 */
const Transactions = () => {
    const navigate = useNavigate();
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // États pour la pagination
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const pageSize = 8;

    // États pour la modal de création/édition
    const [editingId, setEditingId] = useState(null);
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [description, setDescription] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [showModal, setShowModal] = useState(false);

    // États pour la modal de confirmation
    const [showConfirm, setShowConfirm] = useState(false);
    const [idToDelete, setIdToDelete] = useState(null);

    // Filtres temporels & Recherche
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [searchQuery, setSearchQuery] = useState('');

    /**
     * Charge les catégories disponibles pour le formulaire.
     */
    useEffect(() => {
        fetchCategories();
    }, []);

    /**
     * Recharge les transactions à chaque changement de page, de filtre ou de recherche.
     */
    useEffect(() => {
        fetchTransactions();
    }, [currentPage, selectedMonth, selectedYear, searchQuery]);

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories?size=100'); 
            setCategories(res.data.content || res.data);
        } catch (error) {
            console.error("Erreur catégories", error);
        }
    };

    /**
     * Récupère les transactions paginées et filtrées depuis l'API.
     */
    const fetchTransactions = async () => {
        setLoading(true);
        try {
            let url = `/transactions?page=${currentPage}&size=${pageSize}`;
            
            // Si une recherche est active, on privilégie la recherche (souvent mutuellement exclusive avec mois/année sur le backend simple)
            if (searchQuery) {
                url += `&query=${encodeURIComponent(searchQuery)}`;
            } else if (selectedMonth && selectedYear) {
                url += `&month=${selectedMonth}&year=${selectedYear}`;
            }

            const res = await api.get(url);
            setTransactions(res.data.content);
            setTotalPages(res.data.totalPages);
            setLoading(false);
        } catch (error) {
            console.error("Erreur transactions", error);
            setLoading(false);
        }
    };

    /**
     * Prépare et ouvre la modal pour une nouvelle transaction.
     */
    const openCreateModal = () => {
        setEditingId(null);
        setAmount('');
        setDate(new Date().toISOString().split('T')[0]);
        setDescription('');
        setCategoryId(categories.length > 0 ? categories[0].id : '');
        setShowModal(true);
    };

    /**
     * Remplit et ouvre la modal pour modifier une transaction existante.
     */
    const openEditModal = (t) => {
        setEditingId(t.id);
        setAmount(t.amount);
        setDate(t.date);
        setDescription(t.description || '');
        setCategoryId(t.categoryId);
        setShowModal(true);
    };

    /**
     * Gère l'envoi du formulaire (POST pour création, PUT pour modification).
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                amount: parseFloat(amount),
                date,
                description,
                categoryId: parseInt(categoryId)
            };
            if (editingId) {
                await api.put(`/transactions/${editingId}`, payload);
            } else {
                await api.post('/transactions', payload);
            }
            setShowModal(false);
            fetchTransactions();
        } catch (error) {
            console.error("Erreur lors de la sauvegarde", error);
        }
    };

    /**
     * Déclenche la suppression d'une transaction via l'API.
     */
    const handleDelete = async () => {
        try {
            await api.delete(`/transactions/${idToDelete}`);
            setShowConfirm(false);
            fetchTransactions();
        } catch (error) {
            console.error("Erreur lors de la suppression", error);
        }
    };

    return (
        <div className="fade-in container py-5">
            {/* En-tête avec navigation, recherche et filtres */}
            <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center mb-4 gap-3">
                <div className="d-flex align-items-center gap-3">
                    <BackButton onClick={() => navigate('/dashboard')} />
                    <h2 className="fw-bold text-dark mb-0">Transactions</h2>
                </div>
                
                <div className="d-flex flex-column flex-md-row align-items-md-center gap-3 flex-grow-1 justify-content-end">
                    {/* Barre de Recherche Bootstrap & Hover */}
                    <div className="search-input-group-modern input-group shadow-sm">
                        <input 
                            type="text" 
                            className="form-control" 
                            placeholder="Rechercher une dépense..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button className="btn btn-search" type="button">
                            <i className="bi bi-search"></i>
                            <span>Rechercher</span>
                        </button>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <select 
                            className="form-select form-select-sm shadow-sm" 
                            value={selectedMonth} 
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            style={{ width: 'auto', borderRadius: '50px', padding: '8px 15px' }}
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
                            style={{ width: 'auto', borderRadius: '50px', padding: '8px 15px' }}
                        >
                            <option value="">Toutes les années</option>
                            {[2024, 2025, 2026, 2027].map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>

                        {categories.length > 0 && (
                            <PrimaryButton onClick={openCreateModal} icon="plus-lg" className="ms-2">
                                Nouveau
                            </PrimaryButton>
                        )}
                    </div>
                </div>
            </div>

            {categories.length === 0 && !loading && (
                <div className="alert alert-warning">
                    Veuillez d'abord créer une catégorie avant d'ajouter une transaction.
                </div>
            )}

            {/* Tableau des données */}
            <div className="glass-card">
                {loading ? (
                    <div className="text-center p-5"><div className="spinner-border text-primary"></div></div>
                ) : transactions.length === 0 ? (
                    <p className="text-muted">Aucune transaction trouvée.</p>
                ) : (
                    <>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Date</th>
                                        <th>Description</th>
                                        <th>Catégorie</th>
                                        <th>Montant</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map(t => (
                                        <tr key={t.id}>
                                            <td>{t.date}</td>
                                            <td>{t.description || '-'}</td>
                                            <td>{t.categoryName}</td>
                                            <td className={`fw-bold text-${t.categoryType === 'EXPENSE' ? 'danger' : 'success'}`}>
                                                {t.categoryType === 'EXPENSE' ? '-' : '+'}{t.amount.toFixed(2)} DH
                                            </td>
                                            <td className="text-end">
                                                <OutlineButton 
                                                    className="me-2" 
                                                    onClick={() => openEditModal(t)} 
                                                    icon="pencil"
                                                >
                                                    Modifier
                                                </OutlineButton>
                                                <OutlineButton 
                                                    color="danger" 
                                                    onClick={() => { setIdToDelete(t.id); setShowConfirm(true); }} 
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

            {/* Modal de formulaire dynamique */}
            {showModal && (
                <>
                    <div className="modal show d-block" tabIndex="-1">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content shadow-lg">
                                <div className="modal-header border-0 pb-0">
                                    <h5 className="modal-title fw-bold text-primary">
                                        {editingId ? 'Modifier la transaction' : 'Nouvelle transaction'}
                                    </h5>
                                    <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                </div>
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Montant (DH)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0.01"
                                                className="form-control"
                                                value={amount}
                                                onChange={(e) => setAmount(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Date</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={date}
                                                onChange={(e) => setDate(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Catégorie</label>
                                            <select
                                                className="form-select"
                                                value={categoryId}
                                                onChange={(e) => setCategoryId(e.target.value)}
                                                required
                                            >
                                                {categories.map(c => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.name} ({c.type === 'EXPENSE' ? 'Dépense' : 'Revenu'})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Description</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                                placeholder="Optionnel"
                                            />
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
                title="Supprimer la transaction"
                message="Voulez-vous vraiment supprimer cette transaction ?"
                onConfirm={handleDelete}
                onCancel={() => setShowConfirm(false)}
            />
        </div>
    );
};

export default Transactions;
