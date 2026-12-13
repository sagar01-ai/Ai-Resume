import React, { useState, useEffect } from 'react';
import { Terminal, Users, Code2, Save, Activity, ExternalLink, RefreshCw } from 'lucide-react';
import { useAuth } from '../components/AuthContext';
import { apiUrl } from '../config/api';

const Integrations = () => {
  useAuth();
  
  const [integrations, setIntegrations] = useState({
    github: '',
    leetcode: '',
    linkedin: ''
  });
  
  const [githubStats, setGithubStats] = useState(null);
  const [leetcodeStats, setLeetcodeStats] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Fetch saved Integrations on mount
  useEffect(() => {
    const fetchSavedLinks = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch(apiUrl('/api/profile/integrations'), {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setIntegrations(data);
          // If exist, trigger stats fetch
          if (data.github) fetchGithub(data.github);
          if (data.leetcode) fetchLeetcode(data.leetcode);
        }
      } catch (err) {
        console.error("Failed to fetch integration links:", err);
      }
    };
    fetchSavedLinks();
  }, []);

  const fetchGithub = async (username) => {
    try {
      const res = await fetch(`https://api.github.com/users/${username}`);
      if (res.ok) {
        const data = await res.json();
        setGithubStats(data);
      } else {
        setGithubStats(null);
      }
    } catch (e) {
      console.error(e);
      setGithubStats(null);
    }
  };

  const fetchLeetcode = async (username) => {
    try {
      const res = await fetch(`https://alfa-leetcode-api.onrender.com/${username}`);
      if (res.ok) {
        const data = await res.json();
        if (data && !data.errors) {
          setLeetcodeStats(data);
        } else {
          setLeetcodeStats(null);
        }
      } else {
        setLeetcodeStats(null);
      }
    } catch (e) {
      console.error(e);
      setLeetcodeStats(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(apiUrl('/api/profile/integrations'), {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(integrations)
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        
        // Refetch APIs if usernames changed
        if (integrations.github) fetchGithub(integrations.github);
        if (integrations.leetcode) fetchLeetcode(integrations.leetcode);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    setIntegrations({ ...integrations, [e.target.name]: e.target.value });
  };

  const refreshStats = () => {
    if (integrations.github) fetchGithub(integrations.github);
    if (integrations.leetcode) fetchLeetcode(integrations.leetcode);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-10 max-w-6xl mx-auto">
      <div className="mb-8 relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-900 to-purple-900 p-8 md:p-12 shadow-2xl border border-indigo-500/20">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 blur-[80px] rounded-full pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3.5 py-1.5 bg-white/10 text-indigo-100 border border-white/20 rounded-full text-[11px] font-black tracking-[0.2em] uppercase backdrop-blur-md flex items-center gap-2">
                <Activity className="w-3 h-3" /> Connection Hub
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-3">Professional Integrations</h1>
            <p className="text-indigo-200 text-sm md:text-base font-medium max-w-xl leading-relaxed">
              Link your developer and professional accounts to unlock live performance monitoring. We'll automatically build metrics to improve your ATS score and interview readiness.
            </p>
          </div>
          <button 
            onClick={refreshStats}
            className="shrink-0 flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-colors border border-white/10 backdrop-blur-md"
          >
            <RefreshCw className="w-4 h-4" /> Sync Live Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* LEFT COLUMN: Setup Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white/60 dark:bg-dark-800/60 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-dark-700/50">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl">
                <Save className="w-5 h-5" />
              </div>
              Bind Accounts
            </h2>
            
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Terminal className="w-4 h-4" /> GitHub Username
                </label>
                <input 
                  type="text" 
                  name="github"
                  value={integrations.github}
                  onChange={handleChange}
                  placeholder="e.g. torvalds"
                  className="w-full px-4 py-3 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Code2 className="w-4 h-4" /> LeetCode Username
                </label>
                <input 
                  type="text" 
                  name="leetcode"
                  value={integrations.leetcode}
                  onChange={handleChange}
                  placeholder="e.g. neetcode"
                  className="w-full px-4 py-3 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4" /> LinkedIn Profile URL
                </label>
                <input 
                  type="text" 
                  name="linkedin"
                  value={integrations.linkedin}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/..."
                  className="w-full px-4 py-3 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-sm font-medium"
                />
                <p className="text-[11px] text-slate-400 mt-2 italic">LinkedIn data is kept locally to generate smart PDF link references.</p>
              </div>
              
              <button 
                 onClick={handleSave}
                 disabled={saving}
                 className="w-full mt-4 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 hover:scale-[1.02] transition-transform flex justify-center items-center gap-2 disabled:opacity-70 disabled:scale-100"
              >
                {saving ? "Saving..." : "Save Integrations"} 
              </button>
              
              {saveSuccess && (
                <p className="text-center text-sm font-bold text-emerald-500 animate-in fade-in slide-in-from-bottom-2">
                  Integrations updated!
                </p>
              )}
            </div>
          </div>
        </div>
        
        {/* RIGHT COLUMN: Live Performance Monitor */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white/60 dark:bg-dark-800/60 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-dark-700/50 h-full flex flex-col items-center justify-center">
            
            <div className="w-full h-full">
               <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-3 w-full">
                 <div className="p-2.5 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
                   <Activity className="w-5 h-5" />
                 </div>
                 Live Performance Tracker
               </h2>

               {!integrations.github && !integrations.leetcode ? (
                  <div className="flex flex-col items-center justify-center p-10 text-center h-64 border-2 border-dashed border-slate-200 dark:border-dark-600 rounded-2xl w-full">
                    <Activity className="w-12 h-12 text-slate-300 dark:text-dark-500 mb-4" />
                    <h3 className="text-lg font-bold text-slate-500 dark:text-slate-400">No telemetry detected</h3>
                    <p className="text-sm text-slate-400 mt-2 max-w-sm">Bind your GitHub or LeetCode accounts on the left to activate the real-time performance dashboard.</p>
                  </div>
               ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                   
                   {/* GITHUB METRICS */}
                   <div className="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-600 rounded-2xl p-6 relative overflow-hidden group">
                     <div className="flex items-center justify-between mb-6">
                       <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-slate-900 dark:bg-white rounded-full flex items-center justify-center text-white dark:text-slate-900 shadow-md">
                           <Terminal className="w-5 h-5" />
                         </div>
                         <h3 className="font-bold text-slate-800 dark:text-white tracking-tight">GitHub</h3>
                       </div>
                       {githubStats && (
                         <a href={githubStats.html_url} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-500 transition-colors">
                            <ExternalLink className="w-4 h-4" />
                         </a>
                       )}
                     </div>
                     
                     {githubStats ? (
                       <div className="space-y-4">
                         <div className="flex items-center gap-4">
                           <img src={githubStats.avatar_url} alt="avatar" className="w-16 h-16 rounded-2xl border-2 border-slate-100 dark:border-dark-700" />
                           <div>
                             <p className="font-bold text-lg dark:text-white">{githubStats.name || githubStats.login}</p>
                             <p className="text-xs font-semibold text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 inline-block px-2 py-0.5 rounded-full mt-1">Status: Active</p>
                           </div>
                         </div>
                         
                         <div className="grid grid-cols-2 gap-3 mt-4">
                           <div className="bg-slate-50 dark:bg-dark-800 p-3 rounded-xl border border-slate-100 dark:border-dark-700">
                             <p className="text-[10px] uppercase font-bold text-slate-400 mb-1 tracking-widest">Repositories</p>
                             <p className="text-2xl font-black text-slate-800 dark:text-white">{githubStats.public_repos}</p>
                           </div>
                           <div className="bg-slate-50 dark:bg-dark-800 p-3 rounded-xl border border-slate-100 dark:border-dark-700">
                             <p className="text-[10px] uppercase font-bold text-slate-400 mb-1 tracking-widest">Followers</p>
                             <p className="text-2xl font-black text-slate-800 dark:text-white">{githubStats.followers}</p>
                           </div>
                         </div>
                       </div>
                     ) : integrations.github ? (
                       <div className="py-8 text-center bg-slate-50 dark:bg-dark-800/50 rounded-xl border border-slate-100 dark:border-dark-700 animate-pulse">
                         <p className="text-sm font-semibold text-slate-400">Fetching API...</p>
                         <p className="text-xs text-slate-400 mt-1">If this persists, check username.</p>
                       </div>
                     ) : (
                        <div className="py-8 text-center"><p className="text-sm font-medium text-slate-400">No account linked.</p></div>
                     )}
                   </div>

                   {/* LEETCODE METRICS */}
                   <div className="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-600 rounded-2xl p-6 flex flex-col group">
                     <div className="flex items-center justify-between mb-6">
                       <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-[#FFA116] flex items-center justify-center rounded-full text-white shadow-md shadow-orange-500/20">
                           <Code2 className="w-5 h-5" />
                         </div>
                         <h3 className="font-bold text-slate-800 dark:text-white tracking-tight">LeetCode</h3>
                       </div>
                     </div>
                     
                     {leetcodeStats ? (
                       <div className="space-y-4 flex-1">
                         
                         <div className="mb-4">
                           <p className="font-bold text-lg dark:text-white">{integrations.leetcode}</p>
                           <p className="text-xs font-semibold text-orange-500 bg-orange-50 dark:bg-orange-500/10 inline-block px-2 py-0.5 rounded-full mt-1">Global Rank: {leetcodeStats.ranking?.toLocaleString() || 'N/A'}</p>
                         </div>
                         
                         <div className="bg-slate-50 dark:bg-dark-800 p-4 rounded-xl border border-slate-100 dark:border-dark-700">
                           <div className="flex justify-between items-end mb-3">
                              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Total Solved</p>
                              <p className="text-3xl font-black text-slate-800 dark:text-white leading-none">{leetcodeStats.totalSolved || 0}</p>
                           </div>
                           {leetcodeStats.totalSolved > 0 && (
                             <>
                               <div className="w-full h-2 bg-slate-200 dark:bg-dark-700 rounded-full overflow-hidden flex">
                                  <div className="h-full bg-emerald-400" style={{ width: `${(leetcodeStats.easySolved / leetcodeStats.totalSolved) * 100}%` }}></div>
                                  <div className="h-full bg-yellow-400" style={{ width: `${(leetcodeStats.mediumSolved / leetcodeStats.totalSolved) * 100}%` }}></div>
                                  <div className="h-full bg-red-400" style={{ width: `${(leetcodeStats.hardSolved / leetcodeStats.totalSolved) * 100}%` }}></div>
                               </div>
                               <div className="flex gap-4 mt-3 text-[11px] font-bold">
                                  <span className="text-emerald-500">{leetcodeStats.easySolved} Ease</span>
                                  <span className="text-yellow-500">{leetcodeStats.mediumSolved} Med</span>
                                  <span className="text-red-500">{leetcodeStats.hardSolved} Hard</span>
                               </div>
                             </>
                           )}
                         </div>
                       </div>
                     ) : integrations.leetcode ? (
                       <div className="py-8 text-center bg-slate-50 dark:bg-dark-800/50 rounded-xl border border-slate-100 dark:border-dark-700 animate-pulse">
                         <p className="text-sm font-semibold text-slate-400">Fetching API...</p>
                         <p className="text-xs text-slate-400 mt-1">If this persists, check username.</p>
                       </div>
                     ) : (
                        <div className="py-8 text-center"><p className="text-sm font-medium text-slate-400">No account linked.</p></div>
                     )}
                   </div>
                 </div>
               )}

              {/* LINKEDIN SIMPLE DISPLAY AT BOTTOM */}
              {integrations.linkedin && (
                <div className="mt-6 flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-500/20 rounded-xl w-full">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#0077b5] flex items-center justify-center rounded-full text-white shadow-md">
                       <Users className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-sm font-bold text-blue-800 dark:text-blue-300 block">LinkedIn Connected</span>
                        <span className="text-xs text-blue-600 dark:text-blue-400">Ready for resume injection</span>
                    </div>
                  </div>
                  <a href={integrations.linkedin.startsWith('http') ? integrations.linkedin : `https://${integrations.linkedin}`} target="_blank" rel="noreferrer" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors">
                    Visit Profile
                  </a>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Integrations;
