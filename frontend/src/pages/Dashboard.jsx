import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Image, FileText, PenTool, ArrowRight, Shield, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const cards = [
  {
    to: '/upload/image',
    icon: Image,
    title: 'Image Verification',
    desc: 'Detect forgery, splicing, and manipulation in image documents using CNN analysis.',
    color: '#00E5FF',
    badge: 'CNN MODEL',
  },
  {
    to: '/upload/printed',
    icon: FileText,
    title: 'Printed Document',
    desc: 'OCR extraction + NLP entity validation for official printed documents.',
    color: '#00E396',
    badge: 'OCR + NLP',
  },
  {
    to: '/upload/handwritten',
    icon: PenTool,
    title: 'Handwritten Document',
    desc: 'Specialized handwriting recognition with confidence-scored NLP validation.',
    color: '#FFC857',
    badge: 'HANDWRITING OCR',
  },
];

function StatCard({ icon: Icon, value, label, color }) {
  return (
    <motion.div
      whileHover={{ translateY: -3 }}
      className="glass-card rounded-xl p-5"
      style={{ border: `1px solid ${color}22` }}
    >
      <div className="flex items-center justify-between mb-3">
        <Icon size={18} style={{ color }} />
        <div className="text-xs font-mono px-2 py-0.5 rounded" style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}>
          LIVE
        </div>
      </div>
      <div className="font-display text-2xl font-bold text-white">{value}</div>
      <div className="text-xs text-slate-500 mt-1">{label}</div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <div className="text-xs font-mono text-slate-500 mb-1">WELCOME BACK</div>
        <h1 className="font-display text-2xl font-bold">
          <span className="text-white">VERIFICATION </span>
          <span className="text-gradient-cyan">DASHBOARD</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Authenticated as <span className="text-cyan-400 font-mono">{user?.username}</span>
          {' '} — {user?.role === 'admin' ? <span className="text-yellow-400">Admin Access</span> : 'Standard Access'}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard icon={CheckCircle} value="—" label="Verified Today" color="#00E396" />
        <StatCard icon={XCircle} value="—" label="Rejected Today" color="#FF4560" />
        <StatCard icon={Clock} value="—" label="Pending" color="#FFC857" />
      </div>

      <div className="cyber-divider" />

      {/* Verification type cards */}
      <div className="mb-6">
        <div className="font-display text-xs text-slate-500 tracking-widest mb-4">SELECT VERIFICATION TYPE</div>
        <div className="grid md:grid-cols-3 gap-5">
          {cards.map((c, i) => (
            <motion.div
              key={c.to}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ translateY: -5 }}
            >
              <Link to={c.to} className="block">
                <div className="glass-card rounded-xl p-6 h-full group cursor-pointer"
                  style={{ border: `1px solid ${c.color}15`, transition: 'all 0.3s ease' }}
                  onMouseEnter={e => e.currentTarget.style.border = `1px solid ${c.color}40`}
                  onMouseLeave={e => e.currentTarget.style.border = `1px solid ${c.color}15`}
                >
                  <div className="w-10 h-10 rounded-lg mb-4 flex items-center justify-center"
                    style={{ background: `${c.color}15`, border: `1px solid ${c.color}30` }}>
                    <c.icon size={20} style={{ color: c.color }} />
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <div className="font-display text-sm font-bold text-white">{c.title}</div>
                    <span className="text-xs font-mono px-1.5 py-0.5 rounded"
                      style={{ background: `${c.color}15`, color: c.color, fontSize: '0.6rem', letterSpacing: '0.05em' }}>
                      {c.badge}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed mb-4">{c.desc}</p>

                  <div className="flex items-center gap-1 text-xs font-mono mt-auto"
                    style={{ color: c.color }}>
                    VERIFY NOW <ArrowRight size={12} />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Info panel */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="glass-card rounded-xl p-5 flex items-center gap-4"
        style={{ border: '1px solid rgba(0,229,255,0.1)' }}
      >
        <Shield size={24} className="text-cyan-400 flex-shrink-0" />
        <div>
          <div className="font-display text-xs text-white font-bold tracking-wide mb-0.5">SYSTEM STATUS: OPERATIONAL</div>
          <div className="text-xs text-slate-400">
            All AI modules online — Tesseract OCR, spaCy NLP, CNN Forgery Detector, and Decision Engine are active.
          </div>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-green-400 font-mono">LIVE</span>
        </div>
      </motion.div>
    </div>
  );
}
