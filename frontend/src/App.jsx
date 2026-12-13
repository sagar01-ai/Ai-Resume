import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ResumeBuilder from './pages/ResumeBuilder';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import JobFinder from './pages/JobFinder';
import InterviewPrep from './pages/InterviewPrep';
import FloatingChatbot from './components/FloatingChatbot';
import { NotificationProvider } from './components/NotificationContext';
import { AuthProvider, useAuth } from './components/AuthContext';
import AuthPage from './pages/AuthPage';
import Integrations from './pages/Integrations';
import DomainSelection from './pages/DomainSelection';
import CareerSimulator from './pages/CareerSimulator';
import CareerReportDoc from './pages/CareerReportDoc';

const AppContent = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-dark-900 w-full">
        <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<AuthPage />} />
      </Routes>
    );
  }

  if (user && !user.domain) {
    return <DomainSelection />;
  }

  return (
    <div className="flex bg-slate-50 dark:bg-dark-900 text-slate-800 dark:text-slate-200 font-sans overflow-hidden min-h-screen relative selection:bg-primary-500/30 w-full">
      <div className="fixed top-0 left-0 w-full h-96 bg-gradient-to-b from-primary-500/5 to-transparent pointer-events-none -z-10"></div>
      <div className="fixed -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none -z-10"></div>
      <div className="fixed top-[20%] right-[0%] w-[30%] h-[40%] rounded-full bg-purple-500/10 blur-[100px] pointer-events-none -z-10"></div>

      {/* Mobile Top Navbar */}
      <div className="md:hidden fixed top-0 w-full h-16 bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-dark-700/50 flex items-center justify-between px-4 z-40">
        <h1 className="text-lg font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 tracking-tight whitespace-nowrap">AI-Integrated Career Growth Platform</h1>
        <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-700 text-slate-500 transition-colors">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <Sidebar isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />
      <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10 z-0 h-[calc(100vh-4rem)] md:h-screen mt-16 md:mt-0 custom-scrollbar relative">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/builder" element={<ResumeBuilder />} />
          <Route path="/analyzer" element={<ResumeAnalyzer />} />
          <Route path="/jobs" element={<JobFinder />} />
          <Route path="/interview" element={<InterviewPrep />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/simulator" element={<CareerSimulator />} />
          <Route path="/report" element={<CareerReportDoc />} />
        </Routes>
      </main>
      
      <FloatingChatbot />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <AppContent />
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
