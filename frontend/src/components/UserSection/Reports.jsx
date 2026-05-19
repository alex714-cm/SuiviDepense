import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';

const Reports = () => {
    const { user } = useContext(AuthContext);
    const [trendsData, setTrendsData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTrends();
    }, []);

    const fetchTrends = async () => {
        try {
            const res = await api.get('/reports/trends?months=6');
            setTrendsData(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Erreur récupération tendances", error);
            setLoading(false);
        }
    };

    const handleExport = async (type) => {
        try {
            // Using blob to handle file download
            const response = await api.get(`/export/${type}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', type === 'pdf' ? 'bilan_financier.pdf' : 'transactions.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error(`Erreur d'export ${type}`, error);
            alert(`Erreur lors de la génération du fichier ${type.toUpperCase()}`);
        }
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div></div>;

    const { trends, currentMonthExpense, previousMonthExpense, expenseVariationPercent } = trendsData || {};

    const variationIcon = expenseVariationPercent > 0 ? "bi-arrow-up-right" : "bi-arrow-down-right";

    const totalIncome6Months = trends?.reduce((acc, curr) => acc + curr.income, 0) || 0;
    const totalExpense6Months = trends?.reduce((acc, curr) => acc + curr.expense, 0) || 0;

    return (
        <div className="container-fluid px-4 mt-4 fade-in pb-5">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <h2 className="fw-bold text-dark m-0">Rapports</h2>
                <div className="d-flex flex-wrap gap-2">
                    <button onClick={() => handleExport('csv')} className="btn btn-outline-secondary fw-bold rounded-pill px-3 py-2 d-flex align-items-center flex-grow-1 flex-sm-grow-0 justify-content-center">
                        <i className="bi bi-file-earmark-spreadsheet-fill me-2 text-success"></i> Excel / CSV
                    </button>
                    <button onClick={() => handleExport('pdf')} className="btn btn-primary fw-bold rounded-pill px-3 py-2 d-flex align-items-center flex-grow-1 flex-sm-grow-0 justify-content-center" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)', border: 'none' }}>
                        <i className="bi bi-file-earmark-pdf-fill me-2"></i> Bilan PDF
                    </button>
                </div>
            </div>

            <div className="row g-4 mb-5">
                <div className="col-12 col-md-6 col-xl-4">
                    <div className="glass-card p-4 h-100 border-0 text-white" style={{ background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)', borderRadius: '24px', boxShadow: '0 15px 35px rgba(239, 68, 68, 0.3)' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="fw-bolder mb-0 text-white-50" style={{ letterSpacing: '1px' }}>DÉPENSES DU MOIS</h6>
                            <div className="bg-white bg-opacity-25 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                                <i className="bi bi-wallet2 fs-4 text-white"></i>
                            </div>
                        </div>
                        <h2 className="fw-bolder m-0 mb-3">{currentMonthExpense} <span className="fs-6 fw-normal text-white-50">DH</span></h2>
                        <div className={`fw-bold d-inline-flex align-items-center px-3 py-1 rounded-pill ${expenseVariationPercent > 0 ? 'bg-white text-danger' : 'bg-white bg-opacity-25 text-white'}`} style={{ fontSize: '0.9rem' }}>
                            <i className={`bi ${variationIcon} me-2`}></i>
                            {expenseVariationPercent}% vs le mois dernier
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-6 col-xl-4">
                    <div className="glass-card p-4 h-100 border-0" style={{ background: 'var(--card-bg)', borderRadius: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.03)' }}>

                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="fw-bolder mb-0 text-muted" style={{ letterSpacing: '1px' }}>REVENUS (6 MOIS)</h6>
                            <div className="bg-success bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                                <i className="bi bi-graph-up-arrow fs-4 text-success"></i>
                            </div>
                        </div>
                        <h2 className="fw-bolder m-0 text-dark">+{totalIncome6Months} <span className="fs-6 fw-normal text-muted">DH</span></h2>
                    </div>
                </div>

                <div className="col-12 col-md-12 col-xl-4">
                    <div className="glass-card p-4 h-100 border-0" style={{ background: 'var(--card-bg)', borderRadius: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.03)' }}>

                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="fw-bolder mb-0 text-muted" style={{ letterSpacing: '1px' }}>DÉPENSES (6 MOIS)</h6>
                            <div className="bg-danger bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                                <i className="bi bi-graph-down-arrow fs-4 text-danger"></i>
                            </div>
                        </div>
                        <h2 className="fw-bolder m-0 text-dark">-{totalExpense6Months} <span className="fs-6 fw-normal text-muted">DH</span></h2>
                    </div>
                </div>
            </div>

            <div className="glass-card p-4 border-0" style={{ background: 'var(--card-bg)', borderRadius: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.03)' }}>

                <h5 className="fw-bolder mb-4 text-dark d-flex align-items-center">
                    <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                        <i className="bi bi-graph-up text-primary"></i>
                    </div>
                    Évolution des Revenus & Dépenses (6 Derniers Mois)
                </h5>
                <div style={{ width: '100%', minWidth: 0, position: 'relative' }}>
                    {trends && trends.length > 0 ? (
                        <ResponsiveContainer width="100%" height={400} minWidth={0} debounce={50}>
                            <AreaChart data={trends} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: '0.9rem' }} />
                            <Tooltip
                                contentStyle={{ borderRadius: '16px', border: '1px solid var(--glass-border)', background: 'var(--card-bg)', color: 'var(--text-main)', boxShadow: '0 15px 30px rgba(0,0,0,0.1)' }}
                                itemStyle={{ fontWeight: 'bold' }}
                            />

                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Area type="monotone" name="Revenus" dataKey="income" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                            <Area type="monotone" name="Dépenses" dataKey="expense" stroke="#EF4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
                        </AreaChart>
                    </ResponsiveContainer>
                    ) : (
                        <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                            Pas assez de données pour afficher le graphique.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Reports;
