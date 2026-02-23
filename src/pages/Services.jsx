import React, { useState } from 'react';
import { usePressing } from '../context/PressingContext';
import {
    Tag,
    Trash2,
    Plus,
    Search,
    Loader2,
    Package,
    ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Services = () => {
    const { settings, services, addService, deleteService, loading } = usePressing();
    const [newService, setNewService] = useState({ category: 'Vêtements', name: '', price: '' });
    const [isAddingService, setIsAddingService] = useState(false);
    const [serviceFilter, setServiceFilter] = useState('');

    const handleAddService = async () => {
        if (!newService.name || !newService.price) return;
        setIsAddingService(true);
        try {
            await addService({
                ...newService,
                price: parseFloat(newService.price)
            });
            setNewService({ category: 'Vêtements', name: '', price: '' });
        } catch (error) {
            alert('Erreur lors de l’ajout du service');
        } finally {
            setIsAddingService(false);
        }
    };

    const handleDeleteService = async (id) => {
        if (!confirm('Voulez-vous vraiment supprimer ce service ?')) return;
        try {
            await deleteService(id);
        } catch (error) {
            alert('Erreur lors de la suppression');
        }
    };

    if (loading) return <div className="p-20"><Loader2 className="animate-spin" /> Chargement...</div>;

    return (
        <div className="services-page animate-fade-in">
            <div className="page-header">
                <div>
                    <div className="flex items-center gap-12 mb-8 text-dim hover:text-primary transition-colors cursor-pointer" onClick={() => window.history.back()}>
                        <ArrowLeft size={16} />
                        <span className="text-sm font-bold uppercase tracking-wider">Retour</span>
                    </div>
                    <h1>Catégories & Tarifs</h1>
                    <p className="subtitle">Gérez vos articles, catégories et prix de prestation</p>
                </div>
            </div>

            <div className="settings-grid">
                <div className="settings-main">
                    <div className="card">
                        <div className="card-title">
                            <Tag size={20} className="text-primary" />
                            <h3>Gestion des Tarifs</h3>
                        </div>

                        <div className="mt-24">
                            <div className="service-form p-20 bg-surface rounded-lg border-dashed mb-24">
                                <h4 className="font-bold mb-16 text-sm uppercase tracking-wider">Ajouter un nouveau service</h4>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Catégorie</label>
                                        <select value={newService.category} onChange={e => setNewService({ ...newService, category: e.target.value })}>
                                            <option>Vêtements</option>
                                            <option>Literie / Rideaux</option>
                                            <option>Chaussures / Sacs</option>
                                            <option>Tapis / Ameublement</option>
                                            <option>Autre</option>
                                        </select>
                                    </div>
                                    <div className="form-group flex-2">
                                        <label>Désignation (ex: Chemise)</label>
                                        <input
                                            type="text"
                                            value={newService.name}
                                            onChange={e => setNewService({ ...newService, name: e.target.value })}
                                            placeholder="Nom de l'article"
                                        />
                                    </div>
                                    <div className="form-group flex-1">
                                        <label>Prix ({settings?.currency || 'FCFA'})</label>
                                        <input
                                            type="number"
                                            value={newService.price}
                                            onChange={e => setNewService({ ...newService, price: e.target.value })}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                                        <button
                                            type="button"
                                            className="primary-btn"
                                            onClick={handleAddService}
                                            disabled={isAddingService || !newService.name || !newService.price}
                                        >
                                            {isAddingService ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
                                            <span>Ajouter</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="services-list-container">
                                <div className="flex justify-between items-center mb-16">
                                    <h4 className="font-bold">Services Enregistrés</h4>
                                    <div className="search-bar" style={{ maxWidth: '200px', padding: '6px 12px' }}>
                                        <Search size={14} className="text-dim" />
                                        <input
                                            type="text"
                                            placeholder="Filtrer..."
                                            style={{ fontSize: '0.8rem' }}
                                            value={serviceFilter}
                                            onChange={e => setServiceFilter(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="services-table-wrapper">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>Catégorie</th>
                                                <th>Nom</th>
                                                <th>Prix</th>
                                                <th style={{ width: '50px' }}>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {services.filter(s =>
                                                s.name.toLowerCase().includes(serviceFilter.toLowerCase()) ||
                                                s.category.toLowerCase().includes(serviceFilter.toLowerCase())
                                            ).map(s => (
                                                <tr key={s.id}>
                                                    <td><span className="badge-sm" style={{ background: 'var(--surface)', color: 'var(--text-muted)' }}>{s.category}</span></td>
                                                    <td className="font-bold">{s.name}</td>
                                                    <td className="text-primary font-bold">{s.price.toLocaleString()} {settings?.currency || 'FCFA'}</td>
                                                    <td>
                                                        <button
                                                            type="button"
                                                            className="icon-btn text-danger"
                                                            style={{ height: '32px', width: '32px' }}
                                                            onClick={() => handleDeleteService(s.id)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {services.length === 0 && (
                                                <tr>
                                                    <td colSpan="4" className="text-center p-24 text-dim">
                                                        Aucun service personnalisé. Ajoutez vos premiers tarifs ci-dessus.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="settings-sidebar">
                    <div className="card">
                        <Package size={32} className="text-primary mb-16" />
                        <h3>Informations</h3>
                        <p className="text-sm text-muted mt-8">
                            Ces tarifs seront utilisés pour remplir automatiquement vos nouveaux dépôts.
                        </p>
                        <ul className="mt-16 text-xs text-dim" style={{ listStyle: 'disc', paddingLeft: '16px' }}>
                            <li className="mb-8">Organisez par catégories pour une meilleure visibilité.</li>
                            <li className="mb-8">Les prix sont modifiables à tout moment.</li>
                            <li>Les changements n'affectent pas les commandes passées.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Services;
