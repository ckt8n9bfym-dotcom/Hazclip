import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Lock,
  Sparkles,
  ShieldCheck,
  Film,
  CheckCircle,
  LogOut,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'signup' | 'profile';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
}) => {
  const { user, isAuthenticated, login, signup, demoLogin, logout } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup' | 'profile'>(
    isAuthenticated ? 'profile' : initialMode
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (mode === 'signup') {
        const res = await signup(name, email, password);
        if (res.success) {
          onClose();
        } else {
          setError(res.error || 'Failed to sign up');
        }
      } else if (mode === 'login') {
        const res = await login(email, password);
        if (res.success) {
          onClose();
        } else {
          setError(res.error || 'Invalid email or password');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSignIn = () => {
    demoLogin();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-7 shadow-2xl shadow-purple-950/50">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          aria-label="Close authentication modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* LOGGED IN PROFILE VIEW */}
        {mode === 'profile' && user ? (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full overflow-hidden border-2 border-purple-500/50 bg-zinc-800">
                <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">{user.name}</h3>
                <p className="text-xs text-zinc-400">{user.email}</p>
              </div>
            </div>

            {/* Account statistics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
                <span className="text-[11px] font-medium text-zinc-400">Total Clean Exports</span>
                <div className="mt-1 text-2xl font-black text-white">{user.totalExports}</div>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="h-3 w-3" />
                  0 Watermarks
                </span>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
                <span className="text-[11px] font-medium text-zinc-400">Repurposed Footage</span>
                <div className="mt-1 text-2xl font-black text-white">{user.watermarkFreeMinutes}m</div>
                <span className="text-[10px] text-purple-400 mt-0.5 block">Saved vs Opus Clip</span>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle className="h-4 w-4 flex-shrink-0 text-emerald-400" />
              <span>Free Lifetime Pro Tier Activated • Unlimited 4K Slices</span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                onClick={() => {
                  logout();
                  setMode('login');
                }}
                className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out</span>
              </button>

              <button
                onClick={onClose}
                className="rounded-xl bg-purple-600 px-5 py-2 text-xs font-bold text-white hover:bg-purple-500 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* LOGIN OR SIGNUP VIEW */
          <div className="space-y-5">
            <div className="text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 mb-3">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-black text-white tracking-tight">
                {mode === 'signup' ? 'Create Your Free Account' : 'Welcome to ClipFlow AI'}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Save uploaded footage, sync custom 9:16 vertical edits & export watermark-free
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Display Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Hormozi"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="creator@yourchannel.com"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-purple-600/25 hover:from-purple-500 hover:to-indigo-500 transition-all disabled:opacity-50"
              >
                <span>{mode === 'signup' ? 'Create Free Account' : 'Sign In'}</span>
              </button>
            </form>

            <div className="relative my-4 flex items-center">
              <div className="flex-grow border-t border-zinc-800" />
              <span className="flex-shrink mx-3 text-[10px] font-semibold text-zinc-500 uppercase">
                Or Instant Testing
              </span>
              <div className="flex-grow border-t border-zinc-800" />
            </div>

            {/* Quick 1-click Demo Creator Login */}
            <button
              onClick={handleDemoSignIn}
              type="button"
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              <Zap className="h-3.5 w-3.5 text-yellow-400" />
              <span>Continue as Demo Creator</span>
            </button>

            {/* Switch Mode Toggle */}
            <div className="text-center pt-2">
              {mode === 'login' ? (
                <p className="text-xs text-zinc-400">
                  Don't have an account?{' '}
                  <button
                    onClick={() => {
                      setMode('signup');
                      setError('');
                    }}
                    className="font-bold text-purple-400 hover:underline"
                  >
                    Sign Up Free
                  </button>
                </p>
              ) : (
                <p className="text-xs text-zinc-400">
                  Already have an account?{' '}
                  <button
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className="font-bold text-purple-400 hover:underline"
                  >
                    Log In
                  </button>
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
