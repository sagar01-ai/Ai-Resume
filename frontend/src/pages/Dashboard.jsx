import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Briefcase, TrendingUp, Cpu, ExternalLink, Activity, Target } from 'lucide-react';
import { useAuth } from '../components/AuthContext';
import { apiUrl } from '../config/api';

const StatCard = ({ title, value, icon, trend, colorClass, onClick }) => (
  <div onClick={onClick} className="bg-white/60 dark:bg-dark-800/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-dark-700/50 hover:-translate-y-1 transition-transform group cursor-pointer relative overflow-hidden">
    <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-20 ${colorClass}`}></div>
    <div className="flex items-center justify-between mb-4 relative z-10">
      <div className={`p-3.5 rounded-2xl ${colorClass}`}>
        {icon}
      </div>
      <span className="text-sm font-bold text-green-500 bg-green-50 dark:bg-green-500/10 px-3 py-1 rounded-full">{trend}</span>
    </div>
    <h3 className="text-3xl font-black text-slate-800 dark:text-white mb-2 relative z-10">{value}</h3>
    <p className="text-[14px] font-medium text-slate-500 dark:text-slate-400 relative z-10">{title}</p>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [liveJobs, setLiveJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [analysis, setAnalysis] = useState(null);
  const [githubData, setGithubData] = useState(null);
  const [leetcodeData, setLeetcodeData] = useState(null);
  const [quizHistory, setQuizHistory] = useState([]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const domainQuery = user?.domain ? `&search=${encodeURIComponent(user.domain)}` : '';
        const response = await fetch(apiUrl(`/api/jobs?limit=4${domainQuery}`));
        if (response.ok) {
          const data = await response.json();
          setLiveJobs(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        console.error('Failed to fetch jobs', e);
      } finally {
        setLoadingJobs(false);
      }
    };

    const fetchAnalysis = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const response = await fetch(apiUrl('/api/resume/analysis'), {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const data = await response.json();
        if (data && data.score) {
          setAnalysis(data);
        }
      } catch (e) {
        console.error('Failed to fetch analysis', e);
      }
    };

    const fetchIntegrations = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const response = await fetch(apiUrl('/api/profile/integrations'), {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const data = await response.json();

        if (data.github) {
          const ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(data.github)}`);
          if (ghRes.ok) setGithubData(await ghRes.json());
        }
        if (data.leetcode) {
          const lcRes = await fetch(`https://alfa-leetcode-api.onrender.com/${encodeURIComponent(data.leetcode)}`);
          if (lcRes.ok) {
            const lc = await lcRes.json();
            if (lc && !lc.errors) setLeetcodeData(lc);
          }
        }
      } catch (e) {
        console.error('Failed to fetch integrations', e);
      }
    };

    const fetchQuizHistory = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const response = await fetch(apiUrl('/api/profile/quiz-history'), {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const data = await response.json();
        setQuizHistory(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('Failed to fetch quiz history', e);
      }
    };

    fetchJobs();
    fetchAnalysis();
    fetchIntegrations();
    fetchQuizHistory();
  }, [user?.email, user?.domain]);

  const totalQuizzes = quizHistory?.length || 0;
  const recentQuiz = totalQuizzes > 0 ? quizHistory[totalQuizzes - 1] : null;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-10">
      {/* Hero Banner */}
      <div className="relative w-full h-[260px] rounded-[2rem] overflow-hidden mb-10 shadow-2xl group border border-slate-200/50 dark:border-dark-700/50 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
        <img
          src="/career_ai_poster.png"
          alt="AI Career Future"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[3s] ease-out object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-slate-900 to-transparent"></div>

        <div className="absolute inset-0 p-8 md:p-10 flex flex-col justify-end">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3.5 py-1.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-[11px] font-black tracking-[0.2em] uppercase backdrop-blur-md flex items-center gap-2">
              <Activity className="w-3 h-3" /> Live Workspace
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white drop-shadow-md tracking-tight mb-3">
            Welcome back, {user?.full_name?.split(' ')[0] || 'User'}!
          </h1>
          <p className="text-[16px] text-slate-300 font-medium max-w-xl text-shadow-sm leading-relaxed">
            Your AI-powered {user?.domain ? <span className="text-purple-400 font-bold">{user.domain}</span> : 'career'} assistant is actively monitoring the market for new opportunities tailored for your specific skillset.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
        <StatCard onClick={() => navigate('/integrations')} title="GitHub Repos" value={githubData ? githubData.public_repos : 'Connect'} icon={<Activity className="w-6 h-6 text-slate-800 dark:text-slate-300" />} trend={githubData ? 'Live Sync' : 'Action Required'} colorClass="bg-slate-200 dark:bg-slate-700/40" />
        <StatCard onClick={() => navigate('/integrations')} title="LeetCode Solved" value={leetcodeData ? (leetcodeData.totalSolved ?? 'Synced') : 'Connect'} icon={<Cpu className="w-6 h-6 text-orange-500 dark:text-orange-300" />} trend={leetcodeData?.ranking ? `Rank: ${leetcodeData.ranking}` : 'Action Required'} colorClass="bg-orange-100 dark:bg-orange-900/40" />
        <StatCard onClick={() => navigate('/interview')} title="Quiz Progress" value={recentQuiz ? `${recentQuiz.score}/${recentQuiz.total}` : 'Start'} icon={<TrendingUp className="w-6 h-6 text-blue-500 dark:text-blue-300" />} trend={totalQuizzes > 0 ? 'Active' : 'Prep Now'} colorClass="bg-blue-100 dark:bg-blue-900/40" />
        <StatCard onClick={() => navigate('/simulator')} title="Market Heat" value={analysis?.score > 70 ? 'Top 10%' : 'Growing'} icon={<TrendingUp className="w-6 h-6 text-red-500 dark:text-red-300" />} trend="High Demand" colorClass="bg-red-100 dark:bg-red-900/40" />
        <StatCard onClick={() => navigate('/analyzer')} title="Latest ATS Score" value={analysis ? `${analysis.score}` : 'TBD'} icon={<FileText className="w-6 h-6 text-emerald-600 dark:text-emerald-300" />} trend={analysis ? 'Real AI' : 'Scan Now'} colorClass="bg-emerald-100 dark:bg-emerald-900/40" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white/60 dark:bg-dark-800/60 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-dark-700/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-blue-500/10 to-purple-500/10 blur-[60px] rounded-full -z-10"></div>

          <div className="flex justify-between items-center mb-8">
            <h2 className="text-[22px] font-black dark:text-white flex items-center gap-3 tracking-tight">
              Live Opportunities
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
            </h2>
            <Link to="/jobs" className="text-[13px] font-black text-purple-600 dark:text-purple-400 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-500/10 px-4 py-2 rounded-xl transition-all uppercase tracking-widest">View market →</Link>
          </div>

          <div className="space-y-4">
            {loadingJobs ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-[90px] bg-slate-100/50 dark:bg-dark-700/30 rounded-2xl animate-pulse border border-slate-100 dark:border-dark-600/50"></div>
                ))}
              </div>
            ) : liveJobs.length > 0 ? (
              liveJobs.map((job) => (
                <div key={job.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-2xl border border-slate-200/60 dark:border-dark-600/50 bg-white/60 dark:bg-dark-700/40 hover:bg-white dark:hover:bg-dark-700 hover:border-purple-300 dark:hover:border-purple-500/50 transition-all hover:shadow-lg hover:shadow-purple-500/5 group relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-transparent group-hover:bg-gradient-to-b group-hover:from-blue-500 group-hover:to-purple-500 transition-colors duration-300"></div>

                  <div className="flex items-center gap-5 mb-4 sm:mb-0">
                    <img src={job.logo} alt={job.company} className="w-14 h-14 rounded-2xl object-contain bg-white p-2 border border-slate-100 dark:border-dark-600 shadow-sm" />
                    <div>
                      <h4 className="font-bold text-[16px] dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors tracking-tight">{job.title}</h4>
                      <p className="text-[14px] text-slate-500 font-medium mt-0.5">{job.company} <span className="mx-1">•</span> {job.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="hidden md:inline-block px-3 py-1.5 rounded-xl text-[11px] font-black tracking-widest uppercase bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20">{job.source}</span>
                    <a href={job.apply_url} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-dark-600 flex items-center justify-center text-slate-400 group-hover:bg-purple-100 dark:group-hover:bg-purple-500/20 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-slate-500 font-medium bg-slate-50 dark:bg-dark-700/20 rounded-2xl border border-dashed border-slate-200 dark:border-dark-600">No live jobs fetched right now. Please check backend.</div>
            )}
          </div>
        </div>

        <div className="bg-white/60 dark:bg-dark-800/60 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-dark-700/50 relative overflow-hidden flex flex-col h-full">
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-purple-500/10 to-pink-500/10 blur-[60px] rounded-full -z-10"></div>

          <h2 className="text-[22px] font-black mb-8 dark:text-white flex items-center gap-3 tracking-tight">
            <div className="p-2 bg-purple-100 dark:bg-purple-500/20 rounded-xl text-purple-600 dark:text-purple-400">
              <Cpu className="w-5 h-5" />
            </div>
            AI Insights
          </h2>

          <div className="space-y-5 flex-1">
            {analysis ? (
              <>
                <div className="p-6 bg-gradient-to-br from-indigo-50/80 to-blue-50/80 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute -right-4 -top-4 text-indigo-500/10 rotate-12 group-hover:scale-125 group-hover:rotate-6 transition-all duration-500"><Target className="w-32 h-32" /></div>
                  <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2.5 relative z-10 text-[16px]">AI Suggestion</h4>
                  <p className="text-[14px] text-indigo-700 dark:text-indigo-400/80 mb-5 font-medium leading-relaxed relative z-10">{analysis.suggestions && analysis.suggestions[0] ? analysis.suggestions[0] : 'Run a deeper ATS scan to get highly tailored text suggestions.'}</p>
                  <Link to="/builder" className="inline-flex text-[12px] font-black text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors uppercase tracking-[0.15em] relative z-10 items-center gap-1">Optimize Resume <ExternalLink className="w-3 h-3 ml-1" /></Link>
                </div>

                <div className="p-6 bg-gradient-to-br from-purple-50/80 to-pink-50/80 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl border border-purple-100 dark:border-purple-500/20 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute -right-4 -top-4 text-purple-500/10 rotate-12 group-hover:scale-125 group-hover:rotate-6 transition-all duration-500"><Briefcase className="w-32 h-32" /></div>
                  <h4 className="font-bold text-purple-900 dark:text-purple-300 mb-2.5 relative z-10 text-[16px]">Missing Market Skills</h4>
                  <div className="text-[14px] text-purple-700 dark:text-purple-400/80 mb-5 font-medium leading-relaxed relative z-10 flex flex-wrap gap-2">
                    {analysis.missing_skills && analysis.missing_skills.length > 0
                      ? analysis.missing_skills.map((skill, i) => <span key={i} className="px-2 py-1 bg-white/50 border border-purple-200 dark:bg-dark-800/50 dark:border-purple-500/30 rounded text-xs">{skill}</span>)
                      : 'You have all major keywords present!'}
                  </div>
                  <Link to="/jobs" className="inline-flex text-[12px] font-black text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300 transition-colors uppercase tracking-[0.15em] relative z-10 items-center gap-1">Scout Roles <ExternalLink className="w-3 h-3 ml-1" /></Link>
                </div>
              </>
            ) : (
              <div className="p-6 bg-slate-50 dark:bg-dark-700/20 rounded-2xl border border-dashed border-slate-200 dark:border-dark-600 text-center flex flex-col items-center justify-center h-full">
                <Target className="w-10 h-10 text-slate-300 dark:text-dark-500 mb-3" />
                <p className="text-sm text-slate-500 font-medium">Head over to the ATS Analyzer to generate real-time AI Insights based on your resume.</p>
                <Link to="/analyzer" className="mt-4 px-4 py-2 bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-purple-200 transition-colors">Scan Resume</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
