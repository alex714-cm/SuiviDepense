import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import ConfirmModal from '../Modal/ConfirmModal';
import Pagination from '../pagination/Pagination';

/**
 * Composant AdminUsers (Gestion des utilisateurs par l'administrateur).
 * Permet de lister les utilisateurs, de rechercher par nom, de voir leurs détails
 * (transactions, catégories) et de supprimer des comptes.
 */
const AdminUsers = () => {
    // États pour la liste et le chargement
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // États pour la pagination
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const pageSize = 8;

    // États pour les détails d'un utilisateur sélectionné
    const [selectedUser, setSelectedUser] = useState(null);
    const [userData, setUserData] = useState({ transactions: [], categories: [] });

    // États pour la modal de confirmation de suppression
    const [showConfirm, setShowConfirm] = useState(false);
    const [idToDelete, setIdToDelete] = useState(null);

    /**
     * Charge la liste des utilisateurs à chaque changement de page ou de terme de recherche.
     */
    useEffect(() => {
        fetchUsers();
    }, [currentPage, searchTerm]);

    /**
     * Formate une date (objet ou tableau LocalDateTime) en chaîne lisible.
     */
    const formatDate = (dateString) => {
        if (!dateString) return 'Date inconnue';
        const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        if (Array.isArray(dateString)) {
            const [year, month, day, hour, minute] = dateString;
            return new Date(year, month - 1, day, hour, minute).toLocaleDateString('fr-FR', options);
        }
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    };

    /**
     * Détermine si un utilisateur est considéré "en ligne" (dernière activité < 5 min).
     */
    const isOnline = (lastActiveAt) => {
        if (!lastActiveAt) return false;
        let lastActive;
        if (Array.isArray(lastActiveAt)) {
            const [year, month, day, hour, minute, second] = lastActiveAt;
            lastActive = new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
        } else {
            lastActive = new Date(lastActiveAt);
        }
        const now = new Date();
        const diffInMinutes = (now - lastActive) / 1000 / 60;
        return diffInMinutes <= 5;
    };

    /**
     * Appelle l'API d'administration pour récupérer les utilisateurs paginés.
     */
    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/admin/users?page=${currentPage}&size=${pageSize}&search=${searchTerm}`);
            setUsers(res.data.content || []);
            setTotalPages(res.data.totalPages || 0);
            setLoading(false);
        } catch (error) {
            console.error("Erreur récupération utilisateurs", error);
            setLoading(false);
        }
    };

    /**
     * Récupère les détails spécifiques (transactions, catégories) d'un utilisateur.
     */
    const fetchUserDetails = async (user) => {
        try {
            const [transRes, catRes] = await Promise.all([
                api.get(`/admin/users/${user.id}/transactions`),
                api.get(`/admin/users/${user.id}/categories`)
            ]);
            setSelectedUser(user);
            setUserData({ transactions: transRes.data, categories: catRes.data });
        } catch (error) {
            console.error("Erreur détails utilisateur", error);
        }
    };

    /**
     * Ouvre la modal de confirmation pour la suppression d'un utilisateur.
     */
    const confirmDelete = (id) => {
        setIdToDelete(id);
        setShowConfirm(true);
    };

    /**
     * Supprime définitivement un utilisateur via l'API d'administration.
     */
    const handleDeleteUser = async () => {
        try {
            await api.delete(`/admin/users/${idToDelete}`);
            if (selectedUser?.id === idToDelete) setSelectedUser(null);
            setShowConfirm(false);
            fetchUsers();
        } catch (error) {
            console.error("Erreur suppression utilisateur", error);
        }
    };

    return (
        <div className="fade-in pb-5">
            <h2 className="mb-4 fw-bold text-dark">Gestion des Utilisateurs</h2>

            <div className="row g-4 mb-4">
                {/* Liste des Utilisateurs */}
                <div className="col-lg-7">
                    <div className="glass-card h-100">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h4 className="fw-bold m-0">Liste des utilisateurs</h4>
                            <input 
                                type="text" 
                                className="form-control form-control-sm w-auto" 
                                placeholder="Rechercher..." 
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(0);
                                }}
                            />
                        </div>
                        
                        {loading ? (
                            <div className="text-center p-4"><div className="spinner-border text-danger"></div></div>
                        ) : (
                            <>
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle">
                                        <thead>
                                            <tr>
                                                <th>Utilisateur</th>
                                                <th>Inscription</th>
                                                <th>Statut</th>
                                                <th>Genre</th>
                                                <th className="text-end">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map(u => (
                                                <tr 
                                                    key={u.id} 
                                                    onClick={() => fetchUserDetails(u)}
                                                    style={{ cursor: 'pointer' }}
                                                    className={selectedUser?.id === u.id ? 'table-danger' : ''}
                                                >
                                                    <td>
                                                        <div className="fw-bold">{u.username}</div>
                                                        <div className="text-muted small">{u.email}</div>
                                                    </td>
                                                    <td>
                                                        <div className="small">{formatDate(u.registrationDate)}</div>
                                                    </td>
                                                    <td>
                                                        {isOnline(u.lastActiveAt) ? (
                                                            <span className="badge bg-success rounded-pill">En ligne</span>
                                                        ) : (
                                                            <span className="badge bg-secondary rounded-pill">Hors ligne</span>
                                                        )}
                                                    </td>
                                                    <td>{u.gender === 'MALE' ? '♂️ Homme' : '♀️ Femme'}</td>
                                                    <td className="text-end">
                                                        {u.role !== 'ROLE_ADMIN' && (
                                                            <button 
                                                                className="btn btn-sm btn-danger rounded-circle shadow-sm" 
                                                                onClick={(e) => { e.stopPropagation(); confirmDelete(u.id); }}
                                                                title="Supprimer l'utilisateur"
                                                            >
                                                                <i className="bi bi-trash"></i>
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                            {users.length === 0 && (
                                                <tr><td colSpan="5" className="text-center text-muted">Aucun utilisateur trouvé</td></tr>
                                            )}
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
                </div>

                {/* Volet de Détails de l'Utilisateur sélectionné */}
                <div className="col-lg-5">
                    <div className="glass-card h-100">
                        {selectedUser ? (
                            <div className="fade-in">
                                <div className="d-flex align-items-center mb-4">
                                    <div className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '50px', height: '50px' }}>
                                        <h4 className="m-0">{selectedUser.username.charAt(0).toUpperCase()}</h4>
                                    </div>
                                    <div>
                                        <h4 className="fw-bold m-0 text-danger">{selectedUser.username}</h4>
                                        <p className="text-muted m-0 small">{selectedUser.email}</p>
                                    </div>
                                </div>

                                <h6 className="fw-bold border-bottom pb-2 mb-3">Dernières Transactions</h6>
                                <div className="list-group list-group-flush mb-4" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                    {userData.transactions.length > 0 ? userData.transactions.map(t => (
                                        <div key={t.id} className="list-group-item px-0">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <div className="fw-bold small">{t.description || t.categoryName}</div>
                                                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>{t.date}</div>
                                                </div>
                                                <div className={`fw-bold ${t.categoryType === 'INCOME' ? 'text-success' : 'text-danger'}`}>
                                                    {t.categoryType === 'INCOME' ? '+' : '-'}{t.amount} DH
                                                </div>
                                            </div>
                                        </div>
                                    )) : <div className="text-center py-4 text-muted">Aucune transaction trouvée</div>}
                                </div>

                                <h6 className="fw-bold border-bottom pb-2 mb-3">Catégories Utilisées</h6>
                                <div className="d-flex flex-wrap gap-2">
                                    {userData.categories.length > 0 ? userData.categories.map(c => (
                                        <span key={c.id} className="badge rounded-pill bg-light text-dark border px-3 py-2">
                                            {c.name} <span className="small text-muted">({c.type})</span>
                                        </span>
                                    )) : <span className="text-muted small">Aucune catégorie</span>}
                                </div>
                            </div>
                        ) : (
                            <div className="h-100 d-flex flex-column align-items-center justify-content-center text-muted py-5">
                                <i className="bi bi-person-bounding-box mb-3" style={{ fontSize: '3rem' }}></i>
                                <p className="text-center">Sélectionnez un utilisateur dans la liste<br/>pour voir ses détails.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmModal 
                show={showConfirm}
                title="Supprimer l'utilisateur"
                message="ATTENTION : Voulez-vous vraiment supprimer cet utilisateur et toutes ses données (transactions, catégories, budgets) définitivement ?"
                onConfirm={handleDeleteUser}
                onCancel={() => setShowConfirm(false)}
            />
        </div>
    );
};

export default AdminUsers;
