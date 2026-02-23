import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, User, Clock, CheckCheck, Info, CheckCircle2, AlertTriangle, Sun, Moon } from 'lucide-react';
import { usePressing } from '../../context/PressingContext';

const Header = () => {
  const { currentUser, notifications, markAllAsRead, theme, toggleTheme } = usePressing();
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = () => {
    if (showNotifications) {
      setShowNotifications(false);
    } else {
      setShowNotifications(true);
      markAllAsRead();
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={16} className="text-primary" />;
      case 'warning': return <AlertTriangle size={16} className="text-warning" />;
      default: return <Info size={16} className="text-secondary" />;
    }
  };

  const formatTime = (ts) => {
    const date = new Date(ts);
    const now = new Date();
    const diff = Math.floor((now - date) / 60000); // Minutes

    if (diff < 1) return 'À l\'instant';
    if (diff < 60) return `Il y a ${diff} min`;
    if (diff < 1440) return `Il y a ${Math.floor(diff / 60)} h`;
    return date.toLocaleDateString();
  };

  return (
    <header className="header no-print">
      <div className="search-bar no-mobile">
        <Search size={20} className="text-dim" />
        <input type="text" placeholder="Recherche rapide..." />
      </div>

      <div className="header-actions">
        <div className="notification-wrapper" ref={dropdownRef}>
          <button className="icon-btn" onClick={handleToggle}>
            <Bell size={20} />
            {unreadCount > 0 && <span className="notification-dot pulse"></span>}
          </button>

          <button className="icon-btn" onClick={toggleTheme} title={theme === 'dark' ? 'Mode Clair' : 'Mode Sombre'}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {showNotifications && (
            <div className="notification-dropdown animate-fade-in">
              <div className="dropdown-header">
                <h3>Notifications</h3>
                {unreadCount > 0 && <span className="badge-sm">{unreadCount} Nouveau</span>}
              </div>

              <div className="notification-list">
                {notifications.length > 0 ? (
                  notifications.map(notif => (
                    <div key={notif.id} className={`notification-item ${!notif.read ? 'unread' : ''}`}>
                      <div className="notif-icon-circle">
                        {getIcon(notif.type)}
                      </div>
                      <div className="notif-content">
                        <p className="notif-title">{notif.title}</p>
                        <p className="notif-msg">{notif.message}</p>
                        <span className="notif-time">
                          <Clock size={10} />
                          {formatTime(notif.timestamp)}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-notif">
                    <CheckCheck size={32} className="text-dim mb-10" />
                    <p>Aucune notification</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="user-profile">
          <div className="user-info no-tablet">
            <span className="user-name">{currentUser?.user_metadata?.full_name || currentUser?.email?.split('@')[0]}</span>
            <span className="user-role">Admin</span>
          </div>
          <div className="avatar">
            <User size={20} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
