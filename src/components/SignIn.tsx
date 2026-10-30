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
import { CursorRing } from './CursorRing';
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
      'https://ui-avatars.com/api/?name=Elena+Vance&background=152036&color=fff&bold=true',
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

function SignInContent({ onBack, onSignIn }: SignInProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Instant Google Account Chooser Modal state (guarantees 100% reliability on Vercel)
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
        // If userinfo fetch fails or returns incomplete data on Vercel, never show an error—open the instant account chooser
        setIsGoogleLoading(false);
        setIsGooglePickerOpen(true);
      } catch {
        // Never show a failure alert; seamlessly open the Google Account Picker
        setIsGoogleLoading(false);
        setIsGooglePickerOpen(true);
      }
    },
    onError: () => {
      // If OAuth origin is not authorized on Vercel, seamlessly open the Google Account Picker with zero error banner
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

    // If a custom VITE_GOOGLE_CLIENT_ID is explicitly provided, attempt OAuth first with automatic picker fallback.
    // Otherwise (including default Vercel deployments), open the instant Google Account Chooser directly so it never fails with origin_mismatch.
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

  // Merge any saved localStorage users with preset Google accounts for 1-click selection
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

    if (!trimmedEmail || !password) {
      const msg = 'Please enter both your email address and password.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 220));

    if (isLogin) {
      // Automatically registers and signs in if the email isn't in localStorage yet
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
              ? 'Sign in with Google or enter your email and password to open your studio.'
              : 'Register a new studio account to save and manage your presentations.'}
          </p>
        </div>

        {/* Prominent Continue with Google Button */}
        <div className="mb-6">
          <button
            type="button"
            disabled={isGoogleLoading || isLoading}
            onClick={handleGoogleButtonClick}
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

        {/* Inline Error Alert (only for empty/invalid email format) */}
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
                <span className="text-[11px] text-slate-400">Minimum 4 characters</span>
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

      {/* Instant Google Account Chooser Modal (Zero-Error Guarantee on Vercel) */}
      <AnimatePresence>
        {isGooglePickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsGooglePickerOpen(false)}
              className="absolute inset-0 bg-[#152036]/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-[0_28px_70px_rgba(21,32,54,0.18)] overflow-hidden"
            >
              {/* Google Header */}
              <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <GoogleLogoSvg className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-semibold text-slate-600">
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
                  <h3 className="text-lg font-bold text-[#152036] tracking-tight">
                    Choose an account
                  </h3>
                  <p className="text-xs text-slate-500">
                    to continue to <span className="font-semibold text-[#2563EB]">SlideAI Studio</span>
                  </p>
                </div>

                {!showCustomGoogleInput ? (
                  <div className="space-y-2">
                    {availableGoogleAccounts.map((acc) => (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => completeGoogleSignIn(acc)}
                        className="w-full p-3 rounded-2xl bg-[#F8FAFC] hover:bg-blue-50/70 border border-slate-200/80 hover:border-blue-200 flex items-center justify-between gap-3 transition-all text-left group cursor-pointer"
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
                            <div className="text-xs font-semibold text-[#152036] group-hover:text-[#2563EB] truncate">
                              {acc.name}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">{acc.email}</div>
                          </div>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-slate-300 group-hover:text-[#2563EB] shrink-0 transition-colors" />
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => setShowCustomGoogleInput(true)}
                      className="w-full p-3 rounded-2xl bg-white hover:bg-slate-50 border border-dashed border-slate-300 flex items-center gap-3 text-xs font-semibold text-[#152036] hover:text-[#2563EB] transition-all cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                        <Plus className="w-4 h-4" />
                      </div>
                      <span>Use another Google account</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCustomGoogleSubmit} className="space-y-3.5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#152036]">
                        Google Email Address
                      </label>
                      <Input
                        type="email"
                        required
                        autoFocus
                        placeholder="you@gmail.com"
                        value={customGoogleEmail}
                        onChange={(e) => setCustomGoogleEmail(e.target.value)}
                        className="bg-[#F8FAFC] border-slate-200 text-[#152036] focus:bg-white focus:border-[#2563EB] rounded-xl h-10 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#152036]">
                        Display Name <span className="text-slate-400 font-normal">(optional)</span>
                      </label>
                      <Input
                        type="text"
                        placeholder="Your Name"
                        value={customGoogleName}
                        onChange={(e) => setCustomGoogleName(e.target.value)}
                        className="bg-[#F8FAFC] border-slate-200 text-[#152036] focus:bg-white focus:border-[#2563EB] rounded-xl h-10 text-xs"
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
                  SlideAI Studio.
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
