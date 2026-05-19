import React from 'react';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    const pages = [];
    for (let i = 0; i < totalPages; i++) {
        pages.push(i);
    }

    return (
        <nav className="d-flex justify-content-center mt-4">
            <ul className="pagination pagination-custom shadow-sm rounded-pill p-1 bg-white">
                <li className={`page-item ${currentPage === 0 ? 'disabled' : ''}`}>
                    <button className="page-link border-0 rounded-circle me-1" onClick={() => onPageChange(currentPage - 1)}>
                        <i className="bi bi-chevron-left"></i>
                    </button>
                </li>
                
                {pages.map(page => (
                    <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                        <button className="page-link border-0 rounded-circle mx-1" onClick={() => onPageChange(page)}>
                            {page + 1}
                        </button>
                    </li>
                ))}

                <li className={`page-item ${currentPage === totalPages - 1 ? 'disabled' : ''}`}>
                    <button className="page-link border-0 rounded-circle ms-1" onClick={() => onPageChange(currentPage + 1)}>
                        <i className="bi bi-chevron-right"></i>
                    </button>
                </li>
            </ul>

            <style dangerouslySetInnerHTML={{ __html: `
                .pagination-custom .page-link {
                    width: 35px;
                    height: 35px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #4a3aff;
                    background: transparent;
                    font-weight: 600;
                    transition: all 0.3s ease;
                }
                .pagination-custom .page-item.active .page-link {
                    background: #4a3aff !important;
                    color: white !important;
                    box-shadow: 0 4px 10px rgba(74, 58, 255, 0.3);
                }
                .pagination-custom .page-link:hover:not(.disabled) {
                    background: rgba(74, 58, 255, 0.1);
                    color: #4a3aff;
                }
                .pagination-custom .page-item.disabled .page-link {
                    color: #ccc;
                    cursor: not-allowed;
                }
            `}} />
        </nav>
    );
};

export default Pagination;
