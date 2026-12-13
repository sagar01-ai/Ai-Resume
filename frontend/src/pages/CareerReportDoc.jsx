import { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthContext';
import { apiUrl } from '../config/api';
import { Loader2, Printer, FileText, CheckCircle2, ChevronRight, Briefcase, Target, Download } from 'lucide-react';

const CareerReportDoc = () => {
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await fetch(apiUrl('/api/simulator/comprehensive-report'), {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to generate report');
        const data = await res.json();
        setReport(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReport();
  }, [token]);

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">Analyzing Your Enitre Profile...</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Kari AI is compiling your comprehensive career document.</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-8 text-center bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl">
        <h3 className="font-bold">Error Generating Report</h3>
        <p>{error || "Could not generate report."}</p>
      </div>
    );
  }

  const exportToDoc = () => {
    if (!report) return;
    
    // Create HTML structure for DOC file
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Career Report</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: auto; padding: 20px;}
        h1 { color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; font-size: 24pt;}
        h2 { color: #1e293b; margin-top: 24px; font-size: 16pt; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; }
        h3 { color: #0f172a; font-size: 14pt; margin-bottom: 5px; }
        p, li { font-size: 11pt; color: #475569; }
        .highlight { background-color: #f8fafc; padding: 15px; border-left: 4px solid #8b5cf6; margin: 10px 0; }
        ul { list-style-type: none; padding-left: 0; }
        li { margin-bottom: 15px; background: #f8fafc; padding: 10px; border-radius: 5px; border-left: 3px solid #cbd5e1; }
      </style>
      </head>
      <body>
        <h1>${report.title || 'AI Career Document'}</h1>
        
        <h2>Executive Summary</h2>
        <p>${report.summary || 'Summary unavailable.'}</p>
        
        <h2>Technical Arsenal Evaluation</h2>
        <div class="highlight">
          <p>${report.skills_analysis || 'Skills analysis unavailable.'}</p>
        </div>
        
        <h2>Suggested Market Roles</h2>
        <ul>
          ${report.suggested_jobs?.map(job => `<li><h3>${job.title}</h3><p>${job.reason}</p></li>`).join('') || '<li>No suggested roles found.</li>'}
        </ul>
        
        <h2>Targeted Internships</h2>
        <ul>
          ${report.suggested_internships?.map(intern => `<li><h3>${intern.title}</h3><p>${intern.reason}</p></li>`).join('') || '<li>No targeted internships found.</li>'}
        </ul>
        
        <h2>Immediate Action Plan</h2>
        <ul style="list-style-type: disc; padding-left: 20px;">
          ${report.action_plan?.map(step => `<li style="background: none; border-left: none; padding: 0; margin-bottom: 5px;">${step}</li>`).join('') || '<li>No action plan available.</li>'}
        </ul>
      </body>
      </html>
    `;

    const blob = new Blob(['\uFEFF', htmlContent], {
      type: 'application/msword'
    });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.download = 'AI_Career_Report.doc';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 animate-fade-in relative z-10 w-full printable-doc">
      {/* Top Banner Non-Printable */}
      <div className="flex justify-between items-center mb-8 print:hidden">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-200">AI Career Document</h1>
          <p className="text-slate-500 text-sm">Confidential highly-detailed profile analysis.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={exportToDoc} 
            className="bg-blue-600 text-white px-4 py-2.5 rounded-xl shadow-md hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium"
          >
            <Download className="w-4 h-4" /> Download DOC
          </button>
          <button 
            onClick={() => window.print()} 
            className="bg-slate-800 dark:bg-slate-700 text-white px-5 py-2.5 rounded-xl shadow-md hover:bg-slate-900 transition-colors flex items-center gap-2 font-medium"
          >
            <Printer className="w-4 h-4" /> Print / PDF
          </button>
        </div>
      </div>

      {/* The Actual Document View */}
      <div className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 p-10 md:p-14 rounded-2xl shadow-xl space-y-10 text-slate-800 dark:text-slate-200 print:shadow-none print:border-none print:p-0">
        
        <div className="border-b-4 border-indigo-600 pb-6">
          <div className="flex items-center gap-3 text-indigo-600 mb-4">
            <FileText className="w-8 h-8" />
            <span className="font-bold tracking-widest uppercase text-sm">Official AI Analysis Report</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">{report.title}</h1>
        </div>

        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 border-b border-slate-200 dark:border-dark-700 pb-2">
            Executive Summary
          </h2>
          <p className="text-lg leading-relaxed text-slate-700 dark:text-slate-300">
            {report.summary}
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 border-b border-slate-200 dark:border-dark-700 pb-2">
            Technical Arsenal Evaluation
          </h2>
          <div className="bg-slate-50 dark:bg-dark-900 border-l-4 border-purple-500 p-6 rounded-r-xl">
            <p className="text-lg leading-relaxed text-slate-700 dark:text-slate-300 italic">
              {report.skills_analysis}
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 border-b border-slate-200 dark:border-dark-700 pb-2">
            Suggested Market Roles (Jobs)
          </h2>
          <div className="space-y-4">
            {report.suggested_jobs?.map((job, idx) => (
              <div key={idx} className="flex gap-4 items-start">
                <div className="mt-1 bg-green-100 dark:bg-green-500/20 p-2 rounded-lg text-green-600 dark:text-green-400">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">{job.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{job.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 border-b border-slate-200 dark:border-dark-700 pb-2">
            Targeted Internships
          </h2>
          <div className="space-y-4">
            {report.suggested_internships?.map((intern, idx) => (
              <div key={idx} className="flex gap-4 items-start">
                <div className="mt-1 bg-blue-100 dark:bg-blue-500/20 p-2 rounded-lg text-blue-600 dark:text-blue-400">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">{intern.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{intern.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-slate-900 dark:bg-black text-white p-8 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Target className="w-48 h-48" />
          </div>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 relative z-10">
            Immediate Action Plan
          </h2>
          <ul className="space-y-4 relative z-10">
            {report.action_plan?.map((step, idx) => (
              <li key={idx} className="flex gap-4 items-center bg-white/10 border border-white/20 p-4 rounded-xl shadow-sm backdrop-blur-md">
                <CheckCircle2 className="w-6 h-6 text-indigo-400 shrink-0" />
                <span className="text-lg text-slate-100">{step}</span>
              </li>
            ))}
          </ul>
        </section>
        
        <div className="pt-8 text-center text-sm font-medium text-slate-400">
          Generated automatically by AI-Integrated Career Growth Platform • Strict Confidentiality
        </div>
      </div>
      
      {/* Add this CSS rule dynamically just for print support to hide sidebar in print */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-doc, .printable-doc * {
            visibility: visible;
          }
          .printable-doc {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          aside, nav, header {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default CareerReportDoc;
