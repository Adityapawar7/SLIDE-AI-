import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Mail, Lock, ArrowLeft, Loader2 } from 'lucide-react';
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
    await new Promise(resolve => setTimeout(resolve, 800));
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
      <div className="min-h-screen relative flex items-center justify-center p-6 bg-[#F6F3EE] font-sans text-[#14130F]">
        <button 
          className="absolute top-8 left-8 z-50 flex items-center gap-2 text-[14px] font-medium text-[#6B675E] hover:text-[#14130F] transition-colors cursor-pointer" 
          onClick={onBack}
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full max-w-[420px] relative z-10"
          >
            <div className="bg-white rounded-[10px] p-8 sm:p-10 border border-[#E4DFD5]">
              <div className="text-left mb-8">
                <span className="font-serif text-[24px] text-[#14130F] block mb-1">
                  SlideAI
                </span>
                <h2 className="font-serif text-[32px] text-[#14130F] font-normal leading-tight">
                  {isLogin ? 'Welcome back' : 'Create an account'}
                </h2>
                <p className="text-[#6B675E] text-[14px] mt-1.5 leading-relaxed">
                  {isLogin ? 'Sign in to access your saved presentations' : 'Start turning rough ideas into structured decks'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-medium text-[#14130F]">Full Name</label>
                    <Input 
                      value={name} 
                      onChange={e => setName(e.target.value)} 
                      placeholder="Alex Mercer"
                      className="h-11 bg-white border-[#E4DFD5] rounded-[10px] text-[#14130F] text-[14px] placeholder:text-[#6B675E] focus-visible:ring-2 focus-visible:ring-[#E8552D]" 
                    />
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium text-[#14130F]">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B675E]" />
                    <Input 
                      value={email} 
                      onChange={e => setEmail(e.target.value)} 
                      placeholder="you@example.com" 
                      type="email"
                      className="pl-10 h-11 bg-white border-[#E4DFD5] rounded-[10px] text-[#14130F] text-[14px] placeholder:text-[#6B675E] focus-visible:ring-2 focus-visible:ring-[#E8552D]" 
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium text-[#14130F]">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B675E]" />
                    <Input 
                      value={password} 
                      onChange={e => setPassword(e.target.value)} 
                      placeholder="••••••••" 
                      type="password"
                      className="pl-10 h-11 bg-white border-[#E4DFD5] rounded-[10px] text-[#14130F] text-[14px] placeholder:text-[#6B675E] focus-visible:ring-2 focus-visible:ring-[#E8552D]" 
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full h-11 bg-[#E8552D] hover:bg-[#D4441F] text-white font-medium text-[15px] rounded-[10px] transition-colors active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 mt-4 cursor-pointer"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isLogin ? 'Sign In' : 'Create Account'}
                </button>
              </form>

              <div className="my-6 flex items-center gap-3">
                <div className="h-px bg-[#E4DFD5] flex-1" />
                <span className="text-[12px] text-[#6B675E]">or</span>
                <div className="h-px bg-[#E4DFD5] flex-1" />
              </div>

              <div className="flex justify-center mb-6">
                <GoogleLogin 
                  onSuccess={handleGoogleSuccess} 
                  onError={() => toast.error('Google sign-in failed')} 
                  theme="outline" 
                  shape="rectangular" 
                  width="340" 
                />
              </div>

              <p className="text-center text-[13px] text-[#6B675E]">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button 
                  type="button"
                  className="text-[#E8552D] hover:underline font-medium cursor-pointer" 
                  onClick={() => setIsLogin(!isLogin)}
                >
                  {isLogin ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </GoogleOAuthProvider>
  );
}
