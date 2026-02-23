import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Package,
  PlusCircle,
  Settings,
  LogOut,
  Tag
} from 'lucide-react';
import { usePressing } from '../../context/PressingContext';

const Sidebar = ({ className }) => {
  const { logout } = usePressing();
  const menuItems = [
    { icon: <LayoutDashboard size={22} />, label: 'Dashboard', path: '/' },
    { icon: <PlusCircle size={22} />, label: 'Nouveau', path: '/orders/new' },
    { icon: <Package size={22} />, label: 'Commandes', path: '/orders' },
    { icon: <Users size={22} />, label: 'Clients', path: '/clients' },
    { icon: <Tag size={22} />, label: 'Catégories', path: '/services' },
    { icon: <Settings size={22} />, label: 'Settings', path: '/settings' },
  ];

  return (
    <aside className={`sidebar ${className || ''}`}>
      <div className="sidebar-header">
        <div className="logo-box">
          <span className="logo-icon">👕</span>
          <div className="logo-text">
            Pressing<span className="text-secondary">Manager</span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <motion.div
            key={item.path}
            whileHover={{ x: 5 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <NavLink
              to={item.path}
              end
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <div className="nav-icon-wrapper">
                {item.icon}
              </div>
              <span>{item.label}</span>
            </NavLink>
          </motion.div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={logout}>
          <div className="nav-icon-wrapper">
            <LogOut size={22} />
          </div>
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
