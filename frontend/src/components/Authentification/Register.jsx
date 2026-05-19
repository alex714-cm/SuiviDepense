import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { PrimaryButton } from '../Buttons/Buttons';

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [gender, setGender] = useState('MALE');
    const [salary, setSalary] = useState('');
    const [profilePic, setProfilePic] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfilePic(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', { username, email, password, gender, salary, profilePic });
            navigate('/login');
        } catch (err) {
            setError('Erreur lors de l\'inscription. Le nom d\'utilisateur ou l\'email existe peut-être déjà.');
        }
    };

    return (
        <div className="row justify-content-center fade-in">
            <div className="col-md-5">
                <div className="glass-card mt-0">
                    <h2 className="text-center mb-4 fw-bold text-primary">Créer un compte</h2>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Nom d'utilisateur</label>
                            <input
                                type="text"
                                className="form-control"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Email</label>
                            <input
                                type="email"
                                className="form-control"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Mot de passe</label>
                            <div className="input-group">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="form-control"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button 
                                    className="btn btn-outline-secondary" 
                                    type="button" 
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <i className={`bi bi-eye${showPassword ? '-slash' : ''}`}></i>
                                </button>
                            </div>
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Salaire mensuel (DH)</label>
                            <input
                                type="number"
                                className="form-control"
                                value={salary}
                                onChange={(e) => setSalary(e.target.value)}
                                placeholder="Ex: 8000"
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Photo de profil (Optionnel)</label>
                            <input
                                type="file"
                                className="form-control"
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="form-label fw-semibold d-block">Genre</label>
                            <div className="form-check form-check-inline">
                                <input 
                                    className="form-check-input" 
                                    type="radio" 
                                    name="gender" 
                                    id="male" 
                                    value="MALE" 
                                    checked={gender === 'MALE'}
                                    onChange={(e) => setGender(e.target.value)}
                                />
                                <label className="form-check-label" htmlFor="male">Homme</label>
                            </div>
                            <div className="form-check form-check-inline">
                                <input 
                                    className="form-check-input" 
                                    type="radio" 
                                    name="gender" 
                                    id="female" 
                                    value="FEMALE" 
                                    checked={gender === 'FEMALE'}
                                    onChange={(e) => setGender(e.target.value)}
                                />
                                <label className="form-check-label" htmlFor="female">Femme</label>
                            </div>
                        </div>
                        <PrimaryButton type="submit" className="w-100 btn-lg mb-3 shadow-sm">
                            S'inscrire
                        </PrimaryButton>
                        <div className="text-center text-muted">
                            Déjà un compte ? <Link to="/login" className="text-primary fw-bold text-decoration-none">Se connecter</Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Register;