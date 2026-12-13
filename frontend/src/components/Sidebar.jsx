import { NavLink, useNavigate } from 'react-router-dom';
import { Home, FileText, CheckCircle, Briefcase, Menu, Sparkles, MonitorPlay, LogOut, Link as LinkIcon, X, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from './AuthContext';

const Sidebar = ({ isMobileMenuOpen, setIsMobileMenuOpen }) => {
  const [isOpen, setIsOpen] = useState(true);
  const expanded = isOpen || isMobileMenuOpen;
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <Home className="w-5 h-5" /> },
    { name: 'Resume Engine', path: '/builder', icon: <FileText className="w-5 h-5" /> },
    { name: 'ATS Scanner', path: '/analyzer', icon: <CheckCircle className="w-5 h-5" /> },
    { name: 'Live India Jobs', path: '/jobs', icon: <Briefcase className="w-5 h-5" /> },
    { name: 'Interview Prep', path: '/interview', icon: <MonitorPlay className="w-5 h-5" /> },
    { name: 'Career Simulator', path: '/simulator', icon: <TrendingUp className="w-5 h-5" /> },
    { name: 'AI Career Report', path: '/report', icon: <FileText className="w-5 h-5" /> },
    { name: 'Integrations', path: '/integrations', icon: <LinkIcon className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}
      
      <div className={`fixed inset-y-0 left-0 z-50 transform md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} ${isOpen ? 'md:w-64' : 'md:w-20'} w-[280px] transition-all duration-300 bg-white/95 dark:bg-dark-800/95 backdrop-blur-xl border-r border-slate-200/50 dark:border-dark-700/50 flex flex-col shadow-2xl md:shadow-xl h-screen`}> 
        <div className="p-4 flex items-center justify-between border-b border-slate-200/50 dark:border-dark-700/50 h-16 shrink-0 relative overflow-hidden">
          {expanded && <div className="flex flex-col relative z-10"><h1 className="text-[17px] font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 drop-shadow-sm tracking-tight leading-tight">Intelligent Career<br/><span className="text-sm">Platform</span></h1></div>}
          <button onClick={() => setIsOpen(!isOpen)} className="hidden md:block shrink-0 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-700 text-slate-500 transition-colors z-10">
            <Menu className="w-5 h-5" />
          </button>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden shrink-0 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-700 text-slate-500 transition-colors z-10">
            <X className="w-5 h-5" />
          </button>
        </div>
      
      <nav className="flex-1 p-3 space-y-2 mt-4 custom-scrollbar overflow-y-auto">
        {navItems.map((item) => (
           <NavLink 
             key={item.name} 
             to={item.path} 
             className={({isActive}) => `flex items-center gap-3 p-3 rounded-2xl transition-all duration-300 group relative overflow-hidden ${isActive ? 'text-blue-700 dark:text-blue-400 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-dark-700'}`}
             title={!expanded ? item.name : ""}
             onClick={() => { if (window.innerWidth < 768) setIsMobileMenuOpen(false); }}
           >
             {({isActive}) => (
               <>
                 {isActive && <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-purple-50 dark:from-blue-900/40 dark:to-purple-900/20 opacity-100"></div>}
                 {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-600 to-purple-600"></div>}
                 <div className="relative z-10 flex items-center gap-3 w-full group-hover:translate-x-1 transition-transform">
                   <div className={`${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 group-hover:text-blue-500'}`}>{item.icon}</div>
                   {expanded && <span className="whitespace-nowrap">{item.name}</span>}
                 </div>
               </>
             )}
           </NavLink>
        ))}
      </nav>

      {expanded && (
        <div className="p-4 mb-4 shrink-0">
          <div className="p-5 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-dark-900 dark:to-dark-800 text-white shadow-2xl relative overflow-hidden border border-slate-700">
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full blur-xl opacity-50 pointer-events-none"></div>
            <Sparkles className="w-6 h-6 text-purple-400 mb-3 relative z-10" />
            <p className="text-sm font-bold tracking-wide relative z-10 truncate">{user?.full_name || 'CareerPilot Member'}</p>
            <p className="text-xs text-slate-400 mb-4 mt-1 relative z-10 font-medium tracking-wide truncate">{user?.domain || 'All templates unlocked'}</p>
            <button onClick={() => { navigate('/integrations'); if (window.innerWidth < 768) setIsMobileMenuOpen(false); }} className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-[10px] font-black tracking-widest uppercase rounded-xl hover:shadow-[0_4px_20px_rgb(147,51,234,0.4)] transition-all outline-none border border-white/10 ring-0 pb-2">Manage Account</button>
          </div>
        </div>
      )}

      <div className="p-4 border-t border-slate-200/50 dark:border-dark-700/50 shrink-0 mt-auto">
        <button onClick={logout} className="w-full flex items-center justify-center gap-2 p-2 rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
          <LogOut className="w-5 h-5" />
          {expanded && <span className="font-semibold text-sm">Logout</span>}
        </button>
      </div>
    </div>
    </>
  );
};

export default Sidebar;
