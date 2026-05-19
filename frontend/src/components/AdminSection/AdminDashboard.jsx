import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

/**
 * Composant AdminDashboard (Tableau de bord de l'administrateur).
 * Affiche des statistiques globales sur l'ensemble de l'application :
 * - Indicateurs de performance (Revenus, Dépenses, Solde, Nombre d'utilisateurs).
 * - Graphique de répartition des dépenses par catégorie.
 * - Graphique de répartition des utilisateurs par genre.
 */
const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);

    /**
     * Charge les statistiques globales depuis l'API d'administration au montage du composant.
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
            console.error("Erreur admin dashboard", error);
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary" style={{width: '3rem', height: '3rem'}}></div></div>;

    // Palette de couleurs pour les graphiques
    const COLORS = ['#6366F1', '#EC4899', '#14B8A6', '#F59E0B', '#8B5CF6', '#EF4444', '#10B981'];
    
    // Transformation des données pour le graphique en camembert (PieChart)
    const expenseData = stats?.expensesByCategory ? Object.keys(stats.expensesByCategory).map(name => ({
        name,
        value: stats.expensesByCategory[name]
    })) : [];

    // Transformation des données pour le graphique à barres (BarChart)
    const genderData = [
        { name: 'Hommes', value: stats?.males || 0 },
        { name: 'Femmes', value: stats?.females || 0 }
    ];

    return (
        <div className="fade-in pb-5">
            <h2 className="mb-4 fw-bold text-dark">Tableau de Bord Global</h2>

            {/* Indicateurs Clés (KPIs) */}
            <div className="row g-4 mb-5">
                <div className="col-md-3">
                    <div className="glass-card h-100 p-4 border-0" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(255, 255, 255, 0.5) 100%)', borderLeft: '4px solid #10B981 !important', boxShadow: '0 10px 30px rgba(16, 185, 129, 0.1)' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="text-muted fw-bold mb-0" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>REVENUS TOTAUX</h6>
                            <i className="bi bi-arrow-up-circle-fill fs-3" style={{ color: '#10B981' }}></i>
                        </div>
                        <h2 className="fw-bolder m-0" style={{ color: '#065F46' }}>+{stats?.totalIncome || 0} <span className="fs-6 fw-normal text-muted">DH</span></h2>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card h-100 p-4 border-0" style={{ background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(255, 255, 255, 0.5) 100%)', borderLeft: '4px solid #EF4444 !important', boxShadow: '0 10px 30px rgba(239, 68, 68, 0.1)' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="text-muted fw-bold mb-0" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>DÉPENSES TOTALES</h6>
                            <i className="bi bi-arrow-down-circle-fill fs-3" style={{ color: '#EF4444' }}></i>
                        </div>
                        <h2 className="fw-bolder m-0" style={{ color: '#991B1B' }}>-{stats?.totalExpenses || 0} <span className="fs-6 fw-normal text-muted">DH</span></h2>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card h-100 p-4 border-0" style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(255, 255, 255, 0.5) 100%)', borderLeft: '4px solid #3B82F6 !important', boxShadow: '0 10px 30px rgba(59, 130, 246, 0.1)' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="text-muted fw-bold mb-0" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>SOLDE GLOBAL</h6>
                            <i className="bi bi-wallet2 fs-3" style={{ color: '#3B82F6' }}></i>
                        </div>
                        <h2 className="fw-bolder m-0" style={{ color: '#1E40AF' }}>{stats?.balance || 0} <span className="fs-6 fw-normal text-muted">DH</span></h2>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card h-100 p-4 border-0" style={{ background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(255, 255, 255, 0.5) 100%)', borderLeft: '4px solid #F59E0B !important', boxShadow: '0 10px 30px rgba(245, 158, 11, 0.1)' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="text-muted fw-bold mb-0" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>UTILISATEURS</h6>
                            <i className="bi bi-people-fill fs-3" style={{ color: '#F59E0B' }}></i>
                        </div>
                        <h2 className="fw-bolder m-0" style={{ color: '#92400E' }}>{stats?.totalUsers || 0}</h2>
                    </div>
                </div>
            </div>

            {/* Graphiques d'Analyse */}
            <div className="row g-4 mb-5">
                <div className="col-lg-7">
                    <div className="glass-card p-4 h-100 border-0" style={{ borderRadius: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.03)' }}>
                        <h5 className="fw-bolder mb-4 text-dark d-flex align-items-center">
                            <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                                <i className="bi bi-pie-chart-fill text-primary"></i>
                            </div>
                            Répartition des Dépenses
                        </h5>
                        <div style={{ height: 350, width: '100%', minWidth: 0, minHeight: 0, position: 'relative' }}>
                            {isMounted && (
                                <ResponsiveContainer width="100%" height={350} minWidth={0} debounce={50}>
                                    <PieChart>
                                        <Pie 
                                            data={expenseData} 
                                            cx="50%" cy="50%" 
                                            innerRadius={80} 
                                            outerRadius={120} 
                                            paddingAngle={6}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {expenseData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} style={{ filter: 'drop-shadow(0px 6px 8px rgba(0,0,0,0.15))' }} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 15px 30px rgba(0,0,0,0.1)', padding: '12px 20px' }}
                                            itemStyle={{ fontWeight: 'bold' }}
                                        />
                                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>
                </div>
                <div className="col-lg-5">
                    <div className="glass-card p-4 h-100 border-0" style={{ borderRadius: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.03)' }}>
                        <h5 className="fw-bolder mb-4 text-dark d-flex align-items-center">
                            <div className="bg-info bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                                <i className="bi bi-gender-ambiguous text-info"></i>
                            </div>
                            Utilisateurs par Genre
                        </h5>
                        <div style={{ height: 350, width: '100%', minWidth: 0, minHeight: 0, position: 'relative' }}>
                            {isMounted && (
                                <ResponsiveContainer width="100%" height={350} minWidth={0} debounce={50}>
                                    <BarChart data={genderData} margin={{ top: 20, right: 30, left: 15, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f3f4f6" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontWeight: '600', fill: '#9ca3af', fontSize: '0.9rem' }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: '0.9rem' }} />
                                        <Tooltip 
                                            cursor={{ fill: 'rgba(0,0,0,0.03)', radius: 8 }}
                                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 15px 30px rgba(0,0,0,0.1)' }}
                                        />
                                        <Bar dataKey="value" barSize={45} radius={[8, 8, 0, 0]}>
                                            {genderData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={index === 0 ? '#3B82F6' : '#EC4899'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
