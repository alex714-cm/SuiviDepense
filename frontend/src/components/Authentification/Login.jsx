import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { PrimaryButton } from '../Buttons/Buttons';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/auth/login', { username, password });
            const { token, username: loggedInUsername, role, salary, profilePic } = response.data;
            login(token, loggedInUsername, role, salary, profilePic);
            if (role === 'ROLE_ADMIN') {
                navigate('/admin');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError('Email / Nom d\'utilisateur ou mot de passe incorrect');
        }
    };

    return (
        <div className="row justify-content-center fade-in">
            <div className="col-md-5">
                <div className="glass-card mt-0">
                    <h2 className="text-center mb-4 fw-bold text-primary">Bienvenue</h2>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Email</label>
                            <input
                                type="text"
                                className="form-control form-control-lg"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label className="form-label fw-semibold">Mot de passe</label>
                            <div className="input-group">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="form-control form-control-lg"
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
                        <PrimaryButton type="submit" className="w-100 btn-lg mb-3 shadow-sm">
                            Connexion
                        </PrimaryButton>
                        <div className="text-center text-muted">
                            Pas encore de compte ? <Link to="/register" className="text-primary fw-bold text-decoration-none">S'inscrire</Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
