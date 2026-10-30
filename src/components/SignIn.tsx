import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Mail, Lock, ArrowLeft, Loader2, User, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';
import { CursorRing } from './CursorRing';
import { Logo } from './Logo';
import { storageService } from '@/lib/storageService';

export interface AuthenticatedUser {
  name: string;
  email: string;
  avatar?: string;
}

interface SignInProps {
  onBack: () => void;
  onSignIn: (user: AuthenticatedUser) => void;
}

const DEFAULT_GOOGLE_CLIENT_ID =
  '245816009614-59ao3nlmf7gr2ih5ftiejvsgo74jrm8h.apps.googleusercontent.com';

function GoogleLogoSvg() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function SignInContent({ onBack, onSignIn }: SignInProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsGoogleLoading(true);
      setErrorMessage(null);
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });

        if (!res.ok) {
          throw new Error('Failed to fetch Google user profile');
        }

        const profile = await res.json();
        const userPayload: AuthenticatedUser = {
          name: profile.name || profile.given_name || profile.email?.split('@')[0] || 'Google User',
          email: profile.email,
          avatar: profile.picture,
        };

        storageService.saveUserSession(userPayload);
        onSignIn(userPayload);
      } catch (err) {
        console.error('Google Sign-In error:', err);
        const msg = 'Failed to retrieve your Google account details. Please try again.';
        setErrorMessage(msg);
        toast.error(msg);
      } finally {
        setIsGoogleLoading(false);
      }
    },
    onError: () => {
      setIsGoogleLoading(false);
      const msg = 'Google Sign-In was cancelled or could not be completed.';
      setErrorMessage(msg);
      toast.error(msg);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (!trimmedEmail || !password) {
      const msg = 'Please enter both your email address and password.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (!isLogin && !trimmedName) {
      const msg = 'Please enter your full name to create an account.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 300));

    if (isLogin) {
      const result = storageService.authenticateUser(trimmedEmail, password);
      setIsLoading(false);

      if (!result.ok) {
        setErrorMessage(result.error);
        toast.error(result.error);
        return;
      }

      onSignIn({
        name: result.user.name,
        email: result.user.email,
        avatar: result.user.avatar,
      });
    } else {
      const result = storageService.registerUser(trimmedName, trimmedEmail, password);
      setIsLoading(false);

      if (!result.ok) {
        setErrorMessage(result.error);
        toast.error(result.error);
        return;
      }

      toast.success('Account created successfully!');
      onSignIn({
        name: result.user.name,
        email: result.user.email,
        avatar: result.user.avatar,
      });
    }
  };

  const toggleAuthMode = () => {
    setIsLogin((prev) => !prev);
    setErrorMessage(null);
  };

  return (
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
        <div className="text-center space-y-2 mb-7">
          <div className="flex justify-center">
            <Logo size="xl" />
          </div>
          <h1 className="font-sans font-semibold text-2xl text-[#152036] tracking-tight pt-2">
            {isLogin ? 'Welcome back to SlideAI' : 'Create your studio account'}
          </h1>
          <p className="text-xs text-[#475569]">
            {isLogin
              ? 'Sign in with Google or your registered studio email and password.'
              : 'Register a new studio account to save and manage your presentations.'}
          </p>
        </div>

        {/* Prominent Continue with Google Button */}
        <div className="mb-6">
          <button
            type="button"
            disabled={isGoogleLoading || isLoading}
            onClick={() => {
              setErrorMessage(null);
              googleLogin();
            }}
            className="w-full h-11 px-4 rounded-xl bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-200/90 hover:border-slate-300 shadow-[0_2px_10px_rgba(21,32,54,0.04)] text-[#152036] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-3 transition-all cursor-pointer disabled:opacity-60"
          >
            {isGoogleLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
                <span>Connecting to Google...</span>
              </>
            ) : (
              <>
                <GoogleLogoSvg />
                <span>Continue with Google</span>
              </>
            )}
          </button>
        </div>

        <div className="relative flex py-2 items-center mb-5">
          <div className="flex-grow border-t border-slate-200" />
          <span className="flex-shrink mx-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            or {isLogin ? 'sign in' : 'register'} with email
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        {/* Inline Error Alert */}
        <AnimatePresence mode="popLayout">
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200/90 flex items-start gap-2.5 text-left"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="text-xs font-medium text-red-700 leading-relaxed">{errorMessage}</div>
            </motion.div>
          )}
        </AnimatePresence>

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
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="pl-10 bg-[#F8FAFC] border-slate-200 text-[#152036] focus:bg-white focus:border-[#2563EB] rounded-xl h-11"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#152036]">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="pl-10 bg-[#F8FAFC] border-slate-200 text-[#152036] focus:bg-white focus:border-[#2563EB] rounded-xl h-11"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#152036]">Password</label>
              {!isLogin && (
                <span className="text-[11px] text-slate-400">Minimum 6 characters</span>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="pl-10 pr-10 bg-[#F8FAFC] border-slate-200 text-[#152036] focus:bg-white focus:border-[#2563EB] rounded-xl h-11"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || isGoogleLoading}
            className="w-full py-3 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-[0_10px_25px_-5px_rgba(37,99,235,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
              </>
            ) : (
              <span>{isLogin ? 'Sign In to Studio' : 'Create Studio Account'}</span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={toggleAuthMode}
            className="text-xs font-medium text-slate-500 hover:text-[#2563EB] transition-colors cursor-pointer"
          >
            {isLogin
              ? "Don't have an account? Create one"
              : 'Already have an account? Sign in'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function SignIn(props: SignInProps) {
  const clientId =
    (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() ||
    DEFAULT_GOOGLE_CLIENT_ID;

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <SignInContent {...props} />
    </GoogleOAuthProvider>
  );
}
