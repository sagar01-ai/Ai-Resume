import { useState, useRef, useEffect } from 'react';
import { Download, Plus, Trash2, Sparkles, Layout, Palette, Link, Loader2, Activity, RefreshCw, Briefcase } from 'lucide-react';
import { useAuth } from '../components/AuthContext';
import { apiUrl } from '../config/api';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import TextareaAutosize from 'react-textarea-autosize';

const ResumeBuilder = () => {
  const [activeTab, setActiveTab] = useState('basics');
  const [isExporting, setIsExporting] = useState(false);
  const [isGeneratingSkills, setIsGeneratingSkills] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isCheckingATS, setIsCheckingATS] = useState(false);
  const [atsData, setAtsData] = useState(null);
  
  const [config, setConfig] = useState({
    layout: 'executive', // minimalist, executive, creative, tech, startup
    colorTheme: 'blue' // blue, slate, emerald, violet
  });
  
  const resumeRef = useRef(null);

  const { user } = useAuth();

  // Resume State
  const [data, setData] = useState({
    basics: {
      name: 'Alex Student',
      email: 'alex@example.com',
      phone: '(555) 123-4567',
      location: 'New Delhi, India',
      linkedin: 'linkedin.com/in/alex',
      github: 'github.com/alex-dev',
      summary: 'Passionate software engineer with 2+ years of experience building scalable applications using modern React and Python workflows.'
    },
    experience: [
      { id: 1, title: 'Software Engineer', company: 'TechNova Solutions', date: 'Jan 2024 - Present', description: '- Developed scalable React applications using modern hooks and context.\n- Improved performance by 30% via lazy loading.' }
    ],
    education: [
      { id: 1, school: 'State University', degree: 'B.S. Computer Science', date: 'Graduated May 2023', gpa: '3.8/4.0' }
    ],
    projects: [
      { id: 1, name: 'AI-Integrated Career Growth Platform', tech: 'React, FastAPI', link: 'github.com/devguideai', description: '- Implemented full-stack career platform with OpenAI integrations.\n- Designed complex responsive UI supporting multiple themes.'}
    ],
    skills: 'JavaScript, TypeScript, React, Python, FastAPI, MongoDB, Tailwind CSS, Git'
  });

  useEffect(() => {
    const fetchCloudData = async () => {
      if (!user) return;
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(apiUrl('/api/resume/load'), {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const doc = await res.json();
        
        if (res.ok && doc.data) {
          setData(doc.data);
          if (doc.config) setConfig(doc.config);
        } else {
          setData(prev => ({
            ...prev,
            basics: {
              ...prev.basics,
              name: user.full_name || prev.basics.name,
              email: user.email || prev.basics.email,
            },
            experience: prev.experience.map(e => ({...e, title: user.domain || e.title}))
          }));
        }
      } catch (err) {
        console.error("Cloud load error:", err);
      } finally {
        setIsInitialLoad(false);
      }
    };
    fetchCloudData();
  }, [user]);

  const handleSaveToCloud = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(apiUrl('/api/resume/save'), {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ config, data })
      });
      if (!res.ok) throw new Error("Failed to save");
    } catch (err) {
      console.error(err);
      alert("Failed to save to cloud.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = async () => {
    if (!resumeRef.current) return;
    setIsExporting(true);
    try {
      const element = resumeRef.current;
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('AI-Integrated_Career_Growth_Platform_Resume.pdf');
    } catch (error) {
      console.error("Export failed", error);
      alert("Failed to generate PDF");
    }
    setIsExporting(false);
  };

  const handleGenerateSkills = async () => {
    setIsGeneratingSkills(true);
    const expText = data.experience.map(exp => exp.description).join(" ");
    if (!expText.trim()) {
      alert("Add some experience first so the AI knows what skills to generate!");
      setIsGeneratingSkills(false);
      return;
    }
    try {
      const res = await fetch(apiUrl('/api/resume/generate-skills'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ experience_text: expText })
      });
      const resData = await res.json();
      if (res.ok) {
        setData(prev => ({ ...prev, skills: resData.skills }));
      } else {
        alert("Error generating skills: " + resData.detail);
      }
    } catch(error) {
      console.error(error);
      alert("Could not connect to AI Engine.");
    }
    setIsGeneratingSkills(false);
  };

  const handleCheckATS = async () => {
    setIsCheckingATS(true);
    const resumeText = `
Name: ${data.basics.name}
Email: ${data.basics.email}
Summary: ${data.basics.summary}

Experience:
${data.experience.map(e => `${e.title} at ${e.company} (${e.date})\n${e.description}`).join('\n\n')}

Education:
${data.education.map(e => `${e.degree} at ${e.school} (${e.date}) GPA: ${e.gpa}`).join('\n')}

Projects:
${data.projects.map(p => `${p.name} - ${p.tech}\n${p.description}`).join('\n\n')}

Skills:
${data.skills}
    `;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(apiUrl('/api/resume/check-ats'), {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ resume_text: resumeText })
      });
      const resData = await res.json();
      if (res.ok) {
        setAtsData(resData);
      } else {
        alert("Failed to analyze ATS score");
      }
    } catch(err) {
      console.error(err);
      alert("Error connecting to AI Server");
    }
    setIsCheckingATS(false);
  };

  const getSuggestedSkills = () => {
    const domain = user?.domain || '';
    const dl = domain.toLowerCase();
    if (dl.includes('frontend')) return ['React', 'Vue', 'Angular', 'TypeScript', 'Tailwind CSS', 'Redux', 'Next.js', 'Figma', 'HTML/CSS'];
    if (dl.includes('backend')) return ['Node.js', 'Python', 'Django', 'Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'AWS', 'Redis', 'GraphQL'];
    if (dl.includes('data')) return ['Python', 'SQL', 'Pandas', 'TensorFlow', 'PyTorch', 'Tableau', 'Machine Learning', 'Data Visualization'];
    if (dl.includes('full')) return ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Docker', 'AWS'];
    return ['JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'AWS', 'Docker', 'Git', 'Agile', 'GraphQL'];
  };


  const updateBasics = (field, value) => setData(prev => ({ ...prev, basics: { ...prev.basics, [field]: value } }));
  const handleArrayAdd = (type, defaultObj) => setData(prev => ({ ...prev, [type]: [...prev[type], { id: Date.now(), ...defaultObj }] }));
  const handleArrayUpdate = (type, id, field, value) => setData(prev => ({ ...prev, [type]: prev[type].map(item => item.id === id ? { ...item, [field]: value } : item) }));
  const handleArrayDelete = (type, id) => setData(prev => ({ ...prev, [type]: prev[type].filter(item => item.id !== id) }));

  // Dynamic Theme Generation Mappings
  const colorMap = {
    blue: { primary: 'text-blue-700', bg: 'bg-blue-700', border: 'border-blue-700', bullet: 'bg-blue-700' },
    slate: { primary: 'text-slate-800', bg: 'bg-slate-800', border: 'border-slate-800', bullet: 'bg-slate-800' },
    emerald: { primary: 'text-emerald-700', bg: 'bg-emerald-700', border: 'border-emerald-700', bullet: 'bg-emerald-700' },
    violet: { primary: 'text-violet-700', bg: 'bg-violet-700', border: 'border-violet-700', bullet: 'bg-violet-700' }
  };
  const theme = colorMap[config.colorTheme];

  const renderTemplate = () => {
    const { basics, experience, education, projects, skills } = data;
    
    // TEMPLATE 1: Executive (classic ATS optimized, centered header)
    if (config.layout === 'executive') {
      return (
        <div className="font-serif">
          <div className="text-center mb-5">
            <h1 className={`text-4xl font-bold ${theme.primary} uppercase tracking-wider mb-2`}>{basics.name}</h1>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-700 font-medium font-sans">
              {basics.email && <span>{basics.email}</span>}
              {basics.phone && <span>{basics.phone}</span>}
              {basics.location && <span>{basics.location}</span>}
              {basics.linkedin && <span>{basics.linkedin}</span>}
            </div>
          </div>
          {basics.summary && <div className="mb-4 text-[11px] leading-relaxed italic border-t border-b border-slate-300 py-2 text-center">{basics.summary}</div>}
          
          <h2 className={`text-sm font-bold uppercase tracking-widest border-b-2 ${theme.border} ${theme.primary} mb-3 pb-1 mt-6`}>Professional Experience</h2>
          <div className="space-y-4">
            {experience.map(exp => (
              <div key={exp.id}>
                <div className="flex justify-between font-bold text-xs"><span className="text-slate-900">{exp.title}</span><span className="font-medium text-slate-600">{exp.date}</span></div>
                <div className="text-[11px] italic text-slate-800 mb-1.5">{exp.company}</div>
                <div className="text-[11px] leading-relaxed whitespace-pre-line ml-4">{exp.description}</div>
              </div>
            ))}
          </div>

          <h2 className={`text-sm font-bold uppercase tracking-widest border-b-2 ${theme.border} ${theme.primary} mb-3 pb-1 mt-6`}>Education</h2>
          <div className="space-y-2">
            {education.map(edu => (
              <div key={edu.id} className="flex justify-between items-baseline text-xs">
                <div><span className="font-bold text-slate-900">{edu.school}</span> <span className="italic ml-2">{edu.degree}</span></div>
                <div className="font-medium text-slate-600 text-right">{edu.date} <span className="ml-2">GPA: {edu.gpa}</span></div>
              </div>
            ))}
          </div>

          {projects.length > 0 && (
            <>
              <h2 className={`text-sm font-bold uppercase tracking-widest border-b-2 ${theme.border} ${theme.primary} mb-3 pb-1 mt-6`}>Projects</h2>
              <div className="space-y-4">
                {projects.map(proj => (
                  <div key={proj.id}>
                    <div className="font-bold text-xs text-slate-900 mb-1">{proj.name} <span className="font-normal italic text-slate-600 ml-2">{proj.tech}</span></div>
                    <div className="text-[11px] leading-relaxed whitespace-pre-line ml-4">{proj.description}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          <h2 className={`text-sm font-bold uppercase tracking-widest border-b-2 ${theme.border} ${theme.primary} mb-3 pb-1 mt-6`}>Technical Skills</h2>
          <div className="text-[11px] font-sans font-medium text-slate-800">{skills}</div>
        </div>
      );
    }
    
    // TEMPLATE 2: Minimalist (Left aligned, ultra clean)
    if (config.layout === 'minimalist') {
      return (
        <div className="font-sans text-slate-800">
          <h1 className="text-4xl font-extrabold tracking-tight mb-3 text-slate-900">{basics.name}</h1>
          <div className="text-[11px] font-medium flex flex-wrap gap-4 text-slate-500 mb-6 border-b border-slate-200 pb-4">
             {basics.email && <span>{basics.email}</span>}
             {basics.phone && <span>{basics.phone}</span>}
             {basics.linkedin && <span>{basics.linkedin}</span>}
             {basics.location && <span>{basics.location}</span>}
          </div>
          {basics.summary && <div className="mb-6 text-[12px] leading-relaxed">{basics.summary}</div>}
          
          <div className="grid grid-cols-[120px_1fr] gap-6 mb-6">
             <div className={`text-xs font-bold uppercase tracking-wider ${theme.primary}`}>Experience</div>
             <div className="space-y-5">
               {experience.map(exp => (
                 <div key={exp.id}>
                   <div className="flex justify-between items-end mb-1"><h3 className="font-bold text-sm">{exp.title}</h3><span className="text-[10px] uppercase font-bold text-slate-400">{exp.date}</span></div>
                   <div className="text-xs text-slate-500 mb-2">{exp.company}</div>
                   <div className="text-[11px] leading-relaxed whitespace-pre-line">{exp.description}</div>
                 </div>
               ))}
             </div>
          </div>
          <div className="grid grid-cols-[120px_1fr] gap-6 mb-6">
             <div className={`text-xs font-bold uppercase tracking-wider ${theme.primary}`}>Education</div>
             <div className="space-y-3">
               {education.map(edu => (
                 <div key={edu.id} className="text-xs"><div className="font-bold flex justify-between"><span>{edu.degree}</span><span className="text-[10px] text-slate-400">{edu.date}</span></div><div className="text-slate-500">{edu.school} {edu.gpa && `• GPA: ${edu.gpa}`}</div></div>
               ))}
             </div>
          </div>
          <div className="grid grid-cols-[120px_1fr] gap-6 mb-6">
             <div className={`text-xs font-bold uppercase tracking-wider ${theme.primary}`}>Skills</div>
             <div className="text-xs font-medium leading-relaxed">{skills}</div>
          </div>
        </div>
      );
    }
    
    // TEMPLATE 3: Creative (Two Col Split)
    if (config.layout === 'creative') {
       return (
         <div className="font-sans flex h-full">
           <div className={`w-[35%] ${theme.bg} text-white p-6 relative overflow-hidden h-full min-h-[297mm]`}>
             <h1 className="text-3xl font-black mb-2 mt-4 leading-tight">{basics.name.split(' ')[0]}<br/>{basics.name.split(' ').slice(1).join(' ')}</h1>
             <div className="space-y-3 text-[10px] font-medium opacity-90 mt-8">
               {basics.email && <div>{basics.email}</div>}
               {basics.phone && <div>{basics.phone}</div>}
               {basics.location && <div>{basics.location}</div>}
             </div>
             
             <div className="mt-12">
               <h2 className="text-xs font-bold uppercase tracking-widest border-b border-white/20 pb-2 mb-4">Skills</h2>
               <div className="flex flex-wrap gap-2 text-[10px] font-medium">
                 {skills.split(',').map((s,i) => <span key={i} className="px-2 py-1 bg-black/20 rounded">{s.trim()}</span>)}
               </div>
             </div>
             
             <div className="mt-10">
               <h2 className="text-xs font-bold uppercase tracking-widest border-b border-white/20 pb-2 mb-4">Education</h2>
               {education.map(edu => (
                 <div key={edu.id} className="mb-4 text-[10px]">
                   <div className="font-bold mb-1">{edu.degree}</div>
                   <div className="opacity-80">{edu.school}</div>
                   <div className="opacity-60">{edu.date}</div>
                 </div>
               ))}
             </div>
           </div>
           <div className="w-[65%] p-8 bg-white text-slate-800">
              {basics.summary && <div className="text-xs leading-relaxed text-slate-600 mb-8 border-l-4 border-slate-200 pl-4 italic">{basics.summary}</div>}
              
              <h2 className={`text-sm font-black uppercase tracking-wider ${theme.primary} mb-6 flex items-center gap-2`}><span className={`w-6 h-[2px] ${theme.bg}`}></span> Experience</h2>
              <div className="space-y-6">
               {experience.map(exp => (
                 <div key={exp.id}>
                   <h3 className="font-bold text-sm text-slate-900">{exp.title}</h3>
                   <div className={`text-[10px] font-bold uppercase ${theme.primary} mb-2`}>{exp.company} • {exp.date}</div>
                   <div className="text-[11px] leading-relaxed whitespace-pre-line text-slate-600 pl-2 border-l border-slate-100">{exp.description}</div>
                 </div>
               ))}
              </div>
           </div>
         </div>
       );
    }
    
    // TEMPLATE 5: Startup (Bold, High Contrast Header)
    if (config.layout === 'startup') {
      return (
        <div className="font-sans text-slate-800">
          <div className={`${theme.bg} text-white p-8 rounded-b-[2rem] shadow-md mb-6`}>
             <h1 className="text-5xl font-black tracking-tighter mb-2">{basics.name}</h1>
             <div className="text-sm font-bold opacity-80 uppercase tracking-widest mb-4">{data.experience[0]?.title || 'Professional'}</div>
             <div className="flex flex-wrap gap-4 text-xs font-medium opacity-90">
               {basics.email && <span>{basics.email}</span>}
               {basics.phone && <span>{basics.phone}</span>}
               {basics.location && <span>{basics.location}</span>}
               {basics.linkedin && <span>{basics.linkedin}</span>}
             </div>
          </div>
          <div className="px-8">
            {basics.summary && <div className="text-[12px] font-medium leading-relaxed mb-6 text-slate-600">{basics.summary}</div>}
            
            <div className="grid grid-cols-[1fr_250px] gap-8">
               <div>
                  <h2 className={`text-lg font-black ${theme.primary} mb-4 flex items-center gap-2`}><Sparkles className="w-4 h-4"/> Experience</h2>
                  <div className="space-y-5">
                    {experience.map(exp => (
                      <div key={exp.id} className="relative pl-4 border-l-2 border-slate-200">
                        <div className={`absolute w-3 h-3 rounded-full ${theme.bg} -left-[7px] top-1`}></div>
                        <h3 className="font-bold text-[15px] leading-tight text-slate-900">{exp.title}</h3>
                        <div className="text-xs font-bold text-slate-500 mb-2">{exp.company} • {exp.date}</div>
                        <div className="text-[11px] leading-relaxed text-slate-700 whitespace-pre-line">{exp.description}</div>
                      </div>
                    ))}
                  </div>
               </div>
               
               <div className="space-y-6">
                 <div>
                    <h2 className={`text-sm font-black uppercase tracking-wider ${theme.primary} mb-3 border-b-2 border-slate-100 pb-1`}>Skills</h2>
                    <div className="flex flex-wrap gap-1.5">
                       {skills.split(',').map((s,i) => <span key={i} className={`px-2 py-1 ${theme.bg} text-white bg-opacity-10 ${theme.primary} text-[10px] font-bold rounded-lg border border-current`}>{s.trim()}</span>)}
                    </div>
                 </div>
                 
                 <div>
                    <h2 className={`text-sm font-black uppercase tracking-wider ${theme.primary} mb-3 border-b-2 border-slate-100 pb-1`}>Education</h2>
                    <div className="space-y-3">
                      {education.map(edu => (
                        <div key={edu.id}>
                          <div className="font-bold text-[11px] bg-slate-100 p-1.5 rounded-lg text-slate-800">{edu.degree}</div>
                          <div className="text-[10px] text-slate-500 font-bold mt-1 px-1.5">{edu.school}</div>
                          <div className="text-[9px] text-slate-400 px-1.5">{edu.date}</div>
                        </div>
                      ))}
                    </div>
                 </div>
                 
                 {projects.length > 0 && (
                   <div>
                      <h2 className={`text-sm font-black uppercase tracking-wider ${theme.primary} mb-3 border-b-2 border-slate-100 pb-1`}>Projects</h2>
                      <div className="space-y-3">
                        {projects.map(proj => (
                          <div key={proj.id} className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                            <div className="font-bold text-[11px] mb-0.5 text-slate-900">{proj.name}</div>
                            <div className="text-[9px] text-slate-400 font-bold mb-1.5 uppercase">{proj.tech}</div>
                            <div className="text-[10px] text-slate-600 leading-relaxed">{proj.description}</div>
                          </div>
                        ))}
                      </div>
                   </div>
                 )}
               </div>
            </div>
          </div>
        </div>
      );
    }
    
    // TEMPLATE 4 (Tech fallback model)
    return (
      <div className="font-sans text-slate-800">
         <div className={`flex justify-between items-center border-b-4 ${theme.border} pb-4 mb-6`}>
           <div>
             <h1 className={`text-4xl font-extrabold tracking-tight ${theme.primary}`}>{basics.name}</h1>
             <div className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-widest">{data.experience[0]?.title || 'Professional'}</div>
           </div>
           <div className="text-right text-[10px] font-semibold text-slate-600 space-y-1">
             <div>{basics.email}</div>
             <div>{basics.phone}</div>
             <div>{basics.location}</div>
             <div>{basics.linkedin}</div>
           </div>
         </div>
         {basics.summary && <div className="text-xs leading-relaxed mb-6 font-medium text-slate-700">{basics.summary}</div>}
         
         <div className="flex gap-8">
           <div className="w-2/3 space-y-6">
             <h2 className="text-sm font-bold uppercase tracking-widest bg-slate-100 px-3 py-1 text-slate-800">Experience</h2>
             {experience.map(exp => (
                 <div key={exp.id}>
                   <div className="flex justify-between items-baseline mb-0.5"><h3 className={`font-bold text-sm ${theme.primary}`}>{exp.title}</h3><span className="text-[10px] font-bold text-slate-400">{exp.date}</span></div>
                   <div className="text-xs font-bold text-slate-800 mb-2">{exp.company}</div>
                   <div className="text-[11px] leading-relaxed whitespace-pre-line">{exp.description}</div>
                 </div>
             ))}
           </div>
           <div className="w-1/3 space-y-6">
             <h2 className="text-sm font-bold uppercase tracking-widest bg-slate-100 px-3 py-1 text-slate-800">Skills</h2>
             <ul className="text-xs font-semibold text-slate-600 space-y-1.5">
               {skills.split(',').map((s,i) => <li key={i} className="flex items-center gap-2"><span className={`w-1.5 h-1.5 rounded-full ${theme.bullet}`}></span>{s.trim()}</li>)}
             </ul>
             <h2 className="text-sm font-bold uppercase tracking-widest bg-slate-100 px-3 py-1 text-slate-800 mt-8">Projects</h2>
             <div className="space-y-4">
               {projects.map(proj => (
                 <div key={proj.id}>
                   <div className={`font-bold text-xs ${theme.primary}`}>{proj.name}</div>
                   <div className="text-[10px] italic text-slate-500 mb-1">{proj.tech}</div>
                   <div className="text-[10px] leading-relaxed">{proj.description}</div>
                 </div>
               ))}
             </div>
           </div>
         </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 pb-10 custom-scrollbar fade-in duration-500">
      
      {/* Configuration & Form Side */}
      <div className="w-full lg:w-[450px] shrink-0 flex flex-col gap-6 relative">
        {isInitialLoad && (
          <div className="absolute inset-0 bg-white/50 dark:bg-dark-900/50 backdrop-blur-sm z-50 flex items-center justify-center rounded-3xl">
            <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
          </div>
        )}
        
        {/* Top Floating ActionBar */}
        <div className="bg-white/90 dark:bg-dark-800/90 backdrop-blur-md rounded-3xl shadow-lg border border-slate-200/50 dark:border-dark-700/50 p-5 flex flex-col gap-4">
           <div className="flex items-center justify-between">
             <h2 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">Builder Engine</h2>
             <div className="flex gap-2">
               <button onClick={handleSaveToCloud} disabled={isSaving || isInitialLoad} className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all font-bold text-xs uppercase tracking-wider flex items-center gap-2">
                 {isSaving ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Save ☁️'}
               </button>
             </div>
           </div>
           
           <div className="space-y-3">
             <label className="text-xs font-bold tracking-widest text-slate-500 uppercase flex items-center gap-2"><Layout className="w-4 h-4"/> Layout Variant</label>
             <div className="grid grid-cols-2 gap-2">
               {['executive', 'minimalist', 'creative', 'tech', 'startup'].map(layout => (
                 <button key={layout} onClick={() => setConfig({...config, layout})} className={`py-2 px-3 text-xs font-bold rounded-lg uppercase tracking-wide transition-all ${config.layout === layout ? 'bg-primary-600 text-white shadow-md' : 'bg-slate-100 dark:bg-dark-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-dark-600'}`}>{layout}</button>
               ))}
             </div>
             
             <label className="text-xs font-bold tracking-widest text-slate-500 uppercase flex items-center gap-2 mt-4"><Palette className="w-4 h-4"/> Color Palette</label>
             <div className="flex gap-3">
               {[{id: 'blue', code: 'bg-blue-600'}, {id: 'slate', code: 'bg-slate-800 dark:bg-slate-400'}, {id: 'emerald', code: 'bg-emerald-600'}, {id: 'violet', code: 'bg-violet-600'}].map(col => (
                 <button key={col.id} onClick={() => setConfig({...config, colorTheme: col.id})} className={`w-8 h-8 rounded-full ${col.code} shadow-sm transition-transform ${config.colorTheme === col.id ? 'scale-125 ring-2 ring-offset-2 dark:ring-offset-dark-900 ring-primary-500' : 'hover:scale-110'}`}></button>
               ))}
             </div>
           </div>
        </div>

        {/* Form Engine */}
        <div className="flex-1 flex flex-col bg-white/90 dark:bg-dark-800/90 backdrop-blur-md rounded-3xl shadow-lg border border-slate-200/50 dark:border-dark-700/50 overflow-hidden h-[calc(100vh-350px)]">
          <div className="flex overflow-x-auto border-b border-slate-100 dark:border-dark-700 px-4 pt-4 gap-4 text-xs font-bold uppercase tracking-widest shrink-0 custom-scrollbar">
            {['basics', 'experience', 'education', 'projects', 'skills', 'ats_audit'].map((tab) => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(tab)}
                className={`pb-3 whitespace-nowrap transition-colors ${activeTab === tab ? 'text-primary-600 border-b-2 border-primary-600' : 'text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-5 overflow-y-auto flex-1 custom-scrollbar">
            {activeTab === 'basics' && (
              <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                    <input type="text" value={data.basics.name} onChange={e => updateBasics('name', e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-xl outline-none focus:border-primary-500 transition-colors text-sm font-medium dark:text-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase">Email</label><input type="email" value={data.basics.email} onChange={e => updateBasics('email', e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-xl outline-none focus:border-primary-500 text-sm font-medium dark:text-white" /></div>
                    <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase">Phone</label><input type="text" value={data.basics.phone} onChange={e => updateBasics('phone', e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-xl outline-none focus:border-primary-500 text-sm font-medium dark:text-white" /></div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Location</label>
                    <input type="text" value={data.basics.location || ''} onChange={e => updateBasics('location', e.target.value)} placeholder="e.g. Mumbai, India" className="w-full p-2.5 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-xl outline-none focus:border-primary-500 transition-colors text-sm font-medium dark:text-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase">LinkedIn</label><input type="text" value={data.basics.linkedin || ''} onChange={e => updateBasics('linkedin', e.target.value)} placeholder="linkedin.com/in/username" className="w-full p-2.5 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-xl outline-none focus:border-primary-500 text-sm font-medium dark:text-white" /></div>
                    <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase">GitHub</label><input type="text" value={data.basics.github || ''} onChange={e => updateBasics('github', e.target.value)} placeholder="github.com/username" className="w-full p-2.5 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-xl outline-none focus:border-primary-500 text-sm font-medium dark:text-white" /></div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Professional Summary</label>
                    <TextareaAutosize minRows={3} value={data.basics.summary} onChange={e => updateBasics('summary', e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-xl outline-none focus:border-primary-500 text-sm font-medium dark:text-white resize-none" />
                  </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-4">
                {data.experience.map(exp => (
                  <div key={exp.id} className="p-4 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-2xl relative group">
                    <button onClick={() => handleArrayDelete('experience', exp.id)} className="absolute top-4 right-4 text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                    <div className="grid gap-3">
                      <input type="text" value={exp.title} onChange={e => handleArrayUpdate('experience', exp.id, 'title', e.target.value)} placeholder="Title" className="w-full p-2 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-600 rounded-lg text-sm font-bold dark:text-white focus:border-primary-500 outline-none" />
                      <input type="text" value={exp.company} onChange={e => handleArrayUpdate('experience', exp.id, 'company', e.target.value)} placeholder="Company" className="w-full p-2 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-600 rounded-lg text-sm dark:text-white focus:border-primary-500 outline-none" />
                      <TextareaAutosize value={exp.description} onChange={e => handleArrayUpdate('experience', exp.id, 'description', e.target.value)} placeholder="Role description..." className="w-full p-2 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-600 rounded-lg text-sm dark:text-white focus:border-primary-500 outline-none resize-none" />
                    </div>
                  </div>
                ))}
                <button onClick={() => handleArrayAdd('experience', {title: 'New Role', company: '', date: '', description: ''})} className="w-full py-3 border-2 border-dashed border-slate-300 dark:border-dark-600 rounded-2xl text-slate-500 font-bold hover:bg-slate-50 dark:hover:bg-dark-900 transition-colors flex justify-center gap-2 items-center"><Plus className="w-4 h-4"/> Add Experience</button>
              </div>
            )}

            {activeTab === 'education' && (
              <div className="space-y-4">
                {data.education.map(edu => (
                  <div key={edu.id} className="p-4 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-2xl relative group">
                    <button onClick={() => handleArrayDelete('education', edu.id)} className="absolute top-4 right-4 text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                    <div className="grid gap-3">
                      <input type="text" value={edu.school} onChange={e => handleArrayUpdate('education', edu.id, 'school', e.target.value)} placeholder="School" className="w-full p-2 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-600 rounded-lg text-sm font-bold dark:text-white outline-none" />
                      <input type="text" value={edu.degree} onChange={e => handleArrayUpdate('education', edu.id, 'degree', e.target.value)} placeholder="Degree" className="w-full p-2 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-600 rounded-lg text-sm dark:text-white outline-none" />
                    </div>
                  </div>
                ))}
                <button onClick={() => handleArrayAdd('education', {school: 'New School', degree: '', date: '', gpa: ''})} className="w-full py-3 border-2 border-dashed border-slate-300 dark:border-dark-600 rounded-2xl text-slate-500 font-bold hover:bg-slate-50 dark:hover:bg-dark-900 transition-colors flex justify-center gap-2 items-center"><Plus className="w-4 h-4"/> Add Education</button>
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="space-y-4">
                {data.projects.map(proj => (
                  <div key={proj.id} className="p-4 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-2xl relative group">
                    <button onClick={() => handleArrayDelete('projects', proj.id)} className="absolute top-4 right-4 text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                    <div className="grid gap-3">
                      <input type="text" value={proj.name} onChange={e => handleArrayUpdate('projects', proj.id, 'name', e.target.value)} placeholder="Project Name" className="w-full p-2 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-600 rounded-lg text-sm font-bold dark:text-white outline-none" />
                      <TextareaAutosize value={proj.description} onChange={e => handleArrayUpdate('projects', proj.id, 'description', e.target.value)} placeholder="Project description..." className="w-full p-2 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-600 rounded-lg text-sm dark:text-white outline-none resize-none" />
                    </div>
                  </div>
                ))}
                <button onClick={() => handleArrayAdd('projects', {name: 'New Project', tech: '', link: '', description: ''})} className="w-full py-3 border-2 border-dashed border-slate-300 dark:border-dark-600 rounded-2xl text-slate-500 font-bold hover:bg-slate-50 dark:hover:bg-dark-900 transition-colors flex justify-center gap-2 items-center"><Plus className="w-4 h-4"/> Add Project</button>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-4">
                <button onClick={handleGenerateSkills} disabled={isGeneratingSkills} className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl shadow-md hover:shadow-lg font-bold flex justify-center gap-2 items-center transition-all">
                  {isGeneratingSkills ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />} Auto-Generate Skills via AI
                </button>
                <div className="pt-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Quick Select Skills</label>
                  <div className="flex flex-wrap gap-2">
                    {getSuggestedSkills().map(skill => (
                      <button 
                        key={skill}
                        onClick={() => {
                          const currentSkills = data.skills.split(',').map(s => s.trim());
                          if (!currentSkills.includes(skill)) {
                             setData(prev => ({...prev, skills: prev.skills ? prev.skills + ', ' + skill : skill}))
                          }
                        }}
                        className="px-3 py-1.5 bg-slate-100 dark:bg-dark-700 text-slate-600 dark:text-slate-300 rounded-full text-xs font-bold hover:bg-primary-100 hover:text-primary-700 dark:hover:bg-primary-900/30 transition-colors border border-slate-200 dark:border-dark-600 shadow-sm"
                      >
                        + {skill}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Keywords (Comma Separated)</label>
                  <TextareaAutosize minRows={5} value={data.skills} onChange={e => setData(prev => ({...prev, skills: e.target.value}))} className="w-full p-3 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-xl outline-none focus:border-primary-500 transition-colors text-sm font-medium dark:text-white resize-none leading-relaxed" placeholder="React, Python, AWS..." />
                </div>
              </div>
            )}

            {activeTab === 'ats_audit' && (
              <div className="space-y-6">
                 {!atsData ? (
                   <div className="text-center py-10 space-y-4">
                     <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/40 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                       <Activity className="w-8 h-8" />
                     </div>
                     <h3 className="text-lg font-black text-slate-800 dark:text-white">Ready for ATS Scan</h3>
                     <p className="text-xs text-slate-500 font-medium px-4 leading-relaxed">We will use AI to evaluate your exact resume draft against standard Applicant Tracking Systems without needing to export a PDF.</p>
                     
                     <button onClick={handleCheckATS} disabled={isCheckingATS} className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-all flex items-center justify-center gap-2 mx-auto disabled:opacity-50 mt-4">
                        {isCheckingATS ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                        {isCheckingATS ? 'Running Deep Analysis...' : 'Run Live ATS Audit'}
                     </button>
                   </div>
                 ) : (
                   <div className="space-y-6 animate-in slide-in-from-bottom-4 fade-in">
                      <div className="flex justify-between items-center bg-slate-50 dark:bg-dark-900 p-4 rounded-2xl border border-slate-200 dark:border-dark-700">
                         <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Overall Match capability</p>
                            <h3 className="text-xl font-black flex items-end gap-1"><span className={`text-4xl ${atsData.score >= 70 ? 'text-emerald-500' : atsData.score >= 40 ? 'text-orange-500' : 'text-red-500'}`}>{atsData.score}</span> / 100</h3>
                         </div>
                         <button onClick={handleCheckATS} disabled={isCheckingATS} className="px-4 py-2 text-xs font-bold bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:border-blue-200 flex items-center gap-2">
                           <RefreshCw className={`w-3.5 h-3.5 ${isCheckingATS ? 'animate-spin' : ''}`} /> Recalculate
                         </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                         <div className="bg-emerald-50 dark:bg-emerald-500/10 p-4 rounded-xl border border-emerald-100 dark:border-emerald-500/20 shadow-sm">
                            <h4 className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest mb-3 flex items-center gap-1.5 border-b border-emerald-200 dark:border-emerald-800 pb-2"><Activity className="w-3.5 h-3.5"/> Tracked Strengths</h4>
                            <ul className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 space-y-1.5">
                              {atsData.matched_skills?.map((s, i) => <li key={i}>• {s}</li>)}
                            </ul>
                         </div>
                         <div className="bg-red-50 dark:bg-red-500/10 p-4 rounded-xl border border-red-100 dark:border-red-500/20 shadow-sm">
                            <h4 className="text-[11px] font-bold text-red-600 uppercase tracking-widest mb-3 flex items-center gap-1.5 border-b border-red-200 dark:border-red-800 pb-2"><Activity className="w-3.5 h-3.5"/> Missing Keywords</h4>
                            <ul className="text-[11px] font-semibold text-red-800 dark:text-red-300 space-y-1.5">
                              {atsData.missing_skills?.map((s, i) => <li key={i}>• {s}</li>)}
                            </ul>
                         </div>
                      </div>

                      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800/30">
                         <h4 className="text-xs font-black text-blue-800 dark:text-blue-400 mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4"/> AI Recommendations</h4>
                         <ul className="space-y-2 text-[11px] font-medium text-blue-900 dark:text-blue-300 bg-white/50 dark:bg-dark-950/30 p-3 rounded-lg border border-blue-100/50 dark:border-blue-800/20">
                           {atsData.suggestions?.map((s, i) => <li key={i} className="flex gap-2 leading-relaxed"><span>→</span> {s}</li>)}
                         </ul>
                      </div>

                      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-5 rounded-2xl border border-indigo-100 dark:border-purple-800/30 shadow-sm relative overflow-hidden">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[40px] rounded-full pointer-events-none"></div>
                         <div className="relative z-10">
                           <h4 className="text-xs font-black text-indigo-900 dark:text-purple-400 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-indigo-200 dark:border-purple-800/50 pb-2"><Briefcase className="w-4 h-4"/> Suggested Jobs</h4>
                           
                           <div className="mb-5">
                             <div className="flex flex-wrap gap-2">
                               {atsData.matched_jobs?.map(job => (
                                 <span key={job} className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-[10px] uppercase tracking-wide rounded-lg shadow-sm border border-white/20">{job}</span>
                               ))}
                             </div>
                           </div>
                           
                           <div className="bg-white/80 dark:bg-dark-900/80 backdrop-blur-md p-3.5 rounded-xl border border-indigo-200 dark:border-purple-800/50 shadow-sm">
                             <h5 className="text-[9px] uppercase font-bold text-indigo-500 dark:text-purple-400 mb-1.5 tracking-wider">Requirement Strategy</h5>
                             <p className="text-[11px] leading-relaxed font-semibold text-slate-700 dark:text-slate-300">{atsData.application_criteria}</p>
                           </div>
                         </div>
                      </div>

                   </div>
                 )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Preview Paper */}
      <div className="flex-1 flex flex-col justify-start items-center bg-slate-900/5 dark:bg-black/20 rounded-3xl p-4 lg:p-8 overflow-y-auto custom-scrollbar relative">
        <button onClick={handleExport} disabled={isExporting} className="absolute bottom-10 right-10 z-10 flex items-center gap-2 px-6 py-3.5 bg-slate-900 dark:bg-blue-600 text-white text-sm font-black tracking-widest uppercase rounded-2xl shadow-2xl hover:scale-105 transition-transform outline-none border border-white/10 ring-4 ring-slate-900/10">
          {isExporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Download className="w-5 h-5" /> Export PDF</>}
        </button>
        
        <div className="bg-white shadow-[0_20px_50px_rgb(0,0,0,0.1)] mx-auto w-[210mm] min-h-[297mm] transition-all overflow-hidden shrink-0" ref={resumeRef}>
          {config.layout === 'creative' ? renderTemplate() : (
            <div className="p-[15mm]">
              {renderTemplate()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
