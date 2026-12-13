import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthContext';
import { Code, Database, PenTool, LayoutDashboard, Megaphone, LineChart, CheckCircle2, ArrowRight, Sparkles, Shield, Server, Users, Briefcase, Cpu, Handshake } from 'lucide-react';

const DOMAINS = [
  { id: 'software', name: 'Software Engineering', description: 'Full-stack, backend, cloud, and mobile development', icon: Code, bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-500/30' },
  { id: 'data', name: 'Data Science & AI', description: 'Machine learning, analytics, and data engineering', icon: Database, bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-500/30' },
  { id: 'design', name: 'UI/UX Design', description: 'User research, product design, and prototyping', icon: PenTool, bg: 'bg-pink-100 dark:bg-pink-900/40', text: 'text-pink-600 dark:text-pink-400', border: 'border-pink-200 dark:border-pink-500/30' },
  { id: 'product', name: 'Product Management', description: 'Strategy, agile delivery, and roadmapping', icon: LayoutDashboard, bg: 'bg-orange-100 dark:bg-orange-900/40', text: 'text-orange-600 dark:text-orange-400', border: 'border-orange-200 dark:border-orange-500/30' },
  { id: 'marketing', name: 'Digital Marketing', description: 'Growth, SEO, and strategic campaign delivery', icon: Megaphone, bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-500/30' },
  { id: 'finance', name: 'Finance & Banking', description: 'Quantitative analysis, IB, and risk management', icon: LineChart, bg: 'bg-yellow-100 dark:bg-yellow-900/40', text: 'text-yellow-600 dark:text-yellow-400', border: 'border-yellow-200 dark:border-yellow-500/30' },
  { id: 'cyber', name: 'Cybersecurity', description: 'InfoSec, ethical hacking, and network security', icon: Shield, bg: 'bg-red-100 dark:bg-red-900/40', text: 'text-red-600 dark:text-red-400', border: 'border-red-200 dark:border-red-500/30' },
  { id: 'cloud', name: 'Cloud & DevOps', description: 'AWS, Azure, pipelines, and infrastructure', icon: Server, bg: 'bg-cyan-100 dark:bg-cyan-900/40', text: 'text-cyan-600 dark:text-cyan-400', border: 'border-cyan-200 dark:border-cyan-500/30' },
  { id: 'hr', name: 'Human Resources', description: 'Talent acquisition, operations, and culture', icon: Users, bg: 'bg-rose-100 dark:bg-rose-900/40', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-200 dark:border-rose-500/30' },
  { id: 'consulting', name: 'Management Consulting', description: 'Business strategy, operations, and change mgmt', icon: Briefcase, bg: 'bg-slate-100 dark:bg-slate-800/40', text: 'text-slate-600 dark:text-slate-400', border: 'border-slate-300 dark:border-slate-500/30' },
  { id: 'hardware', name: 'Hardware & IoT', description: 'Embedded systems, electronics, and devices', icon: Cpu, bg: 'bg-indigo-100 dark:bg-indigo-900/40', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-300 dark:border-indigo-500/30' },
  { id: 'sales', name: 'Sales & Partnerships', description: 'B2B sales, account management, and growth', icon: Handshake, bg: 'bg-lime-100 dark:bg-lime-900/40', text: 'text-lime-600 dark:text-lime-400', border: 'border-lime-300 dark:border-lime-500/30' },
];

const DomainSelection = () => {
  const { updateDomain } = useAuth();
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async () => {
    if (!selected) return;
    setLoading(true);
    setError('');
    try {
      const domainObj = DOMAINS.find(d => d.id === selected);
      await updateDomain(domainObj.name);
    } catch (e) {
      setError(e.message || 'Failed to save your domain. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50 dark:bg-slate-950 overflow-y-auto">
      {/* Background Orbs */}
      <div className="fixed top-0 left-0 w-full h-96 bg-gradient-to-b from-primary-500/10 to-transparent pointer-events-none -z-10"></div>
      <div className="fixed -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-500/20 blur-[150px] pointer-events-none -z-10 animate-pulse duration-[10s]"></div>
      <div className="fixed top-[20%] right-[0%] w-[40%] h-[40%] rounded-full bg-purple-500/20 blur-[120px] pointer-events-none -z-10"></div>
      
      <div className={`relative z-10 max-w-4xl w-full p-4 md:p-8 flex flex-col items-center justify-center min-h-screen transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        
        <div className="text-center mb-8 md:mb-12">
          <div className="inline-flex items-center justify-center p-3 mb-6 bg-white dark:bg-dark-800 rounded-2xl shadow-xl shadow-purple-500/10 border border-slate-100 dark:border-dark-700/50">
             <Sparkles className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">Select your domain</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base font-medium max-w-lg mx-auto leading-relaxed">
            Personalize your AI-Integrated Career Growth Platform experience. We'll tailor your job recommendations, AI mock interviews, and skill analysis based on your choice.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 w-full mb-10 px-2 sm:px-0">
          {DOMAINS.map((domain) => {
            const isSelected = selected === domain.id;
            const Icon = domain.icon;
            return (
              <div 
                key={domain.id}
                onClick={() => setSelected(domain.id)}
                className={`relative group cursor-pointer rounded-3xl p-6 transition-all duration-300 transform sm:hover:-translate-y-1 
                  ${isSelected 
                    ? 'bg-white dark:bg-dark-800 border-2 border-purple-500 shadow-xl shadow-purple-500/20' 
                    : 'bg-white/60 dark:bg-dark-800/60 hover:bg-white dark:hover:bg-dark-800 border-2 border-slate-100 dark:border-dark-700/50 hover:border-purple-300 dark:hover:border-purple-700/50 hover:shadow-lg'
                  } backdrop-blur-xl`}
              >
                <div className="flex flex-col h-full relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-3 rounded-2xl ${domain.bg} ${domain.text} ${domain.border} border`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    {isSelected && (
                      <div className="animate-in zoom-in duration-300">
                        <CheckCircle2 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-2">{domain.name}</h3>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed">{domain.description}</p>
                  </div>
                </div>
                
                {/* Highlight Glow for selected card */}
                {isSelected && (
                  <div className="absolute inset-0 block rounded-3xl overflow-hidden pointer-events-none fade-in duration-300">
                    <div className="absolute -inset-2 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-xl opacity-50"></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className={`transition-all duration-500 ${selected ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
           {error && (
             <p className="text-center text-sm text-red-500 mb-4">{error}</p>
           )}
           <button 
             onClick={handleSubmit} 
             disabled={loading}
             className="px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-2xl font-bold shadow-lg shadow-purple-500/30 flex items-center gap-3 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-70 disabled:hover:scale-100 uppercase tracking-widest text-sm"
           >
             {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
             ) : (
                <>Enter Workspace <ArrowRight className="w-5 h-5" /></>
             )}
           </button>
        </div>

      </div>
    </div>
  );
};

export default DomainSelection;
