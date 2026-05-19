import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import ConfirmModal from '../Modal/ConfirmModal';
import { PrimaryButton, BackButton, OutlineButton } from '../Buttons/Buttons';
import Pagination from '../pagination/Pagination';

/**
 * Composant Categories (Gestion des étiquettes de transactions).
 * Permet à l'utilisateur de définir ses propres catégories de revenus ou de dépenses.
 */
const Categories = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // États pour la pagination
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const pageSize = 8;

    // États pour la modal de création/édition
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [name, setName] = useState('');
    const [type, setType] = useState('EXPENSE');

    // États pour la modal de confirmation
    const [showConfirm, setShowConfirm] = useState(false);
    const [idToDelete, setIdToDelete] = useState(null);

    /**
     * Charge les catégories de l'utilisateur actuel à chaque changement de page.
     */
    useEffect(() => {
        fetchCategories();
    }, [currentPage]);

    /**
     * Récupère la liste paginée des catégories depuis l'API.
     */
    const fetchCategories = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/categories?page=${currentPage}&size=${pageSize}`);
            setCategories(res.data.content);
            setTotalPages(res.data.totalPages);
            setLoading(false);
        } catch (error) {
            console.error("Erreur catégories", error);
            setLoading(false);
        }
    };

    /**
     * Ouvre la modal pour créer une nouvelle catégorie.
     */
    const openCreateModal = () => {
        setEditingId(null);
        setName('');
        setType('EXPENSE');
        setShowModal(true);
    };

    /**
     * Ouvre la modal pour modifier une catégorie existante.
     */
    const openEditModal = (cat) => {
        setEditingId(cat.id);
        setName(cat.name);
        setType(cat.type);
        setShowModal(true);
    };

    /**
     * Envoie les données de la catégorie (POST ou PUT) à l'API.
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/categories/${editingId}`, { name, type });
            } else {
                await api.post('/categories', { name, type });
            }
            setShowModal(false);
            fetchCategories();
        } catch (error) {
            console.error("Erreur lors de la sauvegarde", error);
        }
    };

    /**
     * Supprime une catégorie via l'API.
     */
    const handleDelete = async () => {
        try {
            await api.delete(`/categories/${idToDelete}`);
            setShowConfirm(false);
            fetchCategories();
        } catch (error) {
            console.error("Erreur lors de la suppression", error);
        }
    };

    return (
        <div className="fade-in container py-5">
            {/* En-tête avec bouton d'ajout */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center gap-3">
                    <BackButton onClick={() => navigate('/dashboard')} />
                    <h2 className="fw-bold text-dark mb-0">Catégories</h2>
                </div>
                <PrimaryButton onClick={openCreateModal} icon="plus-lg">
                    Nouvelle catégorie
                </PrimaryButton>
            </div>

            {/* Tableau récapitulatif */}
            <div className="glass-card">
                {loading ? (
                    <div className="text-center p-5"><div className="spinner-border text-primary"></div></div>
                ) : categories.length === 0 ? (
                    <p className="text-muted">Aucune catégorie trouvée. Commencez par en créer une.</p>
                ) : (
                    <>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Nom</th>
                                        <th>Type</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map(category => (
                                        <tr key={category.id}>
                                            <td className="fw-semibold">{category.name}</td>
                                            <td>
                                                <span className={`badge bg-${category.type === 'EXPENSE' ? 'danger' : 'success'}`}>
                                                    {category.type === 'EXPENSE' ? 'Dépense' : 'Revenu'}
                                                </span>
                                            </td>
                                            <td className="text-end">
                                                <OutlineButton 
                                                    className="me-2" 
                                                    onClick={() => openEditModal(category)} 
                                                    icon="pencil"
                                                >
                                                    Modifier
                                                </OutlineButton>
                                                <OutlineButton 
                                                    color="danger" 
                                                    onClick={() => { setIdToDelete(category.id); setShowConfirm(true); }} 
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
                                        {editingId ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
                                    </h5>
                                    <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                </div>
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Nom</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="ex: Alimentation"
                                                required
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Type</label>
                                            <select
                                                className="form-select"
                                                value={type}
                                                onChange={(e) => setType(e.target.value)}
                                            >
                                                <option value="EXPENSE">Dépense</option>
                                                <option value="INCOME">Revenu</option>
                                            </select>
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
                title="Supprimer la catégorie"
                message="Voulez-vous vraiment supprimer cette catégorie ? Toutes les transactions associées pourraient être impactées."
                onConfirm={handleDelete}
                onCancel={() => setShowConfirm(false)}
            />
        </div>
    );
};

export default Categories;
