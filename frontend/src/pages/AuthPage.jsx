import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, ArrowRight, AlertCircle, Bot } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const { login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const isGoogleConfigured = googleClientId && googleClientId !== 'YOUR_GOOGLE_CLIENT_ID';

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, fullName);
      }
      navigate('/');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setLoading(true);
    try {
      await loginWithGoogle(credentialResponse.credential);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Google Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 overflow-hidden w-full m-0 p-4 sm:p-8 relative z-50 font-sans">
      
      {/* GLOBAL PROFESSIONAL BACKGROUND ELEMENTS */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-900/30 blur-[150px] rounded-full mix-blend-screen animate-[float_15s_ease-in-out_infinite]"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-teal-900/20 blur-[150px] rounded-full mix-blend-screen animate-[float_20s_ease-in-out_infinite_reverse]"></div>
         <div className="absolute top-[30%] left-[30%] w-[40%] h-[40%] bg-indigo-900/10 blur-[120px] rounded-full mix-blend-screen animate-[float_10s_ease-in-out_infinite]"></div>
         
         <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA0MCAwIEwgMCAwIDAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsIDI1NSLCAyNTUsIDAuMDIpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)] pointer-events-none"></div>
      </div>

      {/* HEADER / LOGO SECTION (TOP CENTER) */}
      <div className={`relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto mb-10 transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}>
        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-teal-500 rounded-2xl shadow-lg shadow-blue-500/30 flex items-center justify-center mb-6 border border-white/10">
          <Bot className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-slate-300 mb-2 tracking-tight drop-shadow-sm px-2 leading-tight">
          AI-Integrated Career Growth Platform
        </h1>
        <h2 className="text-lg md:text-xl font-bold text-blue-300 mb-4 drop-shadow-sm px-2">
          with Resume Builder & Live Job Insights
        </h2>
        <p className="text-slate-400 text-sm md:text-base font-medium max-w-lg leading-relaxed px-4 hidden md:block">
          The ultimate intelligent platform. Equip yourself with AI-driven resume optimization, real-time market insights, and elite behavioral mock interviews.
        </p>
      </div>
      
      {/* LOGIN FORM SECTION (CENTER) */}
      <div className={`w-full max-w-md relative z-10 transition-all duration-1000 delay-300 ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-900/20 to-teal-900/20 rounded-2xl blur-xl opacity-50 transition duration-1000"></div>
          
          <form onSubmit={handleSubmit} className="relative space-y-5 bg-slate-900/90 backdrop-blur-xl border border-slate-800 p-8 sm:p-10 rounded-2xl shadow-2xl overflow-hidden">
            
            <div className="text-center mb-8 relative z-10">
              <h2 className="text-xl font-bold text-slate-100 mb-1.5">
                {isLogin ? 'Access Your Dashboard' : 'Initialize Your Account'}
              </h2>
              <p className="text-slate-500 text-xs uppercase tracking-wide font-semibold">
                {isLogin ? 'Enter your credentials' : 'Submit your details'}
              </p>
            </div>
            
            <div className="space-y-4 relative z-10">
              {!isLogin && (
                <div>
                   <label className="block text-xs font-semibold text-slate-300 mb-1.5 ml-0.5">Full Name</label>
                   <div className="relative">
                     <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                       <UserIcon className="h-4 w-4 text-slate-500" />
                     </div>
                     <input 
                       type="text" 
                       value={fullName}
                       onChange={(e) => setFullName(e.target.value)}
                       className="w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-200 placeholder-slate-600 text-sm" 
                       placeholder="John Doe"
                       required={!isLogin}
                     />
                   </div>
                </div>
              )}
              
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 ml-0.5">Email Address</label>
                <div className="relative">
                   <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                     <Mail className="h-4 w-4 text-slate-500" />
                   </div>
                   <input 
                     type="email" 
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     className="w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-200 placeholder-slate-600 text-sm" 
                     placeholder="you@example.com"
                     required
                   />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 ml-0.5">Password</label>
                <div className="relative">
                   <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                     <Lock className="h-4 w-4 text-slate-500" />
                   </div>
                   <input 
                     type="password" 
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     className="w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-200 placeholder-slate-600 text-sm" 
                     placeholder="••••••••"
                     required
                   />
                </div>
              </div>
            </div>
            
            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm bg-red-950/30 border border-red-900/50 p-3 rounded-lg relative z-10">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <div className="pt-3 relative z-10">
              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20 transition-all disabled:opacity-70 flex items-center justify-center gap-2 text-sm"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <>{isLogin ? 'Sign In Securely' : 'Create Account'} <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
            
            <div className="relative flex items-center py-2 z-10 w-full mb-1">
              <div className="flex-grow border-t border-slate-700"></div>
              <span className="flex-shrink-0 mx-4 text-slate-500 text-xs font-semibold uppercase tracking-wider">or continue with</span>
              <div className="flex-grow border-t border-slate-700"></div>
            </div>

            {isGoogleConfigured ? (
              <div className="flex justify-center relative z-10 w-full mb-4">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Google Login Failed')}
                  theme="filled_black"
                  shape="rectangular"
                  text="continue_with"
                  size="large"
                  width="100%"
                />
              </div>
            ) : (
              <p className="text-center text-xs text-slate-500 relative z-10 mb-4">
                Google sign-in is optional. Use email and password above.
              </p>
            )}
            
            <div className="text-center pt-2 relative z-10">
              <button 
                type="button" 
                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="text-xs font-medium text-slate-400 hover:text-blue-400 transition-colors"
              >
                {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
              </button>
            </div>
          </form>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes float {
          0% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-30px) scale(1.05); }
          100% { transform: translateY(0) scale(1); }
        }
      `}} />
    </div>
  );
};

export default AuthPage;
