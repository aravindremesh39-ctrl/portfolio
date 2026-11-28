import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, User, ShieldCheck, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('adminPassword123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const fillDefaultCredentials = () => {
    setUsername('admin');
    setPassword('adminPassword123!');
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col justify-between p-6 relative overflow-hidden font-poppins selection:bg-[#FF7A00] selection:text-white">
      {/* Background Radial Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FF7A00]/10 rounded-full blur-[160px] pointer-events-none" />

      {/* Top Header */}
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white/60 hover:text-[#FF7A00] transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Portfolio</span>
        </Link>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono uppercase tracking-widest text-white/50">
          <ShieldCheck size={12} className="text-[#FF7A00]" />
          <span>Secure Admin Portal</span>
        </div>
      </div>

      {/* Login Card */}
      <div className="max-w-md w-full mx-auto my-auto z-10">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-card p-8 sm:p-10 rounded-3xl border border-white/10 shadow-2xl relative"
        >
          {/* Brand Logo & Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF7A00] to-[#C95F00] flex items-center justify-center font-bebas text-3xl text-white tracking-widest shadow-orange-glow mb-4">
              AR
            </div>
            <h1 className="font-bebas text-4xl text-white tracking-wide">
              ADMIN DASHBOARD
            </h1>
            <p className="text-xs text-white/50 max-w-xs mt-1">
              Sign in to manage and customize your portfolio content, projects, and design.
            </p>
          </div>

          {/* Quick Credential Badge Helper */}
          <div
            onClick={fillDefaultCredentials}
            className="mb-6 p-3.5 rounded-2xl bg-[#FF7A00]/10 border border-[#FF7A00]/30 cursor-pointer hover:bg-[#FF7A00]/15 transition-all text-left"
          >
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#FF7A00] uppercase tracking-wider mb-1">
              <span>Default Credentials (Click to Autofill)</span>
              <span>🔑</span>
            </div>
            <p className="text-[11px] text-white/70 font-mono">
              Username: <strong className="text-white">admin</strong> • Password: <strong className="text-white">adminPassword123!</strong>
            </p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2.5"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                Username
              </label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-[#FF7A00] focus:ring-1 focus:ring-[#FF7A00] text-sm transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-[#FF7A00] focus:ring-1 focus:ring-[#FF7A00] text-sm transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-4 rounded-xl bg-[#FF7A00] text-white font-bebas text-xl tracking-widest hover:bg-[#FF8A1F] transition-all shadow-orange-glow flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <>
                  <span>SIGN IN TO DASHBOARD</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-white/30 uppercase tracking-widest font-mono z-10">
        © 2026 Aravind Ramesh Portfolio CMS • All Rights Reserved
      </div>
    </div>
  );
};

export default LoginPage;
