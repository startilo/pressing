import React from 'react';
import {
  TrendingUp,
  Users,
  Clock,
  CheckCircle2,
  Calendar,
  Loader2
} from 'lucide-react';
import { usePressing } from '../context/PressingContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const Dashboard = () => {
  const { orders, clients, settings, loading } = usePressing();

  if (loading) return <div className="p-20"><Loader2 className="animate-spin" /> Chargement...</div>;

  // Calculate statistics
  const today = new Date().toISOString().split('T')[0];
  const todayOrders = orders.filter(o => o.created_at.startsWith(today));
  const dailyCA = todayOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  const pendingOrders = orders.filter(o => ['Reçu', 'En lavage', 'En repassage'].includes(o.status)).length;
  const readyOrders = orders.filter(o => o.status === 'Prêt').length;
  const activeClients = clients.length;

  const getWeeklyData = () => {
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const data = days.map(day => ({ name: day, sales: 0 }));

    orders.forEach(order => {
      const date = new Date(order.created_at);
      const dayName = days[date.getDay()];
      const item = data.find(d => d.name === dayName);
      if (item) item.sales += (order.total || 0);
    });

    const mondayFirst = [...data.slice(1), data[0]];
    return mondayFirst;
  };

  const chartData = getWeeklyData();

  const stats = [
    {
      label: "C.A. Aujourd'hui",
      value: `${dailyCA.toLocaleString()} ${settings.currency}`,
      icon: <TrendingUp size={24} />,
      color: 'blue'
    },
    {
      label: "En traitement",
      value: pendingOrders,
      icon: <Clock size={24} />,
      color: 'orange'
    },
    {
      label: "Prêt pour retrait",
      value: readyOrders,
      icon: <CheckCircle2 size={24} />,
      color: 'green'
    },
    {
      label: "Base Clients",
      value: activeClients,
      icon: <Users size={24} />,
      color: 'purple'
    },
  ];

  return (
    <div className="dashboard-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p className="subtitle">Performance et suivi en temps réel</p>
        </div>
        <div className="date-display">
          <Calendar size={18} />
          <span>{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className="card stat-card">
            <div className={`stat-icon icon-${stat.color}`}>
              {stat.icon}
            </div>
            <div className="stat-content">
              <p className="stat-label">{stat.label}</p>
              <h3 className="stat-value">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="card chart-card">
          <div className="card-title">
            <h3>Flux de Trésorerie Hebdomadaire</h3>
          </div>
          <div className="chart-container mt-24">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 13 }}
                  dy={12}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 13 }}
                />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(10, 12, 22, 0.9)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '16px',
                    border: '1px solid var(--glass-border)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
                  }}
                  itemStyle={{ color: 'var(--primary)', fontWeight: '700' }}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <Bar
                  dataKey="sales"
                  fill="url(#neonGradient)"
                  radius={[10, 10, 4, 4]}
                  barSize={45}
                >
                  <defs>
                    <linearGradient id="neonGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" />
                      <stop offset="100%" stopColor="var(--secondary)" />
                    </linearGradient>
                  </defs>
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card recent-orders-card">
          <div className="card-title">
            <h3>Activités Récentes</h3>
          </div>
          <div className="orders-list mt-24">
            {orders.length > 0 ? (
              orders.slice(0, 6).map(order => (
                <div key={order.id} className="order-item">
                  <div className="order-info">
                    <span className="order-id">{order.id}</span>
                    <span className="order-client">{order.client_name}</span>
                  </div>
                  <div className={`status-badge status-${order.status.toLowerCase().replace(/\s+/g, '-')}`}>
                    {order.status}
                  </div>
                  <div className="font-bold text-primary no-shrink">
                    {order.total.toLocaleString()}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-20 text-center text-dim">Aucune activité</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
