import React, { useState, useEffect } from 'react';
import { usePressing } from '../context/PressingContext';
import {
    Plus,
    PlusCircle,
    Trash2,
    Printer,
    ChevronRight,
    UserPlus,
    Search,
    AlertCircle,
    Loader2,
    MessageCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Receipt from '../components/orders/Receipt';
import { formatWhatsAppMessage } from '../utils/whatsapp';

const NewOrder = () => {
    const { clients, addOrder, settings, orders, loading, services } = usePressing();
    const navigate = useNavigate();

    const [items, setItems] = useState([{ type: '', service: 'Lavage simple', price: 0, qty: 1, obs: '' }]);
    const [selectedClient, setSelectedClient] = useState(null);
    const [advance, setAdvance] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('Espèces');
    const [dueDate, setDueDate] = useState('');
    const [showClientSearch, setShowClientSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setDueDate(tomorrow.toISOString().split('T')[0]);

        // Default first item if services exist
        if (services.length > 0 && items[0].type === '') {
            setItems([{
                type: services[0].name,
                service: 'Lavage simple',
                price: services[0].price,
                qty: 1,
                obs: ''
            }]);
        }
    }, [services]);

    const total = items.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const remaining = total - advance;

    const addItem = () => {
        const defaultService = services.length > 0 ? services[0] : { name: '', price: 0 };
        setItems([...items, { type: defaultService.name, service: 'Lavage simple', price: defaultService.price, qty: 1, obs: '' }]);
    };

    const removeItem = (index) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;

        // Auto-fill price if type (Article) changes and matches a service
        if (field === 'type') {
            const service = services.find(s => s.name === value);
            if (service) {
                newItems[index].price = service.price;
            }
        }

        setItems(newItems);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedClient) {
            alert('Veuillez sélectionner un client');
            return;
        }

        setSubmitting(true);
        try {
            const orderData = {
                id: `PR-${(orders.length + 1).toString().padStart(4, '0')}-${Date.now().toString().slice(-4)}`,
                client_id: selectedClient.id,
                client_name: selectedClient.name,
                client_phone: selectedClient.phone,
                items,
                total,
                advance,
                remaining,
                payment_method: paymentMethod,
                due_date: dueDate,
            };

            const data = await addOrder(orderData);
            setSelectedOrder(data);

            // Print
            setTimeout(() => {
                window.print();
                navigate('/orders');
            }, 1000);
        } catch (error) {
            alert('Erreur lors de la création de la commande');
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
        <div className="new-order-page animate-fade-in">
            {selectedOrder && <Receipt order={selectedOrder} />}

            <div className="page-header no-print">
                <div>
                    <h1>Nouveau Dépôt</h1>
                    <p className="subtitle">Enregistrement d'une nouvelle commande</p>
                </div>
                <div className="date-display">
                    Commande N°: PR-{(orders.length + 1).toString().padStart(4, '0')}
                </div>
            </div>

            <div className="order-grid no-print">
                <div className="order-main">
                    <div className="card client-card mb-20">
                        <div className="card-title">
                            <UserPlus size={20} />
                            <h3>Information Client</h3>
                        </div>

                        {selectedClient ? (
                            <div className="selected-client-info">
                                <div className="client-main-info">
                                    <div className="avatar icon-blue">{selectedClient.name[0]}</div>
                                    <div>
                                        <h4 className="font-bold">{selectedClient.name}</h4>
                                        <p className="text-muted">{selectedClient.phone}</p>
                                    </div>
                                </div>
                                <button className="btn-sm-outline" onClick={() => setSelectedClient(null)}>Changer</button>
                            </div>
                        ) : (
                            <button className="secondary-btn full-width" style={{ borderStyle: 'dashed' }} onClick={() => setShowClientSearch(true)}>
                                <Search size={20} />
                                <span>Rechercher ou Ajouter un Client</span>
                            </button>
                        )}
                    </div>

                    <div className="card items-card">
                        <div className="card-title">
                            <PlusCircle size={20} />
                            <h3>Description des Articles</h3>
                        </div>

                        <div className="items-list mt-24">
                            {items.map((item, idx) => (
                                <div key={idx} className="item-row">
                                    <div className="item-main">
                                        <div className="form-group flex-2">
                                            <label>Designation</label>
                                            {item.type === 'Autre' ? (
                                                <input
                                                    type="text"
                                                    className="manual-input"
                                                    placeholder="Saisir l'article..."
                                                    onChange={e => updateItem(idx, 'type', e.target.value)}
                                                    onBlur={e => { if (!e.target.value) updateItem(idx, 'type', 'Autre') }}
                                                    autoFocus
                                                />
                                            ) : (
                                                <select value={item.type} onChange={e => updateItem(idx, 'type', e.target.value)}>
                                                    {services.length > 0 ? (
                                                        <>
                                                            <option value="" disabled>Sélectionner un article...</option>
                                                            {services.map(s => (
                                                                <option key={s.id} value={s.name}>{s.name} ({s.category})</option>
                                                            ))}
                                                        </>
                                                    ) : (
                                                        <option value="">Ajouter des services dans les Paramètres</option>
                                                    )}
                                                    <option value="Autre">Autre (Saisir manuellement)</option>
                                                </select>
                                            )}
                                        </div>
                                        <div className="form-group flex-2">
                                            <label>Service</label>
                                            <select value={item.service} onChange={e => updateItem(idx, 'service', e.target.value)}>
                                                <option>Lavage simple</option>
                                                <option>Lavage + Repassage</option>
                                                <option>Nettoyage à sec</option>
                                                <option>Repassage seul</option>
                                            </select>
                                        </div>
                                        <div className="form-group flex-1">
                                            <label>Prix</label>
                                            <input type="number" value={item.price} onChange={e => updateItem(idx, 'price', parseInt(e.target.value) || 0)} />
                                        </div>
                                        <div className="form-group flex-08">
                                            <label>Qté</label>
                                            <input type="number" value={item.qty} onChange={e => updateItem(idx, 'qty', parseInt(e.target.value) || 1)} />
                                        </div>
                                        <button className="icon-btn mb-20" onClick={() => removeItem(idx)}>
                                            <Trash2 size={18} className="text-danger" />
                                        </button>
                                    </div>
                                    <div className="item-obs">
                                        <input
                                            type="text"
                                            placeholder="Commentaires (tâches, usures, etc.)"
                                            value={item.obs}
                                            onChange={e => updateItem(idx, 'obs', e.target.value)}
                                        />
                                    </div>
                                </div>
                            ))}
                            <button className="btn-sm-primary mt-10" onClick={addItem}>
                                <Plus size={16} /> Ajouter un autre article
                            </button>
                        </div>
                    </div>
                </div>

                <div className="order-summary-sidebar">
                    <div className="card summary-card sticky-save">
                        <div className="card-title">
                            <h3>Encaissement</h3>
                        </div>
                        <div className="summary-details mt-20">
                            <div className="summary-line">
                                <span>Nombre d'articles</span>
                                <span>{items.reduce((s, i) => s + (i.qty || 1), 0)}</span>
                            </div>
                            <div className="summary-line highlight">
                                <span>TOTAL</span>
                                <span>{total.toLocaleString()} {settings.currency}</span>
                            </div>

                            <div className="form-group">
                                <label>Date de retrait</label>
                                <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label>Avance reçue ({settings.currency})</label>
                                <input type="number" value={advance} onChange={e => setAdvance(parseInt(e.target.value) || 0)} />
                            </div>
                            <div className="summary-line">
                                <span>Reste à payer</span>
                                <span className={remaining > 0 ? 'text-danger font-bold' : 'text-primary font-bold'}>
                                    {remaining.toLocaleString()} {settings.currency}
                                </span>
                            </div>
                            <div className="form-group mt-16">
                                <label>Moyen de paiement</label>
                                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                                    <option>Espèces</option>
                                    <option>Orange Money</option>
                                    <option>Moov Money</option>
                                    <option>Wave / Autre</option>
                                </select>
                            </div>
                        </div>

                        <button className="primary-btn full-width mt-24" onClick={handleSubmit} disabled={submitting}>
                            {submitting ? <Loader2 size={20} className="animate-spin" /> : <Printer size={20} />}
                            <span>{submitting ? 'Validation...' : 'Valider et Imprimer'}</span>
                        </button>

                        {selectedOrder && (
                            <a
                                href={formatWhatsAppMessage(selectedOrder, settings)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="whatsapp-btn full-width mt-10"
                            >
                                <MessageCircle size={20} />
                                <span>Envoyer via WhatsApp</span>
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {
                showClientSearch && (
                    <div className="modal-overlay">
                        <div className="modal-content animate-fade-in">
                            <div className="modal-header">
                                <h3>Sélectionner un client</h3>
                                <button className="icon-btn" onClick={() => setShowClientSearch(false)}>&times;</button>
                            </div>
                            <div className="p-20">
                                <div className="input-with-icon mb-20">
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        placeholder="Rechercher par nom ou téléphone..."
                                        autoFocus
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                    />
                                </div>

                                <div className="client-results" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                    {filteredClients.map(c => (
                                        <div key={c.id} className="client-result-item" onClick={() => {
                                            setSelectedClient(c);
                                            setShowClientSearch(false);
                                        }}>
                                            <div className="avatar icon-blue" style={{ width: '36px', height: '36px', fontSize: '14px' }}>{c.name[0]}</div>
                                            <div style={{ flex: 1 }}>
                                                <div className="font-bold">{c.name}</div>
                                                <div className="text-xs text-muted">{c.phone}</div>
                                            </div>
                                            <ChevronRight size={18} className="text-dim" />
                                        </div>
                                    ))}
                                    {filteredClients.length === 0 && (
                                        <div className="p-40 text-center">
                                            <p className="text-muted">Aucun client trouvé</p>
                                            <button className="btn-sm-primary mt-16" onClick={() => navigate('/clients')}>Nouveau Client</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default NewOrder;
