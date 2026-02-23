import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { NavLink, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, UserPlus, AlertCircle, Loader2 } from 'lucide-react';

const Signup = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { data, error: signupError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                    },
                },
            });

            if (signupError) throw signupError;

            if (data?.session) {
                // Email confirmation is disabled, user is logged in immediately
                navigate('/');
            } else {
                alert('Inscription réussie ! Veuillez vérifier votre e-mail pour confirmer votre compte.');
                navigate('/login');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <div className="logo-box">
                        <span className="logo-icon">👕</span>
                        <div className="logo-text">
                            Pressing<span className="text-secondary">Manager</span>
                        </div>
                    </div>
                    <p className="subtitle mt-12">Créez votre compte administrateur</p>
                </div>

                <form onSubmit={handleSignup} className="mt-24">
                    {error && (
                        <div className="auth-error mb-20">
                            <AlertCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="form-group">
                        <label>Propriétaire / Gérant</label>
                        <div className="input-with-icon">
                            <User size={18} className="text-dim" />
                            <input
                                type="text"
                                placeholder="Votre nom complet"
                                value={fullName}
                                onChange={e => setFullName(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group mt-20">
                        <label>Adresse E-mail Professionnelle</label>
                        <div className="input-with-icon">
                            <Mail size={18} className="text-dim" />
                            <input
                                type="email"
                                placeholder="votre@pressing.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group mt-20">
                        <label>Mot de passe</label>
                        <div className="input-with-icon">
                            <Lock size={18} className="text-dim" />
                            <input
                                type="password"
                                placeholder="Minimum 6 caractères"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                minLength="6"
                            />
                        </div>
                    </div>

                    <button type="submit" className="primary-btn full-width mt-32" disabled={loading}>
                        {loading ? <Loader2 size={20} className="animate-spin" /> : <UserPlus size={20} />}
                        <span>{loading ? 'Création en cours...' : 'Créer mon compte'}</span>
                    </button>
                </form>

                <div className="auth-switch mt-24 text-center">
                    <p className="text-sm">Vous avez déjà un compte ? <NavLink to="/login" className="text-primary font-bold">Connectez-vous</NavLink></p>
                </div>

                <div className="mt-32 pt-24 border-t border-glass text-center text-xs text-dim">
                    <p>En vous inscrivant, vous acceptez nos conditions d'utilisation SaaS.</p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
