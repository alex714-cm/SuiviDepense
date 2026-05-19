import React, { useState, useEffect } from 'react';
import { PrimaryButton, OutlineButton } from '../Buttons/Buttons';

const SalaryModal = ({ show, currentSalary, onSave, onCancel }) => {
    const [newSalary, setNewSalary] = useState(currentSalary || '');

    useEffect(() => {
        setNewSalary(currentSalary || '');
    }, [currentSalary, show]);

    if (!show) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(newSalary);
    };

    return (
        <>
            <div className="modal-backdrop-custom fade-in">
                <div className="glass-modal p-4 shadow-lg fade-in-scale">
                    <div className="text-center">
                        <div className="mb-3">
                            <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '64px', height: '64px' }}>
                                <i className="bi bi-wallet2 text-primary" style={{ fontSize: '2rem' }}></i>
                            </div>
                        </div>
                        <h4 className="fw-bold mb-2">Mettre à jour votre salaire</h4>
                        <p className="text-muted mb-4 small">Entrez votre nouveau salaire fixe mensuel pour ajuster vos prévisions.</p>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <div className="input-group input-group-lg">
                                    <input
                                        type="number"
                                        className="form-control border-0 bg-light rounded-start-pill ps-4"
                                        placeholder="0.00"
                                        value={newSalary}
                                        onChange={(e) => setNewSalary(e.target.value)}
                                        required
                                        autoFocus
                                    />
                                    <span className="input-group-text border-0 bg-light rounded-end-pill pe-4 fw-bold text-muted">DH</span>
                                </div>
                            </div>
                            
                            <div className="d-flex gap-3 justify-content-center">
                                <OutlineButton className="rounded-pill px-4" color="secondary" onClick={onCancel}>
                                    Annuler
                                </OutlineButton>
                                <PrimaryButton type="submit" className="rounded-pill px-4">
                                    Enregistrer
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </div>


            <style dangerouslySetInnerHTML={{ __html: `
                .modal-backdrop-custom {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100vw;
                    height: 100vh;
                    background: rgba(0, 0, 0, 0.4);
                    backdrop-filter: blur(8px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 3000;
                }
                .glass-modal {
                    background: var(--card-bg);
                    color: var(--text-main);
                    border: 1px solid var(--glass-border);
                    border-radius: 30px;
                    max-width: 450px;
                    width: 90%;
                    animation: scaleUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                .glass-modal .bg-light {
                    background-color: var(--sidebar-active-bg) !important;
                    color: var(--text-main) !important;
                }
                .glass-modal .text-muted {
                    color: var(--text-muted) !important;
                }

                @keyframes scaleUp {
                    from { transform: scale(0.8); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
            `}} />
        </>
    );
};

export default SalaryModal;
