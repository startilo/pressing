import React, { useState } from 'react';
import { usePressing } from '../context/PressingContext';
import {
    Search,
    Filter,
    Eye,
    Printer,
    Calendar,
    Phone,
    Loader2,
    MessageCircle
} from 'lucide-react';
import { formatWhatsAppMessage } from '../utils/whatsapp';

const Orders = () => {
    const { orders, updateOrderStatus, settings, loading } = usePressing();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('Tous');
    const [updating, setUpdating] = useState(null);

    const filteredOrders = orders.filter(o => {
        const matchesSearch = o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (o.client_name && o.client_name.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesStatus = filterStatus === 'Tous' || o.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const statuses = ['Tous', 'Reçu', 'En lavage', 'En repassage', 'Prêt', 'Livré'];

    const handleStatusChange = async (orderId, newStatus) => {
        setUpdating(orderId);
        try {
            await updateOrderStatus(orderId, newStatus);
        } catch (error) {
            alert('Erreur lors de la mise à jour du statut');
        } finally {
            setUpdating(null);
        }
    };

    if (loading) return <div className="p-20"><Loader2 className="animate-spin" /> Chargement...</div>;

    return (
        <div className="orders-page animate-fade-in">
            <div className="page-header">
                <div>
                    <h1>Suivi des Commandes</h1>
                    <p className="subtitle">{orders.length} entrées enregistrées</p>
                </div>
            </div>

            <div className="card table-card">
                <div className="table-header-actions">
                    <div className="search-box">
                        <Search size={18} className="text-dim" />
                        <input
                            type="text"
                            placeholder="N° Commande ou Nom client..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="filter-group">
                        <Filter size={18} className="text-dim" />
                        <div className="status-tabs no-print">
                            {statuses.map(status => (
                                <button
                                    key={status}
                                    className={`status-tab ${filterStatus === status ? 'active' : ''}`}
                                    onClick={() => setFilterStatus(status)}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>N° Commande</th>
                                <th>Client</th>
                                <th>Date Dépôt</th>
                                <th>Retrait Prévu</th>
                                <th>Total</th>
                                <th>Reste</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map(order => (
                                <tr key={order.id}>
                                    <td data-label="N° Commande"><span className="order-id-link">{order.id}</span></td>
                                    <td data-label="Client">
                                        <div className="client-info-cell">
                                            <span className="font-bold">{order.client_name}</span>
                                            <span className="text-xs text-muted"><Phone size={10} /> {order.client_phone}</span>
                                        </div>
                                    </td>
                                    <td data-label="Date Dépôt">
                                        <div className="date-cell">
                                            <Calendar size={14} />
                                            <span>{new Date(order.created_at).toLocaleDateString('fr-FR')}</span>
                                        </div>
                                    </td>
                                    <td data-label="Retrait Prévu">
                                        <span className={`due-date ${new Date(order.due_date) < new Date() ? 'text-danger' : ''}`}>
                                            {new Date(order.due_date).toLocaleDateString('fr-FR')}
                                        </span>
                                    </td>
                                    <td data-label="Total" className="font-bold">{(order.total || 0).toLocaleString()} {settings.currency}</td>
                                    <td data-label="Reste">
                                        <span className={order.remaining > 0 ? 'text-danger font-bold' : 'text-primary'}>
                                            {(order.remaining || 0).toLocaleString()}
                                        </span>
                                    </td>
                                    <td data-label="Statut">
                                        <div className="status-select-wrapper">
                                            {updating === order.id ? <Loader2 size={16} className="animate-spin text-primary" /> : (
                                                <select
                                                    className={`status-select status-${order.status.toLowerCase().replace(/\s+/g, '-')}`}
                                                    value={order.status}
                                                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                                >
                                                    {statuses.slice(1).map(s => (
                                                        <option key={s} value={s}>{s}</option>
                                                    ))}
                                                </select>
                                            )}
                                        </div>
                                    </td>
                                    <td data-label="Actions">
                                        <div className="action-btns">
                                            <button className="icon-btn" title="Voir détails"><Eye size={18} /></button>
                                            <button className="icon-btn" title="Réimprimer"><Printer size={18} /></button>
                                            <a
                                                href={formatWhatsAppMessage(order, settings)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="icon-btn"
                                                style={{ color: '#25D366' }}
                                                title="Envoyer WhatsApp"
                                            >
                                                <MessageCircle size={18} />
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredOrders.length === 0 && (
                    <div className="p-40 text-center text-dim">Aucune commande trouvée</div>
                )}
            </div>
        </div>
    );
};

export default Orders;
