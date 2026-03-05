import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Image, FileText, PenTool,
  BarChart3, LogOut, Shield, ChevronRight, History
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/upload/image', icon: Image, label: 'Image Verify' },
  { to: '/upload/printed', icon: FileText, label: 'Printed Doc' },
  { to: '/upload/handwritten', icon: PenTool, label: 'Handwritten' },
  { to: '/history', icon: History, label: 'History' },
];

const adminItems = [
  { to: '/admin', icon: BarChart3, label: 'Analytics' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="fixed left-0 top-0 h-full w-56 flex flex-col glass-card border-r border-cyan-500/10 z-50"
      style={{ borderRight: '1px solid rgba(0,229,255,0.1)' }}
    >
      {/* Logo */}
      <div className="p-4 border-b border-cyan-500/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #00E5FF22, #00E5FF44)', border: '1px solid #00E5FF44' }}>
            <Shield size={16} className="text-cyan-400" />
          </div>
          <div>
            <div className="font-display text-xs font-bold text-cyan-400 tracking-widest">DOCVERIFY</div>
            <div className="text-xs text-slate-500 font-mono">AI SYSTEM v1.0</div>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="p-3 mx-3 mt-3 rounded" style={{ background: 'rgba(0,229,255,0.04)', border: '1px solid rgba(0,229,255,0.08)' }}>
        <div className="text-xs text-slate-400">Logged in as</div>
        <div className="text-sm font-semibold text-slate-200 truncate">{user?.username}</div>
        <div className={`text-xs mt-0.5 ${user?.role === 'admin' ? 'text-yellow-400' : 'text-cyan-400'}`}>
          {user?.role?.toUpperCase()}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 mt-2">
        <div className="text-xs text-slate-600 uppercase tracking-widest font-mono px-2 mb-2">Navigation</div>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={15} />
            <span>{label}</span>
            <ChevronRight size={12} className="ml-auto opacity-40" />
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <>
            <div className="text-xs text-slate-600 uppercase tracking-widest font-mono px-2 mb-2 mt-4">Admin</div>
            {adminItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={15} />
                <span>{label}</span>
                <ChevronRight size={12} className="ml-auto opacity-40" />
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-cyan-500/10">
        <button onClick={handleLogout} className="sidebar-item w-full text-red-400/70 hover:text-red-400 hover:bg-red-500/10">
          <LogOut size={15} />
          <span>Logout</span>
        </button>
      </div>
    </motion.aside>
  );
}
