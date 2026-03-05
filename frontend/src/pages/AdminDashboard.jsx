import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { adminAPI } from '../services/api';
import { BarChart3, Users, CheckCircle, XCircle, FileStack, TrendingUp, Loader2 } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

function StatBlock({ icon: Icon, value, label, color, sub }) {
  return (
    <motion.div whileHover={{ translateY: -3 }} className="glass-card rounded-xl p-5"
      style={{ border: `1px solid ${color}20` }}>
      <div className="flex items-center justify-between mb-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
          <Icon size={16} style={{ color }} />
        </div>
        {sub && <span className="text-xs font-mono" style={{ color }}>{sub}</span>}
      </div>
      <div className="font-display text-2xl font-bold text-white">{value ?? '—'}</div>
      <div className="text-xs text-slate-500 mt-1">{label}</div>
    </motion.div>
  );
}

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#94a3b8', font: { size: 11 }, usePointStyle: true } },
    tooltip: {
      backgroundColor: '#0F2548',
      borderColor: 'rgba(0,229,255,0.2)',
      borderWidth: 1,
      titleColor: '#00E5FF',
      bodyColor: '#94a3b8',
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(0,229,255,0.05)' },
      ticks: { color: '#475569', font: { size: 10 } },
    },
    y: {
      grid: { color: 'rgba(0,229,255,0.05)' },
      ticks: { color: '#475569', font: { size: 10 } },
    },
  },
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminAPI.analytics(), adminAPI.documents()])
      .then(([a, d]) => {
        setData(a.data);
        setDocs(d.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={28} className="text-cyan-400 animate-spin" />
      </div>
    );
  }

  const monthly = data?.monthly_trend || [];
  const lineChartData = {
    labels: monthly.map(m => m.month),
    datasets: [
      {
        label: 'Verified',
        data: monthly.map(m => m.verified),
        borderColor: '#00E396',
        backgroundColor: 'rgba(0,227,150,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#00E396',
        pointRadius: 4,
      },
      {
        label: 'Rejected',
        data: monthly.map(m => m.rejected),
        borderColor: '#FF4560',
        backgroundColor: 'rgba(255,69,96,0.08)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#FF4560',
        pointRadius: 4,
      },
      {
        label: 'Total',
        data: monthly.map(m => m.total),
        borderColor: '#00E5FF',
        backgroundColor: 'rgba(0,229,255,0.05)',
        fill: false,
        tension: 0.4,
        borderDash: [4, 4],
        pointBackgroundColor: '#00E5FF',
        pointRadius: 3,
      },
    ],
  };

  const breakdown = data?.document_type_breakdown || {};
  const donutData = {
    labels: ['Image', 'Printed', 'Handwritten'],
    datasets: [{
      data: [breakdown.image || 0, breakdown.printed || 0, breakdown.handwritten || 0],
      backgroundColor: ['rgba(0,229,255,0.7)', 'rgba(0,227,150,0.7)', 'rgba(255,200,87,0.7)'],
      borderColor: ['#00E5FF', '#00E396', '#FFC857'],
      borderWidth: 1,
    }],
  };

  const verRate = data ? Math.round((data.verification_rate || 0) * 100) : 0;

  return (
    <div className="max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <div className="text-xs font-mono text-slate-500 mb-1">ADMINISTRATOR PANEL</div>
        <h1 className="font-display text-2xl font-bold">
          <span className="text-white">ANALYTICS </span>
          <span className="text-gradient-gold">COMMAND CENTER</span>
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatBlock icon={FileStack} value={data?.total_uploads} label="Total Uploads" color="#00E5FF" />
        <StatBlock icon={CheckCircle} value={data?.verified_count} label="Verified" color="#00E396"
          sub={`${verRate}%`} />
        <StatBlock icon={XCircle} value={data?.rejected_count} label="Rejected" color="#FF4560" />
        <StatBlock icon={TrendingUp} value={`${verRate}%`} label="Verification Rate" color="#FFC857" />
      </div>

      {/* Charts row */}
      <div className="grid md:grid-cols-3 gap-5 mb-8">
        {/* Line chart — 2/3 width */}
        <div className="md:col-span-2 glass-card rounded-xl p-5" style={{ border: '1px solid rgba(0,229,255,0.1)' }}>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={16} className="text-cyan-400" />
            <div className="font-display text-xs font-bold text-white tracking-wide">MONTHLY VERIFICATION TREND</div>
          </div>
          <div style={{ height: 220 }}>
            {monthly.length > 0
              ? <Line data={lineChartData} options={chartOptions} />
              : <div className="flex items-center justify-center h-full text-xs text-slate-600 font-mono">NO DATA YET</div>}
          </div>
        </div>

        {/* Donut chart */}
        <div className="glass-card rounded-xl p-5" style={{ border: '1px solid rgba(0,229,255,0.1)' }}>
          <div className="font-display text-xs font-bold text-white tracking-wide mb-4">DOCUMENT TYPES</div>
          <div style={{ height: 180 }}>
            <Doughnut data={donutData} options={{
              responsive: true, maintainAspectRatio: false,
              plugins: {
                legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 10 }, padding: 12 } },
                tooltip: { backgroundColor: '#0F2548', borderColor: 'rgba(0,229,255,0.2)', borderWidth: 1 },
              },
              cutout: '65%',
            }} />
          </div>
          <div className="text-center mt-2">
            <div className="font-display text-xs text-slate-500">{data?.total_uploads || 0} TOTAL</div>
          </div>
        </div>
      </div>

      {/* Documents table */}
      <div className="glass-card rounded-xl overflow-hidden" style={{ border: '1px solid rgba(0,229,255,0.1)' }}>
        <div className="px-5 py-4 border-b border-cyan-500/10 flex items-center gap-2">
          <FileStack size={16} className="text-cyan-400" />
          <div className="font-display text-xs font-bold text-white tracking-wide">RECENT DOCUMENTS</div>
          <span className="ml-auto text-xs text-slate-500 font-mono">{docs.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ background: 'rgba(0,229,255,0.04)', borderBottom: '1px solid rgba(0,229,255,0.08)' }}>
                {['ID', 'Filename', 'Type', 'Status', 'Score', 'Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-slate-500 font-mono tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {docs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-600 font-mono">NO DOCUMENTS YET</td>
                </tr>
              ) : docs.slice(0, 20).map((doc, i) => (
                <tr key={doc.id} style={{ borderBottom: '1px solid rgba(0,229,255,0.05)' }}
                  className="hover:bg-cyan-500/5 transition-colors">
                  <td className="px-4 py-3 font-mono text-slate-500">#{doc.id}</td>
                  <td className="px-4 py-3 text-slate-300 max-w-32 truncate">{doc.original_filename}</td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-cyan-400/70">{doc.document_type}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={
                      doc.status === 'verified' ? 'badge-verified' :
                      doc.status === 'rejected' ? 'badge-rejected' : 'badge-pending'
                    }>
                      {doc.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-400">
                    {doc.combined_score != null ? `${Math.round(doc.combined_score * 100)}%` : '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(doc.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
