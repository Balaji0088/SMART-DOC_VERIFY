import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Upload, X, Image, FileText, PenTool, Loader2,
  CheckCircle, AlertTriangle, Shield, RefreshCw, WifiOff
} from 'lucide-react';
import { verifyAPI } from '../services/api';
import toast from 'react-hot-toast';

// ─── Per-type configuration ───────────────────────────────────
const CONFIG = {
  image: {
    icon: Image,
    title: 'Image Verification',
    subtitle: 'CNN Forgery Detection',
    color: '#00E5FF',
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.tiff', '.bmp', '.webp'] },
    apiCall: verifyAPI.image,
    hint: 'Upload any image document to detect forgery, splicing, or pixel manipulation.',
  },
  printed: {
    icon: FileText,
    title: 'Printed Document',
    subtitle: 'OCR + NLP Validation',
    color: '#00E396',
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.tiff'], 'application/pdf': ['.pdf'] },
    apiCall: verifyAPI.printed,
    hint: 'Upload a scanned printed document. The AI will extract and validate Name, Date, and ID fields.',
  },
  handwritten: {
    icon: PenTool,
    title: 'Handwritten Document',
    subtitle: 'Handwriting OCR + NLP',
    color: '#FFC857',
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.tiff', '.bmp'] },
    apiCall: verifyAPI.handwritten,
    hint: 'Upload a photo of handwritten content. Specialized OCR handles cursive and print handwriting.',
  },
};

// ─── Parse any Axios error into a readable string ─────────────
function parseError(err) {
  if (!err.response) {
    return 'Cannot reach backend — make sure FastAPI is running on http://localhost:8000';
  }
  const d = err.response.data;
  if (typeof d?.detail === 'string') return d.detail;
  if (Array.isArray(d?.detail)) return d.detail.map(e => e.msg).join(', ');
  return `Server error ${err.response.status}`;
}

// ─── Processing animation ─────────────────────────────────────
function ProcessingAnimation({ color, progress }) {
  return (
    <div className="text-center py-10">
      <div className="relative w-24 h-24 mx-auto mb-6">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="absolute inset-0 rounded-full border"
            style={{ borderColor: color + '40' }}
            animate={{ scale: [1, 1.5 + i * 0.3, 1], opacity: [0.8, 0, 0.8] }}
            transition={{ duration: 2, delay: i * 0.5, repeat: Infinity }}
          />
        ))}
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 size={32} style={{ color }} className="animate-spin" />
        </div>
      </div>
      <div className="font-display text-sm font-bold text-white tracking-widest mb-1">
        ANALYZING DOCUMENT
      </div>
      <div className="text-xs text-slate-400 font-mono mb-6">
        Running AI verification pipeline...
      </div>
      {/* Progress bar */}
      <div className="mx-8">
        <div className="flex justify-between text-xs font-mono mb-1" style={{ color }}>
          <span>Processing</span>
          <span>{progress}%</span>
        </div>
        <div className="h-1.5 rounded-full" style={{ background: `${color}18` }}>
          <motion.div
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, ${color}, ${color}aa)`,
              boxShadow: `0 0 8px ${color}60`,
            }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
      </div>
    </div>
  );
}

// ─── Error card ───────────────────────────────────────────────
function ErrorCard({ message, color, onRetry }) {
  const isNetwork = message.includes('backend') || message.includes('Network') || message.includes('CORS');
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card rounded-xl p-6 text-center"
      style={{ border: '1px solid rgba(255,69,96,0.3)' }}
    >
      <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center"
        style={{ background: 'rgba(255,69,96,0.1)', border: '1px solid rgba(255,69,96,0.3)' }}>
        {isNetwork
          ? <WifiOff size={24} className="text-red-400" />
          : <AlertTriangle size={24} className="text-red-400" />}
      </div>
      <div className="font-display text-sm font-bold text-red-400 tracking-wide mb-2">
        {isNetwork ? 'CONNECTION FAILED' : 'VERIFICATION ERROR'}
      </div>
      <div className="text-xs text-slate-400 mb-1 leading-relaxed max-w-xs mx-auto">{message}</div>
      {isNetwork && (
        <div className="text-xs font-mono text-slate-600 mb-4 mt-2 p-2 rounded"
          style={{ background: 'rgba(0,0,0,0.3)' }}>
          cd backend &amp;&amp; uvicorn app.main:app --reload
        </div>
      )}
      <button
        onClick={onRetry}
        className="flex items-center gap-2 mx-auto px-4 py-2 rounded text-xs font-display tracking-widest"
        style={{ background: `${color}15`, border: `1px solid ${color}30`, color }}
      >
        <RefreshCw size={12} /> TRY AGAIN
      </button>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────
export default function UploadPage({ type }) {
  const config = CONFIG[type];
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'error'
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  // Animate progress while loading (simulate backend processing phases)
  useEffect(() => {
    if (status !== 'loading') return;
    const phases = [
      { target: 25, delay: 300 },
      { target: 55, delay: 1200 },
      { target: 75, delay: 2500 },
      { target: 90, delay: 4000 },
    ];
    const timers = phases.map(({ target, delay }) =>
      setTimeout(() => setProgress(p => Math.max(p, target)), delay)
    );
    return () => timers.forEach(clearTimeout);
  }, [status]);

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected?.length > 0) {
      toast.error('File type not supported for this verification mode');
      return;
    }
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setStatus('idle');
    setErrorMsg('');
    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(f);
    } else {
      setPreview(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: config.accept,
    maxFiles: 1,
  });

  const handleVerify = async () => {
    if (!file) return;
    setStatus('loading');
    setProgress(10);
    setErrorMsg('');

    try {
      const onUploadProgress = (e) => {
        if (e.total) {
          const uploadPct = Math.round((e.loaded / e.total) * 30);
          setProgress(10 + uploadPct); // upload = 10–40%
        }
      };

      const res = await config.apiCall(file, onUploadProgress);

      // Validate we got the expected shape back
      const result = res?.data;
      if (!result || typeof result.status === 'undefined') {
        throw new Error('Unexpected response from server — missing status field');
      }

      setProgress(100);
      toast.success('Verification complete');

      // Short pause so user sees 100%
      await new Promise(r => setTimeout(r, 400));

      navigate('/result', { state: { result, type } });
    } catch (err) {
      console.error('[UploadPage] verification error:', err);
      const msg = parseError(err);
      setErrorMsg(msg);
      setStatus('error');
      setProgress(0);
      toast.error(msg.length > 60 ? msg.slice(0, 57) + '...' : msg);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setStatus('idle');
    setProgress(0);
    setErrorMsg('');
  };

  const Icon = config.icon;

  return (
    <div className="max-w-2xl">
      {/* Page header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: `${config.color}15`, border: `1px solid ${config.color}30` }}>
            <Icon size={18} style={{ color: config.color }} />
          </div>
          <div>
            <div className="font-display text-xs tracking-widest" style={{ color: config.color }}>
              {config.subtitle}
            </div>
            <h1 className="font-display text-xl font-bold text-white">{config.title}</h1>
          </div>
        </div>
        <p className="text-sm text-slate-400">{config.hint}</p>
      </div>

      {/* State machine rendering */}
      <AnimatePresence mode="wait">

        {/* ── LOADING ── */}
        {status === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card rounded-xl"
            style={{ border: `1px solid ${config.color}30` }}
          >
            <ProcessingAnimation color={config.color} progress={progress} />
          </motion.div>
        )}

        {/* ── ERROR ── */}
        {status === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <ErrorCard message={errorMsg} color={config.color} onRetry={handleReset} />
          </motion.div>
        )}

        {/* ── IDLE: upload zone ── */}
        {status === 'idle' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {/* Drop zone */}
            <div
              {...getRootProps()}
              className={`glass-card rounded-xl p-8 cursor-pointer transition-all duration-300 text-center ${isDragActive ? 'scale-[1.02]' : ''}`}
              style={{
                border: isDragActive
                  ? `2px dashed ${config.color}`
                  : `2px dashed ${config.color}30`,
                boxShadow: isDragActive ? `0 0 30px ${config.color}20` : 'none',
              }}
            >
              <input {...getInputProps()} />

              {/* Image preview */}
              {preview ? (
                <div className="relative inline-block">
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded-lg object-contain mb-4"
                  />
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleReset(); }}
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500/80 flex items-center justify-center hover:bg-red-500 transition-colors"
                  >
                    <X size={12} className="text-white" />
                  </button>
                </div>
              ) : (
                <div className="py-6">
                  <div
                    className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                    style={{
                      background: `${config.color}10`,
                      border: `1px solid ${config.color}25`,
                    }}
                  >
                    <Upload size={28} style={{ color: config.color }} />
                  </div>
                  <div className="font-display text-sm font-bold text-white mb-1">
                    {isDragActive ? 'DROP IT HERE' : 'DRAG & DROP FILE'}
                  </div>
                  <div className="text-xs text-slate-500">or click to browse</div>
                </div>
              )}

              {/* File info pill */}
              {file && (
                <div
                  className="mt-3 p-3 rounded-lg text-left flex items-center gap-3"
                  style={{
                    background: `${config.color}08`,
                    border: `1px solid ${config.color}20`,
                  }}
                >
                  <CheckCircle size={14} style={{ color: config.color }} />
                  <div>
                    <div className="text-xs text-white font-medium">{file.name}</div>
                    <div className="text-xs text-slate-500">
                      {(file.size / 1024).toFixed(1)} KB · {file.type || 'unknown type'}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Verify button — only shown when file selected */}
            {file && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4"
              >
                <button
                  type="button"
                  onClick={handleVerify}
                  className="w-full py-3 text-sm flex items-center justify-center gap-2 rounded font-display font-bold tracking-widest transition-all"
                  style={{
                    background: `linear-gradient(135deg, ${config.color}, ${config.color}bb)`,
                    color: '#060D1F',
                    boxShadow: `0 0 20px ${config.color}40`,
                  }}
                  onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.1)'}
                  onMouseLeave={e => e.currentTarget.style.filter = 'none'}
                >
                  <Shield size={16} />
                  RUN VERIFICATION
                </button>
              </motion.div>
            )}

            {/* Disclaimer */}
            <div
              className="mt-4 p-3 rounded-lg flex items-start gap-2 text-xs text-slate-500"
              style={{
                background: 'rgba(255,200,87,0.05)',
                border: '1px solid rgba(255,200,87,0.1)',
              }}
            >
              <AlertTriangle size={13} className="text-yellow-500 mt-0.5 flex-shrink-0" />
              Files are processed locally by your FastAPI backend. Max size: 10MB.
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
