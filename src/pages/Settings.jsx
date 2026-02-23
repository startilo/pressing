import React, { useState, useEffect } from 'react';
import { usePressing } from '../context/PressingContext';
import {
    Save,
    Building2,
    Check,
    Loader2,
} from 'lucide-react';

const Settings = () => {
    const { settings, updateSettings, loading } = usePressing();
    const [formData, setFormData] = useState(settings);
    const [submitting, setSubmitting] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        setFormData(settings);
    }, [settings]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await updateSettings(formData);
            setIsSaved(true);
            setTimeout(() => setIsSaved(false), 3000);
        } catch (error) {
            alert('Erreur lors de l\'enregistrement');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-20"><Loader2 className="animate-spin" /> Chargement...</div>;

    return (
        <div className="settings-page animate-fade-in">
            <div className="page-header">
                <div>
                    <h1>Configuration du Système</h1>
                    <p className="subtitle">Identité de votre établissement et préférences</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="settings-grid">
                <div className="settings-main">
                    <div className="card">
                        <div className="card-title">
                            <Building2 size={20} className="text-secondary" />
                            <h3>Identité du Pressing</h3>
                        </div>
                        <div className="form-row mt-24">
                            <div className="form-group">
                                <label>Désignation Commerciale</label>
                                <input
                                    type="text"
                                    placeholder="Nom de votre pressing"
                                    value={formData?.name || ''}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Ligne Téléphonique</label>
                                <input
                                    type="text"
                                    placeholder="+223 ..."
                                    value={formData?.phone || ''}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form-group mt-20">
                            <label>Adresse Physique</label>
                            <textarea
                                placeholder="Localisation précise..."
                                rows="3"
                                value={formData?.address || ''}
                                onChange={e => setFormData({ ...formData, address: e.target.value })}
                            />
                        </div>
                        <div className="form-row mt-20">
                            <div className="form-group">
                                <label>Unité Monétaire</label>
                                <input
                                    type="text"
                                    placeholder="FCFA, EUR, $"
                                    value={formData?.currency || 'FCFA'}
                                    onChange={e => setFormData({ ...formData, currency: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Slogan ou Note (Pied de reçu)</label>
                                <input
                                    type="text"
                                    placeholder="Merci de votre fidélité !"
                                    value={formData?.receipt_footer || ''}
                                    onChange={e => setFormData({ ...formData, receipt_footer: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="settings-sidebar">
                    <div className="card sticky-save">
                        <h3>Actions Globales</h3>
                        <p className="text-xs text-muted mt-8 mb-24">Les modifications seront appliquées instantanément sur tous les nouveaux documents générés.</p>

                        <button type="submit" className="primary-btn full-width" disabled={submitting}>
                            {submitting ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                            <span>{isSaved ? 'Enregistré avec succès' : (submitting ? 'Traitement...' : 'Sauvegarder les réglages')}</span>
                        </button>

                        {isSaved && (
                            <div className="save-success">
                                <Check size={16} /> Configuration synchronisée
                            </div>
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Settings;
