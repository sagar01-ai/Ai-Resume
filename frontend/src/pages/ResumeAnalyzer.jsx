import { UploadCloud, CheckCircle, AlertTriangle, Briefcase, Target } from 'lucide-react';
import { useState } from 'react';
import { apiUrl, parseApiError } from '../config/api';

const ResumeAnalyzer = () => {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleUpload = async (file) => {
    if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a valid PDF file.');
      return;
    }

    setAnalyzing(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(apiUrl('/api/resume/analyze'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setResult(data);
      } else {
        setError(await parseApiError(response, 'Failed to analyze resume.'));
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to FastAPI server. Please make sure the backend is running.');
    } finally {
      setAnalyzing(false);
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  };

  const onFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleUpload(e.target.files[0]);
    }
  };

  const matchedSkills = Array.isArray(result?.matched_skills) ? result.matched_skills : [];
  const missingSkills = Array.isArray(result?.missing_skills) ? result.missing_skills : [];
  const suggestions = Array.isArray(result?.suggestions) ? result.suggestions : [];

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500 pb-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">ATS Resume Analyzer</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Upload your resume to see how it performs against applicant tracking systems.</p>
      </div>

      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`bg-white dark:bg-dark-800 p-10 rounded-3xl border-2 border-dashed transition-all duration-300 text-center flex flex-col items-center justify-center mb-8 ${isDragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10 scale-[1.02]' : 'border-slate-200 dark:border-dark-600'} ${result ? 'min-h-[250px]' : 'min-h-[400px]'}`}
      >
        <div className={`w-20 h-20 bg-primary-50 dark:bg-primary-900/30 text-primary-500 rounded-full flex items-center justify-center mb-6 transition-transform ${isDragging ? 'scale-110' : ''}`}>
          <UploadCloud className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold dark:text-white mb-2">{isDragging ? 'Drop it right here!' : 'Drop your resume here to scan'}</h3>
        <p className="text-slate-500 dark:text-slate-400 max-w-md mb-8">Supports PDF files up to 5MB. We'll extract the text and calculate your real ATS score.</p>
        <label className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center gap-2">
          {analyzing ? <span className="animate-pulse">Parsing PDF...</span> : 'Select PDF from System'}
          <input type="file" className="hidden" accept=".pdf" onChange={onFileSelect} disabled={analyzing} />
        </label>
        {error && (
          <p className="mt-4 text-sm font-semibold text-red-500">{error}</p>
        )}
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-8 duration-700">
          <div className="bg-white dark:bg-dark-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-dark-700 flex flex-col items-center justify-center text-center">
            <h2 className="text-lg font-semibold text-slate-500 dark:text-slate-400 mb-6">Overall ATS Score</h2>

            <div className="relative w-48 h-48 mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" className="text-slate-100 dark:text-dark-700" strokeWidth="10" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" className={result.score >= 70 ? 'text-green-500' : result.score >= 45 ? 'text-amber-500' : 'text-red-500'} strokeWidth="10" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * result.score) / 100} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-bold text-slate-800 dark:text-white">{result.score}</span>
                <span className="text-sm text-slate-500">/ 100</span>
              </div>
            </div>

            <p className="text-slate-600 dark:text-slate-300">Your resume was processed successfully and saved to your dashboard.</p>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-dark-700">
              <h3 className="text-lg font-bold dark:text-white flex items-center gap-2 mb-4"><CheckCircle className="w-5 h-5 text-green-500" /> Matched Strengths & Skills</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {matchedSkills.length > 0 ? (
                  matchedSkills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg border border-green-200 dark:border-green-800/30 text-xs font-bold">
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No specific strengths returned.</p>
                )}
              </div>
              {suggestions.length > 0 && (
                <ul className="space-y-2 mt-4 pt-4 border-t border-slate-100 dark:border-dark-700">
                  {suggestions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-slate-700 dark:text-slate-300 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0"></div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-dark-700">
              <h3 className="text-lg font-bold dark:text-white flex items-center gap-2 mb-4"><AlertTriangle className="w-5 h-5 text-amber-500" /> Areas for Improvement</h3>
              <div className="p-4 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/30">
                <h4 className="font-semibold text-amber-800 dark:text-amber-400 mb-1">Recommended Missing Keywords</h4>
                <p className="text-sm text-amber-700/80 dark:text-amber-400/80 mb-3">Adding these skills or achievements can improve your ATS match rate:</p>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  {missingSkills.length > 0 ? (
                    missingSkills.map((skill, idx) => (
                      <span key={idx} className="px-2.5 py-1 bg-white dark:bg-dark-800 rounded border border-amber-200 dark:border-dark-600 text-amber-700 dark:text-amber-400">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-amber-700 dark:text-amber-400">Great coverage!</span>
                  )}
                </div>
              </div>
            </div>

            {result.matched_jobs && result.matched_jobs.length > 0 && (
              <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-dark-700">
                <h3 className="text-lg font-bold dark:text-white flex items-center gap-2 mb-4"><Briefcase className="w-5 h-5 text-purple-500" /> Job Roles For You</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {result.matched_jobs.map((job, idx) => (
                    <span key={idx} className="px-4 py-2 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-xl border border-purple-100 dark:border-purple-800/30 text-sm font-bold shadow-sm">{job}</span>
                  ))}
                </div>

                {result.application_criteria && (
                  <div className="mt-4 p-4 bg-slate-50 dark:bg-dark-700/50 rounded-xl border border-slate-100 dark:border-dark-600">
                    <h4 className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300 text-sm mb-2"><Target className="w-4 h-4 text-slate-500" /> Application Criteria</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{result.application_criteria}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeAnalyzer;
