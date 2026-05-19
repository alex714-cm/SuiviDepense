import React from 'react';
import { DangerButton } from '../Buttons/Buttons';

const ConfirmModal = ({ show, title, message, onConfirm, onCancel }) => {
    if (!show) return null;

    return (
        <>
            <div className="modal-backdrop-custom fade-in">
                <div className="glass-modal p-4 shadow-lg fade-in-scale">
                    <div className="text-center">
                        <div className="mb-3">
                            <i className="bi bi-exclamation-triangle text-danger" style={{ fontSize: '3rem' }}></i>
                        </div>
                        <h4 className="fw-bold mb-2">{title}</h4>
                        <p className="text-muted mb-4">{message}</p>
                        <div className="d-flex gap-2 justify-content-center">
                            <button className="btn btn-light rounded-pill px-4 border" onClick={onCancel}>
                                Annuler
                            </button>
                            <DangerButton onClick={onConfirm}>
                                Supprimer définitivement
                            </DangerButton>
                        </div>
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
                    background: rgba(0, 0, 0, 0.2);
                    backdrop-filter: blur(8px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 2000;
                }
                .glass-modal {
                    background: rgba(255, 255, 255, 0.9);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    border-radius: 24px;
                    max-width: 400px;
                    width: 90%;
                    animation: scaleUp 0.3s ease-out;
                }
                @keyframes scaleUp {
                    from { transform: scale(0.9); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
            `}} />
        </>
    );
};

export default ConfirmModal;
