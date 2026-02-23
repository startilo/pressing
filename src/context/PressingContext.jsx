import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

const PressingContext = createContext();

export const usePressing = () => {
    const context = useContext(PressingContext);
    if (!context) throw new Error('usePressing must be used within a PressingProvider');
    return context;
};

export const PressingProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [clients, setClients] = useState([]);
    const [orders, setOrders] = useState([]);
    const [services, setServices] = useState([]);
    const [settings, setSettings] = useState({
        name: 'Mon Pressing Pro',
        phone: '+223 00 00 00 00',
        address: 'Bamako, Mali',
        currency: 'FCFA',
        receipt_footer: 'Merci pour votre confiance !',
        qr_code_enabled: true
    });
    const [loading, setLoading] = useState(true);
    const [notifications, setNotifications] = useState([]);
    const [theme, setTheme] = useState(localStorage.getItem('pressing_theme') || 'dark');

    useEffect(() => {
        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            setCurrentUser(session?.user || null);
            if (session?.user) {
                fetchAppData(session.user.id);
            } else {
                setClients([]);
                setOrders([]);
                setLoading(false);
            }
        });

        // Check initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setCurrentUser(session?.user || null);
            if (session?.user) {
                fetchAppData(session.user.id);
            } else {
                setLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('pressing_theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    const fetchAppData = async (userId) => {
        setLoading(true);
        try {
            const [clientsRes, ordersRes, settingsRes, servicesRes] = await Promise.all([
                supabase.from('clients').select('*').eq('user_id', userId).order('name'),
                supabase.from('orders').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
                supabase.from('settings').select('*').eq('user_id', userId).single(),
                supabase.from('services').select('*').eq('user_id', userId).order('category')
            ]);

            if (clientsRes.data) setClients(clientsRes.data);
            if (ordersRes.data) setOrders(ordersRes.data);
            if (servicesRes.data) setServices(servicesRes.data);

            if (settingsRes.data) {
                setSettings(settingsRes.data);
            } else if (settingsRes.error && settingsRes.error.code === 'PGRST116') {
                console.log('No settings found, using defaults.');
            }

            // Load some initial sample notifications if empty
            if (notifications.length === 0) {
                setNotifications([
                    {
                        id: 1,
                        title: 'Bienvenue !',
                        message: 'Prêt à gérer votre pressing ?',
                        type: 'info',
                        timestamp: new Date().toISOString(),
                        read: false
                    }
                ]);
            }

        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const addNotification = (notif) => {
        setNotifications(prev => [
            {
                id: Date.now(),
                timestamp: new Date().toISOString(),
                read: false,
                ...notif
            },
            ...prev
        ].slice(0, 20)); // Keep only latest 20
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const addClient = async (client) => {
        const { data, error } = await supabase
            .from('clients')
            .insert([{ ...client, user_id: currentUser.id }])
            .select()
            .single();

        if (error) throw error;
        setClients(prev => [...prev, data]);
        return data;
    };

    const addOrder = async (order) => {
        const { data, error } = await supabase
            .from('orders')
            .insert([{ ...order, user_id: currentUser.id }])
            .select()
            .single();

        if (error) throw error;
        setOrders(prev => [data, ...prev]);

        addNotification({
            title: 'Nouvelle Commande',
            message: `Un dépôt de ${order.total} ${settings.currency} a été enregistré pour ${order.client_name || 'un client'}.`,
            type: 'success'
        });

        const client = clients.find(c => c.id === order.client_id);
        if (client) {
            await supabase.from('clients').update({
                total_spent: (parseFloat(client.total_spent) || 0) + parseFloat(order.total),
                order_count: (parseInt(client.order_count) || 0) + 1
            }).eq('id', order.client_id);

            setClients(prev => prev.map(c =>
                c.id === order.client_id
                    ? { ...c, total_spent: (parseFloat(c.total_spent) || 0) + parseFloat(order.total), order_count: (parseInt(c.order_count) || 0) + 1 }
                    : c
            ));
        }

        return data;
    };

    const updateOrderStatus = async (orderId, status) => {
        const { error } = await supabase
            .from('orders')
            .update({ status })
            .eq('id', orderId)
            .eq('user_id', currentUser.id);

        if (error) throw error;
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));

        addNotification({
            title: 'Statut Mis à Jour',
            message: `La commande ${orderId} est maintenant : ${status.toUpperCase()}.`,
            type: 'info'
        });
    };

    const updateSettings = async (newSettings) => {
        const { data, error } = await supabase
            .from('settings')
            .upsert({ user_id: currentUser.id, ...newSettings })
            .select()
            .single();

        if (error) throw error;
        setSettings(data);
    };

    const logout = async () => {
        await supabase.auth.signOut();
    };

    const addService = async (service) => {
        const { data, error } = await supabase
            .from('services')
            .insert([{ ...service, user_id: currentUser.id }])
            .select()
            .single();

        if (error) throw error;
        setServices(prev => [...prev, data]);
        return data;
    };

    const deleteService = async (id) => {
        const { error } = await supabase
            .from('services')
            .delete()
            .eq('id', id)
            .eq('user_id', currentUser.id);

        if (error) throw error;
        setServices(prev => prev.filter(s => s.id !== id));
    };

    const updateService = async (id, updates) => {
        const { data, error } = await supabase
            .from('services')
            .update(updates)
            .eq('id', id)
            .eq('user_id', currentUser.id)
            .select()
            .single();

        if (error) throw error;
        setServices(prev => prev.map(s => s.id === id ? data : s));
        return data;
    };

    return (
        <PressingContext.Provider value={{
            clients,
            orders,
            settings,
            currentUser,
            loading,
            addClient,
            addOrder,
            updateOrderStatus,
            updateSettings,
            logout,
            notifications,
            addNotification,
            markAllAsRead,
            services,
            addService,
            updateService,
            deleteService,
            theme,
            toggleTheme
        }}>
            {children}
        </PressingContext.Provider>
    );
};
