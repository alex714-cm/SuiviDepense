import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

/**
 * Composant AdminReports (Analyses financières globales).
 * Affiche des graphiques de répartition des dépenses par catégorie
 * pour l'ensemble des utilisateurs de la plateforme.
 */
const AdminReports = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);

    /**
     * Charge les statistiques consolidées depuis le endpoint administrateur.
     */
    useEffect(() => {
        const timer = setTimeout(() => setIsMounted(true), 500);
        fetchAdminData();
        return () => clearTimeout(timer);
    }, []);

    const fetchAdminData = async () => {
        try {
            const statsRes = await api.get('/admin/stats');
            setStats(statsRes.data);
            setLoading(false);
        } catch (error) {
            console.error("Erreur admin reports", error);
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary" style={{width: '3rem', height: '3rem'}}></div></div>;

    // Palette de couleurs pour les graphiques Recharts
    const COLORS = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6'];

    /**
     * Transforme l'objet brut des dépenses par catégorie en tableau compatible avec Recharts.
     */
    const expenseData = stats?.expensesByCategory ? Object.keys(stats.expensesByCategory).map(name => ({
        name,
        Dépense: stats.expensesByCategory[name]
    })).sort((a, b) => b.Dépense - a.Dépense) : [];

    return (
        <div className="fade-in pb-5">
            <h2 className="mb-4 fw-bold text-dark">Rapports Financiers</h2>

            {/* Graphique à barres des dépenses globales */}
            <div className="glass-card p-4 mb-5 border-0" style={{ borderRadius: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.03)' }}>
                <h4 className="fw-bolder mb-4 text-dark d-flex align-items-center">
                    <div className="bg-danger bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                        <i className="bi bi-bar-chart-fill text-danger"></i>
                    </div>
                    Dépenses par Catégorie (Globales)
                </h4>
                {expenseData.length > 0 ? (
                    <div style={{ height: '400px', width: '100%', position: 'relative' }}>
                        {isMounted && (
                            <ResponsiveContainer width="100%" height={400} minWidth={0} debounce={50}>
                                <BarChart data={expenseData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f3f4f6" />
                                    <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} axisLine={false} tickLine={false} tick={{fontSize: 13, fontWeight: '600', fill: '#6b7280'}} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontWeight: '500'}} />
                                    <Tooltip 
                                        cursor={{fill: 'rgba(239, 68, 68, 0.04)', radius: 8}} 
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 15px 30px rgba(0,0,0,0.1)' }}
                                    />
                                    <Bar dataKey="Dépense" barSize={40} radius={[8, 8, 0, 0]}>
                                        {expenseData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                ) : (
                    <div className="text-center text-muted p-5">Pas assez de données pour générer un rapport.</div>
                )}
            </div>

            {/* Top 5 des catégories par volume de dépense */}
            <div className="row">
                <div className="col-md-6">
                    <div className="glass-card p-4 border-0" style={{ borderRadius: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.03)' }}>
                        <h5 className="fw-bolder mb-4 text-dark d-flex align-items-center">
                            <i className="bi bi-trophy-fill text-warning me-3 fs-4"></i>
                            Top 5 Catégories les plus coûteuses
                        </h5>
                        <ul className="list-group list-group-flush">
                            {expenseData.slice(0, 5).map((item, index) => (
                                <li key={index} className="list-group-item d-flex justify-content-between align-items-center bg-transparent px-2 py-3 border-bottom" style={{ borderColor: '#f3f4f6' }}>
                                    <span className="fw-semibold text-dark d-flex align-items-center">
                                        <span className={`badge rounded-circle me-3 d-flex align-items-center justify-content-center`} style={{ width: '30px', height: '30px', backgroundColor: index === 0 ? '#F59E0B' : index === 1 ? '#9CA3AF' : index === 2 ? '#B45309' : '#E5E7EB', color: index < 3 ? 'white' : '#4B5563' }}>
                                            {index + 1}
                                        </span>
                                        {item.name}
                                    </span>
                                    <span className="fw-bolder fs-5" style={{ color: COLORS[index % COLORS.length] }}>{item.Dépense.toFixed(2)} DH</span>
                                </li>
                            ))}
                            {expenseData.length === 0 && <li className="list-group-item bg-transparent text-muted px-0 border-0">Aucune donnée</li>}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminReports;
