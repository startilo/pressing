import React, { useState } from 'react';
import { usePressing } from '../context/PressingContext';
import { UserPlus, Search, Phone, MapPin, Mail, MoreVertical, Loader2 } from 'lucide-react';

const Clients = () => {
    const { clients, addClient, settings, loading } = usePressing();
    const [showModal, setShowModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [newClient, setNewClient] = useState({
        name: '',
        phone: '',
        email: '',
        address: ''
    });

    const handleAddClient = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await addClient(newClient);
            setNewClient({ name: '', phone: '', email: '', address: '' });
            setShowModal(false);
        } catch (error) {
            alert('Erreur lors de l\'ajout du client');
        } finally {
            setSubmitting(false);
        }
    };

    const filteredClients = clients.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery)
    );

    if (loading) return <div className="p-20"><Loader2 className="animate-spin" /> Chargement...</div>;

    return (
        <div className="clients-page animate-fade-in">
            <div className="page-header">
                <div>
                    <h1>Répertoire Clients</h1>
                    <p className="subtitle">{clients.length} clients dans votre base</p>
                </div>
                <button className="primary-btn" onClick={() => setShowModal(true)}>
                    <UserPlus size={20} />
                    <span>Nouveau Client</span>
                </button>
            </div>

            <div className="card table-card">
                <div className="table-header-actions">
                    <div className="search-box">
                        <Search size={18} className="text-dim" />
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou téléphone..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Client</th>
                                <th>Contact</th>
                                <th>Adresse</th>
                                <th>Total Dépensé</th>
                                <th>Commandes</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredClients.map(client => (
                                <tr key={client.id}>
                                    <td data-label="Client">
                                        <div className="client-cell">
                                            <div className="avatar icon-blue avatar-sm">{client.name[0]}</div>
                                            <span className="font-bold text-main">{client.name}</span>
                                        </div>
                                    </td>
                                    <td data-label="Contact">
                                        <div className="contact-info">
                                            <div className="info-item"><Phone size={14} /> {client.phone}</div>
                                            {client.email && <div className="info-item"><Mail size={14} /> {client.email}</div>}
                                        </div>
                                    </td>
                                    <td data-label="Adresse">
                                        <div className="info-item text-muted"><MapPin size={14} /> {client.address || 'Non renseignée'}</div>
                                    </td>
                                    <td data-label="Total Dépensé" className="font-bold text-primary">
                                        {(client.total_spent || 0).toLocaleString()} {settings.currency}
                                    </td>
                                    <td data-label="Commandes">{client.order_count || 0}</td>
                                    <td data-label="Actions">
                                        <button className="icon-btn"><MoreVertical size={18} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredClients.length === 0 && (
                    <div className="p-40 text-center text-dim">Aucun client trouvé</div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content animate-fade-in">
                        <div className="modal-header">
                            <h3>Fiche Nouveau Client</h3>
                            <button className="icon-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleAddClient} className="p-24">
                            <div className="form-group">
                                <label>Nom Complet *</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="Ex: Moussa Diarra"
                                    value={newClient.name}
                                    onChange={e => setNewClient({ ...newClient, name: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Téléphone *</label>
                                <input
                                    required
                                    type="tel"
                                    placeholder="Ex: 70000000"
                                    value={newClient.phone}
                                    onChange={e => setNewClient({ ...newClient, phone: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Email (Optionnel)</label>
                                <input
                                    type="email"
                                    placeholder="client@email.com"
                                    value={newClient.email}
                                    onChange={e => setNewClient({ ...newClient, email: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Adresse de résidence</label>
                                <textarea
                                    placeholder="Ex: Hamdallaye ACI 2000"
                                    rows="2"
                                    value={newClient.address}
                                    onChange={e => setNewClient({ ...newClient, address: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-16 mt-24">
                                <button type="button" className="secondary-btn full-width" onClick={() => setShowModal(false)} disabled={submitting}>Annuler</button>
                                <button type="submit" className="primary-btn full-width" disabled={submitting}>
                                    {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Enregistrer Client'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Clients;
