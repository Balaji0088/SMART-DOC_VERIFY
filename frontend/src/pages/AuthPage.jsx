import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, EyeOff, Loader2, User, Mail, Lock, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import CyberBackground from '../components/CyberBackground';
import toast from 'react-hot-toast';

function InputField({ label, icon: Icon, type = 'text', value, onChange, placeholder, error }) {
  const [show, setShow] = useState(false);
  const isPass = type === 'password';
  return (
    <div className="space-y-1">
      <label className="text-xs text-slate-400 font-mono tracking-wide">{label}</label>
      <div className="relative">
        <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400/50" />
        <input
          type={isPass && !show ? 'password' : 'text'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`input-cyber pl-9 ${isPass ? 'pr-10' : ''} ${error ? 'border-red-500/50' : ''}`}
        />
        {isPass && (
          <button type="button" onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-400 transition-colors">
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        )}
      </div>
      {error && <div className="text-xs text-red-400 flex items-center gap-1 mt-1"><AlertCircle size={11} />{error}</div>}
    </div>
  );
}

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', full_name: '', password: '' });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    setErrors(prev => ({ ...prev, [key]: '' }));
    setGlobalError('');
  };

  const validate = () => {
    const e = {};
    if (!form.username.trim()) e.username = 'Username is required';
    else if (form.username.trim().length < 3) e.username = 'At least 3 characters';
    else if (!/^[a-zA-Z0-9_.\-]+$/.test(form.username.trim()))
      e.username = 'Only letters, numbers, underscores, dots, hyphens';

    if (mode === 'register') {
      if (!form.email.trim()) e.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email format';
      if (!form.full_name.trim()) e.full_name = 'Full name is required';
    }
    if (!form.password) e.password = 'Password is required';
    else if (mode === 'register' && form.password.length < 8)
      e.password = 'Minimum 8 characters required';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    setGlobalError('');

    if (mode === 'login') {
      const res = await login(form.username.trim(), form.password);
      if (res.success) {
        toast.success('Access granted');
        navigate(res.user?.role === 'admin' ? '/admin' : '/dashboard');
      } else {
        setGlobalError(res.error);
        toast.error(res.error);
      }
    } else {
      // Register then auto-login
      const res = await register({
        username: form.username.trim(),
        email: form.email.trim(),
        full_name: form.full_name.trim(),
        password: form.password,
      });

      if (res.success) {
        toast.success('Account created! Logging you in...');
        // Auto-login immediately after registration
        const loginRes = await login(form.username.trim(), form.password);
        if (loginRes.success) {
          navigate('/dashboard');
        } else {
          toast.success('Account created. Please log in.');
          setMode('login');
          setForm(f => ({ ...f, password: '' }));
        }
      } else {
        // Show the exact server error
        const errMsg = typeof res.error === 'string'
          ? res.error
          : JSON.stringify(res.error);
        setGlobalError(errMsg);
        toast.error(errMsg);
      }
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSubmit();
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #060D1F 0%, #0B1E3D 100%)' }}>
      <CyberBackground intensity={0.7} />
      <div className="scanline-overlay" />
      <div className="absolute inset-0 grid-bg opacity-40" />

      {/* Back link */}
      <Link to="/" className="absolute top-6 left-6 z-10 flex items-center gap-2 text-xs text-slate-500 hover:text-cyan-400 transition-colors font-mono">
        <ArrowLeft size={14} /> RETURN TO HOME
      </Link>

      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-10"
        style={{ background: 'radial-gradient(ellipse, #00E5FF, transparent)', filter: 'blur(60px)' }} />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <div className="glass-card rounded-2xl p-8" style={{ border: '1px solid rgba(0,229,255,0.15)' }}>
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-xl mx-auto mb-4 flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, rgba(0,229,255,0.15), rgba(0,229,255,0.05))', border: '1px solid rgba(0,229,255,0.3)' }}>
              <Shield size={24} className="text-cyan-400" />
            </div>
            <div className="font-display text-xs font-bold text-cyan-400 tracking-widest mb-1">DOCVERIFY AI</div>
            <h1 className="font-display text-xl font-bold text-white">
              {mode === 'login' ? 'SYSTEM ACCESS' : 'CREATE ACCOUNT'}
            </h1>
          </div>

          {/* Tab switch */}
          <div className="flex rounded-lg overflow-hidden mb-6" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(0,229,255,0.1)' }}>
            {['login', 'register'].map(m => (
              <button key={m} onClick={() => { setMode(m); setErrors({}); setGlobalError(''); }}
                className={`flex-1 py-2.5 text-xs font-display font-bold tracking-widest transition-all ${mode === m ? 'text-navy-900' : 'text-slate-500 hover:text-slate-300'}`}
                style={mode === m ? { background: 'linear-gradient(135deg, #00E5FF, #0099CC)', color: '#060D1F' } : {}}>
                {m === 'login' ? 'LOGIN' : 'REGISTER'}
              </button>
            ))}
          </div>

          {/* Global error banner */}
          {globalError && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-lg flex items-start gap-2 text-xs text-red-300"
              style={{ background: 'rgba(255,69,96,0.1)', border: '1px solid rgba(255,69,96,0.3)' }}>
              <AlertCircle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
              <span>{globalError}</span>
            </motion.div>
          )}

          {/* Form */}
          <div className="space-y-4" onKeyDown={handleKeyDown}>
            <InputField label="Username" icon={User} value={form.username} onChange={set('username')}
              placeholder="e.g. john_doe" error={errors.username} />

            <AnimatePresence>
              {mode === 'register' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden">
                  <InputField label="Full Name" icon={User} value={form.full_name} onChange={set('full_name')}
                    placeholder="Your full name" error={errors.full_name} />
                  <InputField label="Email Address" icon={Mail} value={form.email} onChange={set('email')}
                    placeholder="your@email.com" error={errors.email} />
                </motion.div>
              )}
            </AnimatePresence>

            <InputField label="Password" icon={Lock} type="password" value={form.password} onChange={set('password')}
              placeholder="Min. 8 characters" error={errors.password} />
          </div>

          {/* Demo credentials hint */}
          {mode === 'login' && (
            <div className="mt-3 p-2.5 rounded text-xs font-mono text-slate-500"
              style={{ background: 'rgba(0,229,255,0.04)', border: '1px solid rgba(0,229,255,0.08)' }}>
              Demo admin: <span className="text-cyan-400">admin</span> / <span className="text-cyan-400">Admin@1234</span>
            </div>
          )}

          {/* Register hint */}
          {mode === 'register' && (
            <div className="mt-3 p-2.5 rounded text-xs text-slate-500"
              style={{ background: 'rgba(0,229,255,0.04)', border: '1px solid rgba(0,229,255,0.08)' }}>
              Username: letters, numbers, <span className="text-cyan-400">_</span> <span className="text-cyan-400">.</span> <span className="text-cyan-400">-</span> only (no spaces)
            </div>
          )}

          {/* Submit */}
          <motion.button
            onClick={handleSubmit}
            disabled={loading}
            whileTap={{ scale: 0.97 }}
            className="btn-solid w-full mt-6 py-3 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            {mode === 'login' ? 'AUTHENTICATE' : 'CREATE ACCOUNT'}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
