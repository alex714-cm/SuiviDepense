import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import SuccessModal from '../Modal/SuccessModal';
import { PrimaryButton, BackButton, DangerButton } from '../Buttons/Buttons';

const Profile = () => {
    const { user, login, logout, updateProfilePic } = useContext(AuthContext);
    const navigate = useNavigate();

    // Profile state
    const [username, setUsername] = useState(user?.username || '');
    const [email, setEmail] = useState(user?.email || '');
    const [gender, setGender] = useState(user?.gender || 'MALE');
    const [profileMsg, setProfileMsg] = useState({ text: '', type: '' });

    const handleProfilePictureChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                updateProfilePic(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };


    // Password state
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [pwdMsg, setPwdMsg] = useState({ text: '', type: '' });
    const [showSuccess, setShowSuccess] = useState(false);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put('/auth/profile', { username, email, gender });
            setProfileMsg({ text: 'Profil mis à jour avec succès !', type: 'success' });
            const token = localStorage.getItem('token');
            login(token, username, user.role, user.salary, user.profilePic);
        } catch (error) {
            setProfileMsg({ text: 'Erreur lors de la mise à jour.', type: 'danger' });
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setPwdMsg({ text: 'Les nouveaux mots de passe ne correspondent pas.', type: 'danger' });
            return;
        }
        try {
            await api.put('/auth/password', { newPassword });
            setShowSuccess(true);
        } catch (error) {
            setPwdMsg({ text: error.response?.data || 'Erreur lors du changement.', type: 'danger' });
        }
    };

    const handleFinalLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="fade-in container pb-5">
            <div className="d-flex align-items-center gap-3 mb-4">
                <BackButton onClick={() => navigate('/dashboard')} />
                <h2 className="fw-bold text-dark mb-0">Mon Profil & Sécurité</h2>
            </div>

            <div className="text-center mb-5">
                <div className="position-relative d-inline-block">
                    <div className="avatar-circle-profile mx-auto mb-3 shadow-sm overflow-hidden">
                        {user?.profilePic ? (
                            <img src={user.profilePic} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <i className="bi bi-person-fill text-primary" style={{ fontSize: '3.5rem' }}></i>
                        )}
                    </div>
                    <label htmlFor="profile-upload-profile" className="camera-icon-profile shadow-sm" title="Changer la photo">
                        <i className="bi bi-camera-fill"></i>
                    </label>
                    <input 
                        type="file" 
                        id="profile-upload-profile" 
                        className="d-none" 
                        accept="image/*"
                        onChange={handleProfilePictureChange}
                    />
                </div>
                <h4 className="fw-bold mt-2">{username}</h4>
                <p className="text-muted small">Personnalisez votre compte</p>
            </div>


            <div className="row g-4">
                <div className="col-lg-6">
                    <div className="glass-card h-100">
                        <h4 className="fw-bold mb-4 text-primary">Informations Personnelles</h4>
                        {profileMsg.text && <div className={`alert alert-${profileMsg.type} small`}>{profileMsg.text}</div>}
                        <form onSubmit={handleProfileUpdate}>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Nom d'utilisateur</label>
                                <input type="text" className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Email</label>
                                <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
                            </div>
                            <div className="mb-4">
                                <label className="form-label fw-semibold d-block">Genre</label>
                                <div className="form-check form-check-inline">
                                    <input className="form-check-input" type="radio" name="gender" value="MALE" checked={gender === 'MALE'} onChange={(e) => setGender(e.target.value)} />
                                    <label className="form-check-label">Homme</label>
                                </div>
                                <div className="form-check form-check-inline">
                                    <input className="form-check-input" type="radio" name="gender" value="FEMALE" checked={gender === 'FEMALE'} onChange={(e) => setGender(e.target.value)} />
                                    <label className="form-check-label">Femme</label>
                                </div>
                            </div>
                            <PrimaryButton type="submit" className="w-100">
                                Enregistrer les modifications
                            </PrimaryButton>
                        </form>
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="glass-card h-100">
                        <h4 className="fw-bold mb-4 text-danger">Sécurité & Mot de passe</h4>
                        {pwdMsg.text && <div className={`alert alert-${pwdMsg.type} small`}>{pwdMsg.text}</div>}
                        <form onSubmit={handlePasswordChange}>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Nouveau mot de passe</label>
                                <div className="input-group">
                                    <input type={showNewPassword ? "text" : "password"} className="form-control" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                                    <button className="btn btn-outline-secondary" type="button" onClick={() => setShowNewPassword(!showNewPassword)}>
                                        <i className={`bi bi-eye${showNewPassword ? '-slash' : ''}`}></i>
                                    </button>
                                </div>
                            </div>
                            <div className="mb-4">
                                <label className="form-label fw-semibold">Confirmer le nouveau mot de passe</label>
                                <div className="input-group">
                                    <input type={showConfirmPassword ? "text" : "password"} className="form-control" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                                    <button className="btn btn-outline-secondary" type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                        <i className={`bi bi-eye${showConfirmPassword ? '-slash' : ''}`}></i>
                                    </button>
                                </div>
                            </div>
                            <DangerButton type="submit" className="w-100">
                                Changer le mot de passe
                            </DangerButton>
                        </form>
                    </div>
                </div>
            </div>

            <SuccessModal 
                show={showSuccess}
                title="Succès !"
                message="Mot de passe changé avec succès ! Veuillez vous reconnecter."
                onConfirm={handleFinalLogout}
            />
            <style dangerouslySetInnerHTML={{ __html: `
                .avatar-circle-profile {
                    width: 120px;
                    height: 120px;
                    background: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 4px solid white;
                    position: relative;
                }
                .camera-icon-profile {
                    position: absolute;
                    bottom: 5px;
                    right: 5px;
                    background: #4a3aff;
                    color: white;
                    width: 35px;
                    height: 35px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    border: 3px solid white;
                    transition: all 0.2s ease;
                    z-index: 10;
                }
                .camera-icon-profile:hover {
                    transform: scale(1.1);
                    background: #3929e0;
                }
                .camera-icon-profile i {
                    font-size: 1.1rem;
                }
            `}} />
        </div>
    );
};


export default Profile;
