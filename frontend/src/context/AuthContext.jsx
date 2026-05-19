import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';


/**
 * Contexte d'authentification globale.
 * Permet de partager l'état de l'utilisateur connecté et les fonctions de connexion/déconnexion
 * à travers toute l'application.
 */
export const AuthContext = createContext();

/**
 * Fournisseur du contexte d'authentification.
 * Gère le chargement initial de l'utilisateur à partir du token stocké et 
 * fournit les méthodes de mise à jour du profil.
 */
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    /**
     * Effet initial : vérifie si un token JWT est présent dans le localStorage.
     * Si oui, tente de récupérer les informations de l'utilisateur depuis l'API.
     */
    useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await api.get('/auth/me');
                    const { username, role, salary, profilePic } = response.data;
                    setUser({ username, role, salary, profilePic });
                    
                    // Mise à jour des infos persistantes (sauf la photo car trop lourde)
                    localStorage.setItem('username', username);
                    localStorage.setItem('role', role);
                    localStorage.setItem('salary', salary);
                } catch (error) {
                    console.error("Erreur session", error);
                    if (error.response?.status === 401) {
                        logout();
                    }
                }
            }
            setLoading(false);
        };
        fetchUser();
    }, []);

    /**
     * Fonction de connexion.
     * Stocke le token et les infos utilisateur dans le stockage local et met à jour l'état.
     */
    const login = (token, username, role, salary, profilePic) => {
        try {
            localStorage.setItem('token', token);
            localStorage.setItem('username', username);
            localStorage.setItem('role', role);
            localStorage.setItem('salary', salary);
            // On ne stocke plus profilePic dans localStorage car cela peut dépasser le quota navigateur
            localStorage.removeItem('profilePic'); 
            
            setUser(prev => ({
                username,
                role,
                salary,
                profilePic: profilePic !== undefined ? profilePic : (prev ? prev.profilePic : '')
            }));
        } catch (e) {
            console.error("Local storage quota exceeded", e);
        }
    };

    /**
     * Met à jour la photo de profil de l'utilisateur.
     * Envoie l'image au serveur et met à jour l'état local en cas de succès.
     * @param {string} newPic - URL ou Base64 de la nouvelle photo.
     */
    const updateProfilePic = async (newPic) => {
        try {
            const response = await api.put('/auth/profile-pic', { profilePic: newPic });
            const updatedPic = response.data.profilePic;
            setUser(prev => prev ? { ...prev, profilePic: updatedPic } : null);
        } catch (error) {
            console.error("Erreur lors de la mise à jour de la photo sur le serveur", error);
            // Fallback : mise à jour uniquement de l'interface utilisateur
            setUser(prev => prev ? { ...prev, profilePic: newPic } : null);
        }
    };

    /**
     * Fonction de déconnexion.
     * Vide le stockage local et réinitialise l'état utilisateur.
     */
    /**
     * Fonction de déconnexion.
     * Appelle l'API pour mettre à jour le statut hors ligne, vide le stockage local et réinitialise l'état utilisateur.
     */
    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            console.error("Erreur lors de l'appel logout API", error);
        } finally {
            localStorage.clear();
            setUser(null);
        }
    };

    /**
     * Vérifie si l'utilisateur actuel possède le rôle administrateur.
     * @returns {boolean}
     */
    const isAdmin = () => {
        return user && user.role === 'ROLE_ADMIN';
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, isAdmin, updateProfilePic }}>
            {children}
        </AuthContext.Provider>
    );
};
