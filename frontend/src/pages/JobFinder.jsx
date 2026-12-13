import { Search, MapPin, DollarSign, Briefcase, ExternalLink, RefreshCw, LayoutGrid, Award, CheckCircle2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthContext';
import { apiUrl } from '../config/api';

const JobFinder = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(user?.domain || '');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('job');
  
  const fetchJobs = async (searchQuery = '', locationQuery = '', currentType = 'job') => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/jobs?search=${encodeURIComponent(searchQuery)}&location=${encodeURIComponent(locationQuery)}&type=${currentType}`));
      const data = await res.json();
      setJobs(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs(search, location, jobType);
    // eslint-disable-next-line
  }, [jobType]);

  const handleApply = (job) => {
    window.open(job.apply_url, "_blank");
  };

  const getSourceBadgeColor = (source) => {
    if (!source) return "bg-slate-800 text-white";
    if (source.toLowerCase() === 'internshala') return "bg-blue-500 text-white";
    if (source.toLowerCase() === 'indeed') return "bg-indigo-600 text-white";
    return "bg-slate-900 text-white";
  };

  return (
    <div className="animate-in fade-in duration-500 min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-blue-900 to-slate-900 text-white p-10 mb-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 left-0 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">Discover Opportunities<span className="text-blue-400">.</span></h1>
          <p className="text-blue-100/80 text-lg mb-8 max-w-xl">Search thousands of jobs and internships aggregated from Indeed, Internshala, and Remotive inside a single premium interface.</p>
          
          <div className="flex flex-col sm:flex-row gap-3 bg-white/10 p-2 rounded-2xl backdrop-blur-md border border-white/20 shadow-inner">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50" />
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchJobs(search, location, jobType)}
                placeholder="Search 'Frontend', 'Marketing', etc..." 
                className="w-full pl-12 pr-4 py-3 bg-transparent text-white placeholder-white/50 outline-none font-medium" 
              />
            </div>
            <div className="flex-1 relative sm:border-l border-white/10">
              <MapPin className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50" />
              <input 
                type="text" 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchJobs(search, location, jobType)}
                placeholder="City, state, or 'Remote'" 
                className="w-full pl-12 pr-4 py-3 bg-transparent text-white placeholder-white/50 outline-none font-medium" 
              />
            </div>
            <button onClick={() => fetchJobs(search, location, jobType)} disabled={loading} className="px-8 py-3 bg-blue-500 hover:bg-blue-600 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)] flex items-center justify-center gap-2">
              {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : 'Search'}
            </button>
          </div>

          <div className="mt-8 flex gap-3">
             <button onClick={() => setJobType('job')} className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all ${jobType === 'job' ? 'bg-white text-blue-600 shadow-lg' : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'}`}>Full-Time Jobs</button>
             <button onClick={() => setJobType('internship')} className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all ${jobType === 'internship' ? 'bg-white text-blue-600 shadow-lg' : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'}`}>Internships</button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold dark:text-white flex items-center gap-2"><LayoutGrid className="w-5 h-5 text-primary-500"/> Recommended for you</h2>
        <span className="text-sm font-semibold text-slate-500">{jobs.length} Results</span>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 text-slate-400">
          <RefreshCw className="w-12 h-12 animate-spin mb-4 text-primary-500" />
          <p className="font-medium animate-pulse">Aggregating from multiple sources...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center p-20 text-slate-500 bg-white dark:bg-dark-800 rounded-3xl border border-dashed border-slate-200 dark:border-dark-700">
           No jobs found. Try adjusting your search keywords!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="group bg-white dark:bg-dark-800 rounded-3xl shadow-lg hover:shadow-2xl border border-slate-100 dark:border-dark-700 cursor-pointer overflow-hidden flex flex-col transition-all duration-300 transform hover:-translate-y-1"
            >
              {/* Image Banner Header */}
              <div className="h-32 w-full relative overflow-hidden bg-slate-200 dark:bg-dark-700">
                {job.banner_image && (
                   <img src={job.banner_image} alt="Banner" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                
                {job.source && (
                   <span className={`absolute top-4 right-4 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg ${getSourceBadgeColor(job.source)}`}>
                     {job.source}
                   </span>
                )}
                
                {/* Logo floating over banner */}
                <div className="absolute -bottom-6 left-6 w-14 h-14 bg-white rounded-2xl shadow-xl flex items-center justify-center p-1 border border-slate-100 z-10">
                  {job.logo ? <img src={job.logo} alt={job.company} className="w-full h-full object-contain rounded-xl" /> : <div className="text-xl font-black text-slate-300">{job.company.charAt(0)}</div>}
                </div>
              </div>

              {/* Card Body */}
              <div className="pt-10 p-6 flex flex-col flex-1">
                <p className="text-xs font-bold text-slate-400 mb-1">{job.company}</p>
                <h3 className="text-lg font-black text-slate-800 dark:text-white line-clamp-2 leading-tight mb-4">{job.title}</h3>
                
                <div className="space-y-2 mb-6 flex-1">
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 font-medium">
                    <MapPin className="w-4 h-4 text-slate-400" /> {job.location}
                  </div>
                  {job.salary && job.salary !== "Competitive" && (
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 font-medium">
                      <DollarSign className="w-4 h-4 text-green-500" /> {job.salary}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 font-medium">
                    <Briefcase className="w-4 h-4 text-blue-500" /> {job.type}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4 overflow-hidden h-[24px]">
                  {job.tags.map((tag, i) => (
                    <span key={i} className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-slate-100 dark:bg-dark-700 text-slate-600 dark:text-slate-300 rounded-md whitespace-nowrap">
                      {tag}
                    </span>
                  ))}
                </div>

                {(job.eligibility || job.criteria) ? (
                  <div className="mb-5 space-y-3 p-3 bg-slate-50 dark:bg-dark-900/50 rounded-xl border border-slate-100 dark:border-dark-700/50 flex-1">
                    {job.eligibility && (
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 flex items-center gap-1"><Award className="w-3 h-3"/> Eligibility</div>
                        <ul className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          {job.eligibility.slice(0, 2).map((item, i) => <li key={i}>• {item}</li>)}
                        </ul>
                      </div>
                    )}
                    {job.criteria && (
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-green-500"/> Criteria</div>
                        <ul className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          {job.criteria.slice(0, 2).map((item, i) => <li key={i}>• {item}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex-1"></div>
                )}

                <button onClick={() => handleApply(job)} className="w-full py-3 bg-slate-900 dark:bg-primary-600 hover:bg-slate-800 dark:hover:bg-primary-500 text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md">
                  Apply Now <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobFinder;
