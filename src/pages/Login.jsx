import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { NavLink } from 'react-router-dom';
import { Lock, Mail, LogIn, AlertCircle, Loader2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) throw loginError;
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
          <p className="subtitle mt-12">Gestion professionnelle de pressing</p>
        </div>

        <form onSubmit={handleLogin} className="mt-24">
          {error && (
            <div className="auth-error mb-20">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label>Adresse E-mail</label>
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
                placeholder="Votre mot de passe secret"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="primary-btn full-width mt-32" disabled={loading}>
            {loading ? <Loader2 size={20} className="animate-spin" /> : <LogIn size={20} />}
            <span>{loading ? 'Authentification...' : 'Se connecter'}</span>
          </button>
        </form>

        <div className="auth-switch mt-24 text-center">
          <p className="text-sm">Vous n'avez pas encore de compte ? <NavLink to="/signup" className="text-primary font-bold">Inscrivez-vous</NavLink></p>
        </div>

        <div className="mt-32 pt-24 border-t border-glass text-center text-xs text-dim">
          <p>© 2026 PressingManager. Mali. Beta SaaS.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
