import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { motion } from 'framer-motion';

export default function DashboardLayout() {
  return (
    <div className="min-h-screen grid-bg" style={{ background: 'linear-gradient(135deg, #060D1F 0%, #0B1E3D 100%)' }}>
      <div className="scanline-overlay" />
      <Sidebar />
      <main className="ml-56 min-h-screen">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="p-8"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
