import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle, XCircle, ArrowLeft, Shield, FileText,
  Cpu, Eye, AlertTriangle, Info, Home, RotateCcw
} from 'lucide-react';

// ─── Sub-components ───────────────────────────────────────────
function ScoreBar({ label, value, color }) {
  if (value === null || value === undefined) return null;
  const pct = Math.min(Math.round(value * 100), 100);
  return (
    <div>
      <div className="flex justify-between mb-1.5 text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono font-bold" style={{ color }}>{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full" style={{ background: `${color}18` }}>
        <motion.div
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${color}, ${color}88)`,
            boxShadow: `0 0 8px ${color}50`,
          }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

function EntityTag({ label, value }) {
  return (
    <div
      className="flex items-center gap-2 p-2 rounded"
      style={{ background: 'rgba(0,229,255,0.05)', border: '1px solid rgba(0,229,255,0.1)' }}
    >
      <span className="text-xs text-slate-500 font-mono w-24 flex-shrink-0 capitalize">
        {label.replace(/_/g, ' ')}
      </span>
      <span className="text-xs text-cyan-300 font-medium break-all">{String(value)}</span>
    </div>
  );
}

function ValidationRow({ field, passed }) {
  return (
    <div className="flex items-center gap-2 text-xs py-1 border-b border-slate-800/50">
      {passed
        ? <CheckCircle size={12} className="text-green-400 flex-shrink-0" />
        : <XCircle size={12} className="text-red-400 flex-shrink-0" />}
      <span className={passed ? 'text-slate-300' : 'text-slate-500'}>
        {field.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
      </span>
      <span className={`ml-auto font-mono text-xs ${passed ? 'text-green-400' : 'text-red-400'}`}>
        {passed ? 'PASS' : 'FAIL'}
      </span>
    </div>
  );
}

// ─── No-result fallback ───────────────────────────────────────
function NoResult({ navigate }) {
  return (
    <div className="max-w-md mx-auto text-center py-20">
      <div
        className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center"
        style={{ background: 'rgba(255,200,87,0.1)', border: '1px solid rgba(255,200,87,0.3)' }}
      >
        <AlertTriangle size={28} className="text-yellow-400" />
      </div>
      <div className="font-display text-lg font-bold text-white mb-2">No Result Data</div>
      <p className="text-sm text-slate-400 mb-6 leading-relaxed">
        This page requires a verification result to display. Please upload a document first.
        <br />
        <span className="text-xs text-slate-600 mt-2 block font-mono">
          (Don't refresh this page — results are passed via navigation state)
        </span>
      </p>
      <div className="flex gap-3 justify-center">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 px-4 py-2 rounded text-xs font-display tracking-widest"
          style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.3)', color: '#00E5FF' }}
        >
          <Home size={13} /> DASHBOARD
        </button>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 rounded text-xs font-display tracking-widest text-slate-400"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <RotateCcw size={13} /> GO BACK
        </button>
      </div>
    </div>
  );
}

// ─── Main result page ─────────────────────────────────────────
export default function ResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // Guard: no state passed (direct URL access or page refresh)
  if (!state?.result) {
    return <NoResult navigate={navigate} />;
  }

  const result = state.result;
  const type = state.type || 'unknown';

  // Guard: malformed result object
  if (typeof result.status === 'undefined') {
    return (
      <NoResult navigate={navigate} />
    );
  }

  const isVerified = result.status === 'verified';
  const statusColor = isVerified ? '#00E396' : '#FF4560';
  const combinedPct = Math.min(Math.round((result.combined_score ?? 0) * 100), 100);

  const hasEntities = result.extracted_entities &&
    Object.keys(result.extracted_entities).length > 0;
  const hasValidation = result.validation_results &&
    Object.keys(result.validation_results).length > 0;
  const hasIndicators = Array.isArray(result.forgery_indicators) &&
    result.forgery_indicators.length > 0;
  const hasRejections = Array.isArray(result.rejection_reasons) &&
    result.rejection_reasons.length > 0;

  return (
    <div className="max-w-3xl">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-xs text-slate-500 hover:text-cyan-400 transition-colors mb-6 font-mono"
      >
        <ArrowLeft size={14} /> BACK
      </button>

      {/* ── VERDICT HERO ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-8 mb-6 text-center"
        style={{
          border: `1px solid ${statusColor}30`,
          boxShadow: `0 0 40px ${statusColor}10`,
        }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="w-20 h-20 rounded-full mx-auto mb-5 flex items-center justify-center"
          style={{
            background: `${statusColor}15`,
            border: `2px solid ${statusColor}40`,
            boxShadow: `0 0 30px ${statusColor}30`,
          }}
        >
          {isVerified
            ? <CheckCircle size={36} style={{ color: statusColor }} />
            : <XCircle size={36} style={{ color: statusColor }} />}
        </motion.div>

        {/* Type badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono mb-3"
          style={{ background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.15)', color: '#00E5FF66' }}>
          {type.toUpperCase()} DOCUMENT
        </div>

        <div className="font-display text-xs tracking-widest text-slate-400 mb-1">VERIFICATION VERDICT</div>
        <div className="font-display text-3xl font-black mb-3" style={{ color: statusColor }}>
          {result.status.toUpperCase()}
        </div>
        <div className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
          {result.decision_reason || 'No reason provided.'}
        </div>

        {/* Combined score pill */}
        <div
          className="mt-6 inline-flex items-center gap-3 px-6 py-3 rounded-full"
          style={{
            background: `${statusColor}10`,
            border: `1px solid ${statusColor}30`,
          }}
        >
          <Shield size={18} style={{ color: statusColor }} />
          <span className="font-display text-xl font-bold" style={{ color: statusColor }}>
            {combinedPct}%
          </span>
          <span className="text-xs text-slate-400">Combined Score</span>
        </div>

        {/* Rejection reasons inline */}
        {hasRejections && (
          <div className="mt-5 text-left max-w-md mx-auto space-y-1">
            {result.rejection_reasons.map((r, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-red-300">
                <XCircle size={11} className="text-red-400 flex-shrink-0 mt-0.5" />
                {r}
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* ── DETAIL GRID ── */}
      <div className="grid md:grid-cols-2 gap-5">

        {/* Confidence scores */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-card rounded-xl p-5"
          style={{ border: '1px solid rgba(0,229,255,0.1)' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Cpu size={16} className="text-cyan-400" />
            <div className="font-display text-xs font-bold text-white tracking-wide">CONFIDENCE SCORES</div>
          </div>
          <div className="space-y-4">
            <ScoreBar label="Combined Score" value={result.combined_score} color={statusColor} />
            <ScoreBar label="Image Authenticity" value={result.image_confidence_score} color="#00E5FF" />
            <ScoreBar label="NLP Validation" value={result.nlp_confidence_score} color="#00E396" />
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/50 text-xs text-slate-600 font-mono">
            Doc #{result.document_id} · {result.processing_time_ms ?? '?'}ms
          </div>
        </motion.div>

        {/* Extracted entities */}
        {hasEntities && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card rounded-xl p-5"
            style={{ border: '1px solid rgba(0,229,255,0.1)' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <FileText size={16} className="text-cyan-400" />
              <div className="font-display text-xs font-bold text-white tracking-wide">EXTRACTED ENTITIES</div>
            </div>
            <div className="space-y-2">
              {Object.entries(result.extracted_entities).map(([k, v]) => (
                <EntityTag key={k} label={k} value={v} />
              ))}
            </div>
          </motion.div>
        )}

        {/* Field validation */}
        {hasValidation && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
            className="glass-card rounded-xl p-5"
            style={{ border: '1px solid rgba(0,229,255,0.1)' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Eye size={16} className="text-cyan-400" />
              <div className="font-display text-xs font-bold text-white tracking-wide">FIELD VALIDATION</div>
            </div>
            <div>
              {Object.entries(result.validation_results).map(([field, passed]) => (
                <ValidationRow key={field} field={field} passed={Boolean(passed)} />
              ))}
            </div>
          </motion.div>
        )}

        {/* Forgery indicators */}
        {hasIndicators && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card rounded-xl p-5"
            style={{ border: '1px solid rgba(255,200,87,0.15)' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={16} className="text-yellow-400" />
              <div className="font-display text-xs font-bold text-white tracking-wide">ANOMALY REPORT</div>
            </div>
            <div className="space-y-2">
              {result.forgery_indicators.map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 text-xs text-slate-400 py-1 border-b border-yellow-500/10"
                >
                  <span className="text-yellow-500 mt-0.5 flex-shrink-0">▸</span>
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* OCR extracted text */}
      {result.extracted_text && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="glass-card rounded-xl p-5 mt-5"
          style={{ border: '1px solid rgba(0,229,255,0.1)' }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Info size={16} className="text-cyan-400" />
            <div className="font-display text-xs font-bold text-white tracking-wide">OCR EXTRACTED TEXT</div>
          </div>
          <pre
            className="text-xs text-slate-400 font-mono whitespace-pre-wrap leading-relaxed p-3 rounded overflow-x-auto"
            style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(0,229,255,0.08)' }}
          >
            {result.extracted_text}
          </pre>
        </motion.div>
      )}

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55 }}
        className="flex gap-3 mt-6"
      >
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2.5 rounded text-xs font-display tracking-widest"
          style={{
            background: 'rgba(0,229,255,0.08)',
            border: '1px solid rgba(0,229,255,0.2)',
            color: '#00E5FF',
          }}
        >
          <RotateCcw size={13} /> VERIFY ANOTHER
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 px-4 py-2.5 rounded text-xs font-display tracking-widest text-slate-400"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <Home size={13} /> DASHBOARD
        </button>
      </motion.div>
    </div>
  );
}
