import React from 'react';
import './Buttons.css';

/**
 * Bouton Principal Bleu (Submit / Ajouter)
 */
export const PrimaryButton = ({ children, onClick, type = "button", className = "", icon = null }) => (
    <button 
        type={type} 
        onClick={onClick} 
        className={`btn btn-custom-base btn-primary-custom ${className}`}
    >
        {icon && <i className={`bi bi-${icon}`}></i>}
        {children}
    </button>
);

/**
 * Bouton Retour (Cercle blanc avec hover rouge)
 */
export const BackButton = ({ onClick, className = "" }) => (
    <button 
        type="button" 
        onClick={onClick} 
        className={`btn btn-custom-base btn-back-custom rounded-circle shadow-sm ${className}`}
        title="Retour"
    >
        <i className="bi bi-arrow-left"></i>
    </button>
);

/**
 * Bouton Danger (Supprimer / Annuler critique)
 */
export const DangerButton = ({ children, onClick, type = "button", className = "", icon = null }) => (
    <button 
        type={type} 
        onClick={onClick} 
        className={`btn btn-custom-base btn-danger-custom shadow-sm ${className}`}
    >
        {icon && <i className={`bi bi-${icon}`}></i>}
        {children}
    </button>
);

/**
 * Bouton Outline (Modification / Actions secondaires)
 */
export const OutlineButton = ({ children, onClick, className = "", icon = null, color = "primary" }) => (
    <button 
        type="button" 
        onClick={onClick} 
        className={`btn btn-sm btn-custom-base btn-outline-${color} ${className}`}
    >
        {icon && <i className={`bi bi-${icon}`}></i>}
        {children}
    </button>
);
