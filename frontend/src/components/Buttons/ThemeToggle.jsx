import React, { useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';


const ThemeToggle = () => {
    const { isDarkMode, toggleDarkMode } = useContext(ThemeContext);

    return (
        <button 
            onClick={toggleDarkMode}
            className="btn btn-link nav-link px-3 d-flex align-items-center justify-content-center text-decoration-none"
            style={{ 
                borderRadius: '50%', 
                width: '40px', 
                height: '40px',
                background: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                transition: 'all 0.3s ease'
            }}
            title={isDarkMode ? 'Passer au mode clair' : 'Passer au mode sombre'}
        >
            {isDarkMode ? (
                <i className="bi bi-sun-fill text-warning fs-5"></i>
            ) : (
                <i className="bi bi-moon-stars-fill text-primary fs-5"></i>
            )}
        </button>
    );
};

export default ThemeToggle;
