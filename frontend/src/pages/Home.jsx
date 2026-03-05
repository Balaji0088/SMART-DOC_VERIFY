import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import CyberBackground from '../components/CyberBackground';
import { Shield, Cpu, Eye, FileCheck, ArrowRight, Zap } from 'lucide-react';

const features = [
  { icon: Eye, title: 'Forgery Detection', desc: 'CNN-powered analysis detects pixel manipulation, splicing, and copy-move attacks in milliseconds.' },
  { icon: Cpu, title: 'OCR Intelligence', desc: 'Tesseract-backed extraction with multi-language support and noise-resilient preprocessing pipelines.' },
  { icon: FileCheck, title: 'NLP Validation', desc: 'spaCy entity recognition identifies names, dates, and IDs — validating against document standards.' },
  { icon: Zap, title: 'Decision Engine', desc: 'Weighted fusion scoring combines image and text confidence into a unified VERIFIED/REJECTED verdict.' },
];

const stats = [
  { value: '99.2%', label: 'Detection Accuracy' },
  { value: '<200ms', label: 'Processing Time' },
  { value: '3', label: 'Document Types' },
  { value: 'AES-256', label: 'Data Encryption' },
];

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #060D1F 0%, #0B1E3D 60%, #060D1F 100%)' }}>
      <CyberBackground intensity={1.2} />
      <div className="scanline-overlay" />

      {/* Grid background */}
      <div className="absolute inset-0 grid-bg opacity-60" />

      {/* Radial glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full opacity-20"
        style={{ background: 'radial-gradient(ellipse, #00E5FF 0%, transparent 70%)', filter: 'blur(40px)' }} />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-cyan-500/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #00E5FF22, #00E5FF44)', border: '1px solid #00E5FF44' }}>
            <Shield size={18} className="text-cyan-400" />
          </div>
          <span className="font-display text-sm font-bold tracking-widest text-cyan-400">DOCVERIFY AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login">
            <button className="btn-neon text-xs px-5 py-2">Login</button>
          </Link>
          <Link to="/register">
            <button className="btn-solid text-xs px-5 py-2">Get Access</button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 text-center px-8 pt-24 pb-20">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 text-xs font-mono"
            style={{ background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.2)', color: '#00E5FF' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            SYSTEM ONLINE — AI VERIFICATION ACTIVE
          </div>

          <h1 className="font-display font-black text-5xl md:text-6xl lg:text-7xl mb-6 leading-tight">
            <span className="text-white">SMART</span>{' '}
            <span className="text-gradient-cyan">DOCUMENT</span>
            <br />
            <span className="text-white">VERIFICATION</span>
          </h1>

          <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Military-grade document authentication combining CNN forgery detection,
            Tesseract OCR, and spaCy NLP — delivering verdicts in under 200ms.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/register">
              <motion.button
                className="btn-solid flex items-center gap-2 text-sm px-8 py-3"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
              >
                Start Verifying <ArrowRight size={16} />
              </motion.button>
            </Link>
            <Link to="/login">
              <motion.button
                className="btn-neon flex items-center gap-2 text-sm px-8 py-3"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
              >
                Sign In
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Floating badge */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-block mt-16"
        >
          <div className="glass-card px-8 py-4 rounded-xl inline-flex items-center gap-4"
            style={{ border: '1px solid rgba(0,229,255,0.2)', boxShadow: '0 0 30px rgba(0,229,255,0.1)' }}>
            <Shield size={28} className="text-cyan-400" />
            <div className="text-left">
              <div className="font-display text-xs text-cyan-400 tracking-widest">AI CYBER AUTHORITY</div>
              <div className="text-white font-semibold text-sm">Document Intelligence Portal</div>
            </div>
            <div className="w-px h-8 bg-cyan-500/20" />
            <div className="text-right">
              <div className="text-xs text-slate-500">Powered by</div>
              <div className="text-xs text-cyan-400 font-mono">TESSERACT + SPACY + CNN</div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="relative z-10 px-8 py-8">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 + 0.5 }}
              className="glass-card rounded-lg p-4 text-center"
            >
              <div className="font-display text-2xl font-bold text-gradient-cyan">{s.value}</div>
              <div className="text-xs text-slate-500 mt-1 tracking-wide">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-8 py-16">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="font-display text-xs text-cyan-400 tracking-widest mb-3">CORE CAPABILITIES</div>
            <h2 className="font-display text-3xl font-bold text-white">Verification Intelligence Stack</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 + 0.8 }}
                className="glass-card glass-card-hover rounded-xl p-6 flex gap-4"
              >
                <div className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center"
                  style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.2)' }}>
                  <f.icon size={18} className="text-cyan-400" />
                </div>
                <div>
                  <div className="font-display text-xs font-bold text-white tracking-wide mb-1">{f.title}</div>
                  <div className="text-sm text-slate-400 leading-relaxed">{f.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-cyan-500/10 px-8 py-6 text-center">
        <div className="text-xs text-slate-600 font-mono">
          DOCVERIFY AI SYSTEM v1.0 — SMART DOCUMENT VERIFICATION & INTELLIGENCE
        </div>
      </footer>
    </div>
  );
}
