import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Mail, Lock, ArrowLeft, Loader2, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { CursorRing } from './CursorRing';

interface SignInProps {
  onBack: () => void;
  onSignIn: (user: { name: string; email: string }) => void;
}

export function SignIn({ onBack, onSignIn }: SignInProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (!isLogin && !name) {
      toast.error('Please enter your full name');
      return;
    }
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    setIsLoading(false);
    const userName = isLogin ? name || email.split('@')[0] : name;
    onSignIn({ name: userName, email });
  };

  const handleQuickDemoSignIn = () => {
    onSignIn({ name: 'Alex Mercer', email: 'alex.mercer@slideai.studio' });
  };

  const handleGoogleSuccess = (credentialResponse: any) => {
    try {
      const decoded: any = jwtDecode(credentialResponse.credential);
      onSignIn({ name: decoded.name || decoded.given_name, email: decoded.email });
      toast.success('Signed in successfully!');
    } catch (error) {
      console.error('Google decode error:', error);
      toast.error('Failed to process sign-in');
    }
  };

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID';

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div className="min-h-screen relative flex items-center justify-center p-6 bg-[#F2F6F5] font-sans text-[#152036] overflow-hidden">
        <CursorRing />
        <div className="fixed inset-0 architectural-grid pointer-events-none z-0 opacity-70" />

        {/* Back Button */}
        <button
          type="button"
          onClick={onBack}
          className="fixed top-6 left-6 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 border border-slate-200/90 shadow-sm text-xs font-semibold text-slate-600 hover:text-[#2563EB] transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Studio</span>
        </button>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-[0_24px_60px_rgba(21,32,54,0.08)] p-8 sm:p-10"
        >
          {/* Brand Header */}
          <div className="text-center space-y-2 mb-8">
            <div className="w-11 h-11 rounded-2xl bg-[#152036] text-white flex items-center justify-center font-bold text-base mx-auto shadow-sm">
              S
            </div>
            <h1 className="font-sans font-semibold text-2xl text-[#152036] tracking-tight pt-2">
              {isLogin ? 'Welcome back to SlideAI' : 'Create your studio account'}
            </h1>
            <p className="text-xs text-[#475569]">
              Sync your presentations locally in browser storage with instant studio access.
            </p>
          </div>

          {/* Instant Demo Sign-In Button */}
          <div className="mb-6">
            <button
              type="button"
              onClick={handleQuickDemoSignIn}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200/80 text-[#2563EB] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instant 1-Click Demo Sign In (Alex Mercer)</span>
            </button>
          </div>

          <div className="relative flex py-2 items-center mb-6">
            <div className="flex-grow border-t border-slate-200" />
            <span className="flex-shrink mx-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              or continue with email
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="popLayout">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-1.5"
                >
                  <label className="text-xs font-semibold text-[#152036]">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <Input
                      type="text"
                      placeholder="Alex Mercer"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10 bg-[#F8FAFC] border-slate-200 text-[#152036] focus:bg-white focus:border-[#2563EB] rounded-xl h-11"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#152036]">Work Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-[#F8FAFC] border-slate-200 text-[#152036] focus:bg-white focus:border-[#2563EB] rounded-xl h-11"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#152036]">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 bg-[#F8FAFC] border-slate-200 text-[#152036] focus:bg-white focus:border-[#2563EB] rounded-xl h-11"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-[0_10px_25px_-5px_rgba(37,99,235,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>{isLogin ? 'Sign In to Studio' : 'Create Studio Account'}</span>
              )}
            </button>
          </form>

          {clientId !== 'YOUR_GOOGLE_CLIENT_ID' && (
            <div className="mt-5 flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => toast.error('Google Sign-In failed')}
              />
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs font-medium text-slate-500 hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              {isLogin
                ? "Don't have an account? Create one"
                : 'Already have an account? Sign in'}
            </button>
          </div>
        </motion.div>
      </div>
    </GoogleOAuthProvider>
  );
}
