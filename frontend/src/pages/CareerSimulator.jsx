import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Briefcase, TrendingUp, DollarSign, Building2, 
  MapPin, Award, Star, ArrowRight, Loader2, Target
} from 'lucide-react';
import { useAuth } from '../components/AuthContext';
import { apiUrl, parseApiError } from '../config/api';

const CareerSimulator = () => {
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [experience, setExperience] = useState('Entry Level (0-2 years)');
  const [skills, setSkills] = useState('');
  const [location, setLocation] = useState('Remote');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const { token } = useAuth();
  const navigate = useNavigate();

  const handleSimulate = async (e) => {
    e.preventDefault();
    if (!targetRole || !skills) return;
    
    setIsLoading(true);
    setResults(null);
    setError('');
    try {
      const skillsArray = skills.split(',').map(s => s.trim()).filter(s => s);
      const payload = {
        target_role: targetRole,
        experience_level: experience,
        skills: skillsArray,
        location
      };

      const res = await fetch(apiUrl('/api/simulator/career-path'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(await parseApiError(res, 'Simulation failed'));
      }
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Could not run simulation.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto animate-fade-in relative z-10 w-full mb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 tracking-tight">
          AI Career Simulator & Salary Estimator
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl text-sm md:text-base">
          Simulate your career trajectory, discover salary estimates, and uncover exactly what top-tier companies demand from your profile.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl border border-slate-200 dark:border-dark-700/50 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-500" />
              Configure Simulation
            </h2>
            <form onSubmit={handleSimulate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Target Role</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <select
                    required
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="pl-9 w-full rounded-xl border border-slate-200 dark:border-dark-600 bg-white dark:bg-dark-900 px-4 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:text-slate-200 outline-none transition-all appearance-none"
                  >
                    <option value="" disabled>Select a role...</option>
                    <option value="Full Stack Developer">Full Stack Developer</option>
                    <option value="Frontend Developer">Frontend Developer</option>
                    <option value="Backend Developer">Backend Developer</option>
                    <option value="Data Scientist">Data Scientist</option>
                    <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                    <option value="DevOps Engineer">DevOps Engineer</option>
                    <option value="Cloud Architect">Cloud Architect</option>
                    <option value="Product Manager">Product Manager</option>
                    <option value="UI/UX Designer">UI/UX Designer</option>
                    <option value="Cybersecurity Analyst">Cybersecurity Analyst</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Experience Level</label>
                <div className="relative">
                  <TrendingUp className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="pl-9 w-full rounded-xl border border-slate-200 dark:border-dark-600 bg-white dark:bg-dark-900 px-4 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:text-slate-200 outline-none transition-all"
                  >
                    <option>Entry Level (0-2 years)</option>
                    <option>Mid-Level (3-5 years)</option>
                    <option>Senior (6-9 years)</option>
                    <option>Lead/Principal (10+ years)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current Skills (comma separated)</label>
                <div className="relative">
                  <Award className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    className="pl-9 w-full rounded-xl border border-slate-200 dark:border-dark-600 bg-white dark:bg-dark-900 px-4 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:text-slate-200 outline-none transition-all"
                    placeholder="e.g. React, Node.js, AWS"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Location / Market</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="pl-9 w-full rounded-xl border border-slate-200 dark:border-dark-600 bg-white dark:bg-dark-900 px-4 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:text-slate-200 outline-none transition-all appearance-none"
                  >
                    <option value="Remote">Remote</option>
                    <option value="San Francisco, USA">San Francisco, USA</option>
                    <option value="New York, USA">New York, USA</option>
                    <option value="London, UK">London, UK</option>
                    <option value="Berlin, Germany">Berlin, Germany</option>
                    <option value="Bangalore, India">Bangalore, India</option>
                    <option value="Delhi, India">Delhi, India</option>
                    <option value="Hyderabad, India">Hyderabad, India</option>
                    <option value="Pune, India">Pune, India</option>
                    <option value="Toronto, Canada">Toronto, Canada</option>
                    <option value="Sydney, Australia">Sydney, Australia</option>
                    <option value="Dubai, UAE">Dubai, UAE</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 font-medium transition-all shadow-md shadow-indigo-500/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Run AI Simulation"}
              </button>
              {error && (
                <p className="text-xs font-semibold text-red-500 mt-2">{error}</p>
              )}
            </form>
          </div>

          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 shadow-lg shadow-purple-500/20 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <Star className="w-24 h-24" />
            </div>
            <h2 className="text-xl font-bold mb-2 relative z-10">AI Career Report</h2>
            <p className="text-indigo-100 text-sm mb-4 relative z-10">
              Generate a highly detailed, printable PDF-compatible document analyzing your entire profile, suggesting perfect internships and roles.
            </p>
            <button 
              onClick={() => navigate('/report')}
              className="w-full bg-white text-indigo-600 py-2.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors shadow-sm"
            >
              Generate Full Report <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Results Display */}
        <div className="lg:col-span-2 space-y-6">
          {!results && !isLoading && (
            <div className="bg-slate-50 dark:bg-dark-800/40 border border-dashed border-slate-300 dark:border-dark-600 rounded-2xl h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 transition-all">
              <div className="w-16 h-16 bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-slate-200 dark:border-dark-700 flex items-center justify-center mb-4">
                <TrendingUp className="w-8 h-8 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">Awaiting Simulation</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-sm">Enter your target role and skills to see AI-predicted salaries and career progressions.</p>
            </div>
          )}

          {isLoading && (
            <div className="bg-white/50 dark:bg-dark-800/40 border border-slate-200 dark:border-dark-700 rounded-2xl h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
              <p className="text-slate-600 dark:text-slate-300 animate-pulse font-medium">Crunching market data and simulated paths...</p>
            </div>
          )}

          {results && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl border border-slate-200 dark:border-dark-700/50 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-500/20 rounded-2xl flex items-center justify-center shrink-0 border border-green-200 dark:border-green-500/30">
                  <DollarSign className="w-10 h-10 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">Estimated Market Salary</p>
                  <h2 className="text-4xl font-black text-slate-800 dark:text-slate-100 tracking-tight">{results.salary_range}</h2>
                  <p className="text-xs text-slate-500 mt-2 bg-slate-100 dark:bg-dark-700 inline-block px-2 py-1 rounded-md">Based on exact skills in {location}</p>
                </div>
              </div>

              <div className="bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl border border-slate-200 dark:border-dark-700/50 rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-500" /> Projected Promotion Track
                </h3>
                <div className="relative">
                  <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 dark:bg-dark-700 -translate-y-1/2 rounded-full hidden md:block"></div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
                    {results.promotion_track?.map((role, idx) => (
                      <div key={idx} className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-600 rounded-xl p-4 shadow-sm relative group hover:-translate-y-1 transition-all">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm mb-3">
                          {idx + 1}
                        </div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-200">{role}</h4>
                        {idx < results.promotion_track.length - 1 && (
                          <div className="hidden md:block absolute top-1/2 -right-4 text-slate-300 dark:text-dark-600 -translate-y-1/2">
                            <ArrowRight className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl border border-slate-200 dark:border-dark-700/50 rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-purple-500" /> Target Company Requirements (Gaps)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {results.company_requirements?.map((req, idx) => (
                    <div key={idx} className="bg-slate-50 dark:bg-dark-800 rounded-xl p-5 border border-slate-200 dark:border-dark-700">
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-3 text-lg">{req.company}</h4>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">Missing Skills to Learn:</p>
                      <ul className="space-y-2">
                        {req.gaps?.map((gap, gIdx) => (
                          <li key={gIdx} className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span> {gap}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CareerSimulator;
