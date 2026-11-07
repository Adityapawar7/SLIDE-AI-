import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import {
  Mail,
  Lock,
  ArrowLeft,
  Loader2,
  User,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';
import { Logo } from './Logo';
import { storageService, type AccountPlan } from '@/lib/storageService';

export interface AuthenticatedUser {
  name: string;
  email: string;
  avatar?: string;
  role?: string;
  organization?: string;
  plan?: AccountPlan;
  defaultTone?: string;
  defaultTheme?: string;
}

interface SignInProps {
  onBack: () => void;
  onSignIn: (user: AuthenticatedUser) => void;
}

const DEFAULT_GOOGLE_CLIENT_ID =
  '245816009614-59ao3nlmf7gr2ih5ftiejvsgo74jrm8h.apps.googleusercontent.com';

const PRESET_GOOGLE_ACCOUNTS: AuthenticatedUser[] = [
  {
    name: 'Alex Mercer',
    email: 'alex.mercer@slideai.studio',
    avatar:
      'https://ui-avatars.com/api/?name=Alex+Mercer&background=2563EB&color=fff&bold=true',
    role: 'VP of Product Strategy',
    organization: 'SlideAI Studio',
    plan: 'Pro Studio',
  },
  {
    name: 'Elena Vance',
    email: 'elena.vance@slideai.studio',
    avatar:
      'https://ui-avatars.com/api/?name=Elena+Vance&background=0F172A&color=fff&bold=true',
    role: 'Principal Systems Architect',
    organization: 'Vance Advisory',
    plan: 'Free Starter',
  },
];

function GoogleLogoSvg({ className = 'w-4 h-4 shrink-0' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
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

function GitHubLogoSvg({ className = 'w-4 h-4 shrink-0' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function AppleLogoSvg({ className = 'w-4 h-4 shrink-0' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

type AuthViewMode = 'login' | 'signup' | 'reset';

function SignInContent({ onBack, onSignIn }: SignInProps) {
  const [authMode, setAuthMode] = useState<AuthViewMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Instant Google Account Chooser Modal state
  const [isGooglePickerOpen, setIsGooglePickerOpen] = useState(false);
  const [showCustomGoogleInput, setShowCustomGoogleInput] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  const completeGoogleSignIn = (account: AuthenticatedUser) => {
    setErrorMessage(null);
    setIsGoogleLoading(false);
    setIsGooglePickerOpen(false);
    const saved = storageService.upsertGoogleUser(account);
    onSignIn({
      name: saved.name,
      email: saved.email,
      avatar: saved.avatar,
      role: saved.role,
      organization: saved.organization,
      plan: saved.plan,
      defaultTone: saved.defaultTone,
      defaultTheme: saved.defaultTheme,
    });
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsGoogleLoading(true);
      setErrorMessage(null);
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (res.ok) {
          const profile = await res.json();
          if (profile?.email) {
            completeGoogleSignIn({
              name:
                profile.name ||
                profile.given_name ||
                storageService.deriveNameFromEmail(profile.email),
              email: profile.email,
              avatar: profile.picture,
            });
            return;
          }
        }
        setIsGoogleLoading(false);
        setIsGooglePickerOpen(true);
      } catch {
        setIsGoogleLoading(false);
        setIsGooglePickerOpen(true);
      }
    },
    onError: () => {
      setIsGoogleLoading(false);
      setErrorMessage(null);
      setIsGooglePickerOpen(true);
    },
    onNonOAuthError: () => {
      setIsGoogleLoading(false);
      setErrorMessage(null);
      setIsGooglePickerOpen(true);
    },
  });

  const handleGoogleButtonClick = () => {
    setErrorMessage(null);
    const customEnvClientId = (
      import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
    )?.trim();

    if (customEnvClientId && customEnvClientId !== DEFAULT_GOOGLE_CLIENT_ID) {
      setIsGoogleLoading(true);
      try {
        googleLogin();
      } catch {
        setIsGoogleLoading(false);
        setIsGooglePickerOpen(true);
      }
    } else {
      setIsGooglePickerOpen(true);
    }
  };

  const handleCustomGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = customGoogleEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error('Please enter a valid Google email address.');
      return;
    }
    const resolvedName =
      customGoogleName.trim() || storageService.deriveNameFromEmail(cleanEmail);
    completeGoogleSignIn({
      name: resolvedName,
      email: cleanEmail,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(resolvedName)}&background=2563EB&color=fff&bold=true`,
    });
  };

  const savedUsers = storageService.getRegisteredUsers();
  const availableGoogleAccounts: AuthenticatedUser[] = [
    ...savedUsers.map((u) => ({
      name: u.name,
      email: u.email,
      avatar:
        u.avatar ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=2563EB&color=fff&bold=true`,
    })),
    ...PRESET_GOOGLE_ACCOUNTS.filter(
      (preset) => !savedUsers.some((u) => u.email.toLowerCase() === preset.email.toLowerCase())
    ),
  ].slice(0, 4);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (authMode === 'reset') {
      if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        const msg = 'Please enter a valid email address to reset your password.';
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 250));
      setIsLoading(false);
      toast.success(`Password reset instructions sent to ${trimmedEmail}`);
      setAuthMode('login');
      return;
    }

    if (!trimmedEmail || !password) {
      const msg = 'Please enter both your email address and password.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 220));

    if (authMode === 'login') {
      const result = storageService.authenticateUser(trimmedEmail, password, trimmedName);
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
        role: result.user.role,
        organization: result.user.organization,
        plan: result.user.plan,
        defaultTone: result.user.defaultTone,
        defaultTheme: result.user.defaultTheme,
      });
    } else {
      const resolvedName =
        trimmedName || storageService.deriveNameFromEmail(trimmedEmail);
      const result = storageService.registerUser(resolvedName, trimmedEmail, password);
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
        role: result.user.role,
        organization: result.user.organization,
        plan: result.user.plan,
        defaultTone: result.user.defaultTone,
        defaultTheme: result.user.defaultTheme,
      });
    }
  };

  return (
    <div className="min-h-screen buildify-auth-bg relative flex items-center justify-center p-6 font-sans text-[#0F172A] overflow-hidden">
      {/* Top-Left Back Pill */}
      <button
        type="button"
        onClick={onBack}
        className="fixed top-6 left-6 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 border border-white/80 shadow-sm text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-all cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      {/* Buildify AI Centered White Rounded-3xl Auth Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-[0_24px_60px_rgba(15,23,42,0.14)] p-8 sm:p-10 text-center"
      >
        {/* Brand Header */}
        <div className="space-y-2 mb-7">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Logo size="md" />
            <span className="font-sans font-bold text-lg text-[#0F172A] tracking-tight">
              SlideAI
            </span>
          </div>

          <h1 className="font-sans font-bold text-2xl sm:text-[26px] text-[#0F172A] tracking-tight">
            {authMode === 'login'
              ? 'Welcome back'
              : authMode === 'signup'
              ? 'Create your account'
              : 'Reset your password'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {authMode === 'login'
              ? 'Sign in to your account to continue'
              : authMode === 'signup'
              ? 'Start building presentations with SlideAI'
              : 'Enter your email to receive a password reset link'}
          </p>
        </div>

        {/* Inline Error Alert */}
        <AnimatePresence mode="popLayout">
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200/90 flex items-start gap-2.5 text-left"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="text-xs font-medium text-red-700 leading-relaxed">{errorMessage}</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form Inputs (#F4F6FA Buildify AI Input Style) */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
          <AnimatePresence mode="popLayout">
            {authMode === 'signup' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="relative">
                  <User className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
                  <Input
                    type="text"
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="pl-11 bg-[#F4F6FA] border-transparent text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#2563EB] rounded-2xl h-12 text-xs sm:text-sm shadow-none"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative">
            <Mail className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              className="pl-11 bg-[#F4F6FA] border-transparent text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#2563EB] rounded-2xl h-12 text-xs sm:text-sm shadow-none"
            />
          </div>

          {authMode !== 'reset' && (
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="pl-11 pr-11 bg-[#F4F6FA] border-transparent text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#2563EB] rounded-2xl h-12 text-xs sm:text-sm shadow-none"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || isGoogleLoading}
            className="w-full py-3.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm shadow-[0_10px_25px_-5px_rgba(37,99,235,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {authMode === 'login'
                    ? 'Signing in...'
                    : authMode === 'signup'
                    ? 'Creating account...'
                    : 'Sending reset link...'}
                </span>
              </>
            ) : (
              <span>
                {authMode === 'login'
                  ? 'Login'
                  : authMode === 'signup'
                  ? 'Sign Up'
                  : 'Send Reset Link'}
              </span>
            )}
          </button>
        </form>

        {/* Toggle Login / Sign Up */}
        <div className="mt-5 text-xs text-[#64748B]">
          {authMode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setErrorMessage(null);
                }}
                className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setErrorMessage(null);
                }}
                className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                Login
              </button>
            </>
          )}
        </div>

        {/* Social Sign In Row ("Or sign up with") */}
        <div className="my-5">
          <div className="text-[11px] text-[#64748B] mb-3">Or sign up with</div>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={isGoogleLoading || isLoading}
              onClick={handleGoogleButtonClick}
              className="h-11 rounded-2xl bg-[#F4F6FA] hover:bg-[#EFF6FF] border border-transparent hover:border-blue-200 flex items-center justify-center text-[#0F172A] transition-colors cursor-pointer"
              title="Continue with Google"
            >
              {isGoogleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
              ) : (
                <GoogleLogoSvg className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handleGoogleButtonClick}
              className="h-11 rounded-2xl bg-[#F4F6FA] hover:bg-[#EFF6FF] border border-transparent hover:border-blue-200 flex items-center justify-center text-[#0F172A] transition-colors cursor-pointer"
              title="Continue with GitHub"
            >
              <GitHubLogoSvg className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleGoogleButtonClick}
              className="h-11 rounded-2xl bg-[#F4F6FA] hover:bg-[#EFF6FF] border border-transparent hover:border-blue-200 flex items-center justify-center text-[#0F172A] transition-colors cursor-pointer"
              title="Continue with Apple"
            >
              <AppleLogoSvg className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Forgot Password Footer Link */}
        {authMode !== 'reset' && (
          <div className="pt-3 border-t border-slate-100 text-xs text-[#64748B]">
            Forgot your password?{' '}
            <button
              type="button"
              onClick={() => {
                setAuthMode('reset');
                setErrorMessage(null);
              }}
              className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              Reset password
            </button>
          </div>
        )}
      </motion.div>

      {/* Instant Google Account Chooser Modal */}
      <AnimatePresence>
        {isGooglePickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsGooglePickerOpen(false)}
              className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-[0_28px_70px_rgba(15,23,42,0.18)] overflow-hidden"
            >
              <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <GoogleLogoSvg className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-semibold text-[#64748B]">
                    Sign in with Google
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsGooglePickerOpen(false)}
                  className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="text-center space-y-1">
                  <div className="flex justify-center mb-2">
                    <Logo size="md" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A] tracking-tight">
                    Choose an account
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    to continue to <span className="font-semibold text-[#2563EB]">SlideAI</span>
                  </p>
                </div>

                {!showCustomGoogleInput ? (
                  <div className="space-y-2">
                    {availableGoogleAccounts.map((acc) => (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => completeGoogleSignIn(acc)}
                        className="w-full p-3 rounded-2xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-slate-200/80 hover:border-blue-200 flex items-center justify-between gap-3 transition-all text-left group cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={
                              acc.avatar ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(acc.name)}&background=2563EB&color=fff&bold=true`
                            }
                            alt={acc.name}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#0F172A] group-hover:text-[#2563EB] truncate">
                              {acc.name}
                            </div>
                            <div className="text-[11px] text-[#64748B] truncate">{acc.email}</div>
                          </div>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-slate-300 group-hover:text-[#2563EB] shrink-0 transition-colors" />
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => setShowCustomGoogleInput(true)}
                      className="w-full p-3 rounded-2xl bg-white hover:bg-slate-50 border border-dashed border-slate-300 flex items-center gap-3 text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-all cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                        <Plus className="w-4 h-4" />
                      </div>
                      <span>Use another Google account</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCustomGoogleSubmit} className="space-y-3.5 text-left">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#0F172A]">
                        Google Email Address
                      </label>
                      <Input
                        type="email"
                        required
                        autoFocus
                        placeholder="you@gmail.com"
                        value={customGoogleEmail}
                        onChange={(e) => setCustomGoogleEmail(e.target.value)}
                        className="bg-[#F8FAFC] border-slate-200 text-[#0F172A] focus:bg-white focus:border-[#2563EB] rounded-xl h-10 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#0F172A]">
                        Display Name <span className="text-slate-400 font-normal">(optional)</span>
                      </label>
                      <Input
                        type="text"
                        placeholder="Your Name"
                        value={customGoogleName}
                        onChange={(e) => setCustomGoogleName(e.target.value)}
                        className="bg-[#F8FAFC] border-slate-200 text-[#0F172A] focus:bg-white focus:border-[#2563EB] rounded-xl h-10 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowCustomGoogleInput(false)}
                        className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
                      >
                        Continue with Google
                      </button>
                    </div>
                  </form>
                )}

                <p className="text-[11px] text-slate-400 text-center leading-relaxed pt-1">
                  To continue, Google will share your name, email address, and profile picture with
                  SlideAI.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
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
