/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Sparkles, Mail, Lock, ArrowLeft, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';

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
    if (!email || !password) { toast.error('Please fill in all required fields'); return; }
    if (!isLogin && !name) { toast.error('Please enter your full name'); return; }
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    const userName = isLogin ? (name || email.split('@')[0]) : name;
    onSignIn({ name: userName, email });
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

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID";

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 bg-background font-sans">
        {/* Background blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-[200px] -right-[200px] w-[700px] h-[700px] rounded-full bg-primary/[0.06] blur-[100px] animate-blob-1" />
          <div className="absolute -bottom-[200px] -left-[200px] w-[600px] h-[600px] rounded-full bg-secondary/[0.05] blur-[100px] animate-blob-2" />
          <div className="absolute inset-0 pattern-dots opacity-40" />
        </div>

        <button className="absolute top-8 left-8 z-50 flex items-center gap-2 text-sm font-medium text-foreground/40 hover:text-primary transition-all" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[440px] relative z-10"
          >
            <div className="bg-white rounded-3xl p-10 md:p-11 border border-foreground/[0.05] shadow-2xl relative overflow-hidden">
              {/* Gradient accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-accent" />

              <div className="text-center mb-9">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center mx-auto mb-5 border border-foreground/[0.04]">
                  <Sparkles className="w-7 h-7 text-primary" />
                </div>
                <h2 className="text-2xl font-extrabold text-foreground mb-1.5 tracking-tight">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                <p className="text-foreground/40 text-sm">{isLogin ? 'Sign in to your account' : 'Start creating amazing presentations'}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40 px-0.5">Full Name</label>
                    <Input value={name} onChange={e => setName(e.target.value)} placeholder="Alex Mercer"
                      className="h-12 bg-background border-foreground/[0.08] rounded-xl focus:border-primary/40 text-foreground text-sm placeholder:text-foreground/20" />
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40 px-0.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/20" />
                    <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" type="email"
                      className="pl-10 h-12 bg-background border-foreground/[0.08] rounded-xl focus:border-primary/40 text-foreground text-sm placeholder:text-foreground/20" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40 px-0.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/20" />
                    <Input value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" type="password"
                      className="pl-10 h-12 bg-background border-foreground/[0.08] rounded-xl focus:border-primary/40 text-foreground text-sm placeholder:text-foreground/20" />
                  </div>
                </div>

                <button type="submit" disabled={isLoading}
                  className="w-full h-12 signature-glow text-white font-bold text-sm rounded-xl transition-all duration-300 active:scale-[0.98] disabled:opacity-50 hover:scale-[1.01] flex items-center justify-center gap-2 mt-2"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : isLogin ? 'Sign In' : 'Create Account'}
                </button>
              </form>

              <div className="my-7 flex items-center gap-3 px-2">
                <div className="h-px bg-foreground/[0.06] flex-1" />
                <span className="text-[10px] text-foreground/25 uppercase font-semibold tracking-widest">or</span>
                <div className="h-px bg-foreground/[0.06] flex-1" />
              </div>

              <div className="flex justify-center mb-7">
                <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => toast.error('Google sign-in failed')} theme="outline" shape="pill" width="320" />
              </div>

              <p className="text-center text-xs text-foreground/35 font-medium">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button className="text-primary hover:text-primary/80 transition-colors font-bold" onClick={() => setIsLogin(!isLogin)}>
                  {isLogin ? 'Sign Up' : 'Sign In'}
                </button>
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </GoogleOAuthProvider>
  );
}
