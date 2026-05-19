import React from 'react';

const SuccessModal = ({ show, title, message, onConfirm }) => {
    if (!show) return null;

    return (
        <>
            <div className="modal-backdrop-custom fade-in">
                <div className="glass-modal p-4 shadow-lg fade-in-scale border-success">
                    <div className="text-center">
                        <div className="mb-3">
                            <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '3.5rem' }}></i>
                        </div>
                        <h4 className="fw-bold mb-2">{title}</h4>
                        <p className="text-muted mb-4">{message}</p>
                        <div className="d-grid">
                            <button className="btn btn-success rounded-pill px-4 shadow-sm py-2 fw-bold" onClick={onConfirm} style={{ transition: 'all 0.3s' }}>
                                Se reconnecter
                            </button>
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
                    background: rgba(255, 255, 255, 0.95);
                    border: 1px solid rgba(40, 167, 69, 0.3);
                    border-radius: 24px;
                    max-width: 400px;
                    width: 90%;
                    animation: scaleUp 0.3s ease-out;
                }
                @keyframes scaleUp {
                    from { transform: scale(0.9); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                .btn-success:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(40, 167, 69, 0.3);
                }
            `}} />
        </>
    );
};

export default SuccessModal;
