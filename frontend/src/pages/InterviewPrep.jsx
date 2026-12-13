import React, { useState, useRef, useEffect } from 'react';
import { MonitorPlay, Send, User, Bot, Sparkles, AlertCircle, BookOpen, Video, ListChecks, ArrowRight, FileDown, Paperclip, HelpCircle, CheckCircle2, XCircle } from 'lucide-react';
import { apiUrl } from '../config/api';

const InterviewPrep = () => {
  const [role, setRole] = useState('Full Stack Engineering');
  const [mode, setMode] = useState('setup'); // setup, study, interview, quiz
  const [studyPlan, setStudyPlan] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Quiz states
  const [quizData, setQuizData] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (quizFinished && quizData.length > 0) {
      const saveScore = async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) return;
          await fetch(apiUrl('/api/profile/quiz-score'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              role: role,
              score: score,
              total: quizData.length
            })
          });
        } catch (e) {
          console.error("Failed to save quiz score", e);
        }
      };
      saveScore();
    }
  }, [quizFinished, quizData, score, role]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (mode === 'interview') scrollToBottom();
  }, [messages, isLoading, mode]);

  const handleGenerateStudyPlan = async (e) => {
    e.preventDefault();
    if (!role.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const resp = await fetch(apiUrl('/api/ai/study-plan'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: role })
      });
      if (!resp.ok) throw new Error('Failed to generate study plan.');
      const data = await resp.json();
      setStudyPlan(data);
      setMode('study');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const startMockInterview = async () => {
    setMode('interview');
    setMessages([]);
    setIsLoading(true);
    try {
      const resp = await fetch(apiUrl('/api/ai/interview'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: role, messages: [] })
      });
      if (!resp.ok) throw new Error('Failed to connect to the server.');
      const data = await resp.json();
      setMessages([{ role: 'assistant', content: data.reply }]);
    } catch {
      setMessages([{ role: 'assistant', content: "Failed to connect to the interviewer. Check backend."}]);
    } finally {
      setIsLoading(false);
    }
  };

  const startQuiz = async () => {
    setMode('quiz');
    setIsLoading(true);
    setQuizData([]);
    setCurrentQuestionIndex(0);
    setScore(0);
    setQuizFinished(false);
    setSelectedAnswer(null);
    setShowExplanation(false);

    try {
      const resp = await fetch(apiUrl('/api/ai/quiz'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: role })
      });
      if (!resp.ok) throw new Error('Failed to connect to the server.');
      const data = await resp.json();
      setQuizData(data);
    } catch {
      setQuizData([{
        question: "Failed to connect to the backend. Please check your setup.",
        options: ["Ok"],
        correctAnswer: "Ok",
        explanation: "Backend connection error."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAnswer = (option) => {
    if (showExplanation) return;
    setSelectedAnswer(option);
    setShowExplanation(true);
    if (option === quizData[currentQuestionIndex].correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quizData.length - 1) {
      setCurrentQuestionIndex(i => i + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setQuizFinished(true);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!currentInput.trim() || isLoading) return;
    
    const newMessages = [...messages, { role: 'user', content: currentInput.trim() }];
    setMessages(newMessages);
    setCurrentInput('');
    setIsLoading(true);

    try {
      const resp = await fetch(apiUrl('/api/ai/interview'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: role, messages: newMessages })
      });
      
      if (!resp.ok) throw new Error('Network error');
      const data = await resp.json();
      
      setMessages([...newMessages, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages([...newMessages, { role: 'assistant', content: "[Error] Failed to get response. Please ensure backend is running." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadDoubt = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const fileMsg = `[Uploaded: ${file.name}] I have a doubt regarding this. Please analyze the problem, provide a detailed step-by-step solution, and attach a reference link for further reading.`;
    setCurrentInput(fileMsg);
  };

  if (mode === 'setup') {
    return (
      <div className="flex justify-center items-center h-full min-h-[80vh] relative z-10 w-full">
        <div className="max-w-xl w-full p-8 md:p-10 bg-white/60 dark:bg-dark-800/40 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/50 dark:border-dark-600/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-blue-500/20 to-purple-500/20 blur-[80px] -z-10 rounded-full group-hover:scale-110 transition-transform duration-700"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-pink-500/10 to-indigo-500/20 blur-[60px] -z-10 rounded-full"></div>
          
          <div className="flex justify-center mb-8 relative">
            <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full scale-150"></div>
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl shadow-purple-500/20 rotate-3 hover:rotate-6 transition-transform relative z-10">
              <BookOpen className="w-10 h-10" />
            </div>
          </div>
          
          <h2 className="text-4xl font-black text-center mb-4 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 tracking-tight">AI Prep & Study Hub</h2>
          <p className="text-center text-slate-500 dark:text-slate-400 mb-10 text-[15px] leading-relaxed">Let AI generate a customized study plan with mock lectures, notes, and a simulated mock interview environment for your exact target role.</p>
          
          <form onSubmit={handleGenerateStudyPlan} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 ml-1">What role are you targeting?</label>
              <div className="relative group/input">
                 <select
                   value={role}
                   onChange={(e) => setRole(e.target.value)}
                   className="w-full px-6 py-4 bg-white/80 dark:bg-dark-900/80 border-2 border-slate-200/50 dark:border-dark-600/50 rounded-2xl focus:outline-none focus:ring-0 focus:border-purple-500/80 transition-all text-slate-800 dark:text-white font-medium text-[15px] shadow-inner appearance-none cursor-pointer"
                   required
                 >
                   <option value="Frontend Development">Frontend Development</option>
                   <option value="Backend Development">Backend Development</option>
                   <option value="Full Stack Engineering">Full Stack Engineering</option>
                   <option value="Data Science">Data Science</option>
                   <option value="Machine Learning">Machine Learning</option>
                   <option value="Cloud & DevOps">Cloud & DevOps</option>
                   <option value="Product Management">Product Management</option>
                   <option value="Cybersecurity">Cybersecurity</option>
                 </select>
                 <Sparkles className="w-5 h-5 absolute right-5 top-1/2 -translate-y-1/2 text-purple-400 opacity-50 group-hover/input:opacity-100 transition-opacity pointer-events-none" />
              </div>
            </div>
            
            {error && (
              <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 dark:bg-red-500/10 p-4 rounded-2xl border border-red-100 dark:border-red-500/20 shadow-sm animate-pulse">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="font-medium">{error}</p>
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading || !role.trim()}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-2xl shadow-[0_8px_25px_rgb(147,51,234,0.3)] hover:shadow-[0_12px_35px_rgb(147,51,234,0.4)] hover:-translate-y-1 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-[15px] tracking-wide"
            >
              {isLoading ? (
                <span className="w-6 h-6 border-[3px] border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                "Generate Prep Materials"
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (mode === 'study' && studyPlan) {
    return (
       <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-16 pt-4 printable-study">
         <div className="flex items-center justify-between mb-8 print:hidden">
            <div>
              <h1 className="text-3xl font-black dark:text-white flex items-center gap-3"><Sparkles className="w-6 h-6 text-purple-500"/> Study Plan Generated</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Customized notes and guides for: <span className="text-purple-600 dark:text-purple-400 font-bold">{role}</span></p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => window.print()} className="px-4 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"><FileDown className="w-4 h-4"/> Download PDF</button>
              <button onClick={() => setMode('setup')} className="px-4 py-2 bg-slate-100 dark:bg-dark-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl text-sm hover:bg-slate-200 dark:hover:bg-dark-600 transition-colors">Change Role</button>
            </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
               <div className="bg-white/80 dark:bg-dark-800/80 backdrop-blur-md p-8 rounded-3xl border border-slate-200 dark:border-dark-600/50 shadow-sm relative overflow-hidden group">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[40px] rounded-full"></div>
                 <h2 className="text-xl font-bold dark:text-white flex items-center gap-3 mb-6"><BookOpen className="w-5 h-5 text-blue-500"/> Core Preparation Notes</h2>
                 <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium relative z-10">{studyPlan.notes}</p>
                 
               </div>

               <div className="bg-white/80 dark:bg-dark-800/80 backdrop-blur-md p-8 rounded-3xl border border-slate-200 dark:border-dark-600/50 shadow-sm">
                 <h2 className="text-xl font-bold dark:text-white flex items-center gap-3 mb-6"><Video className="w-5 h-5 text-pink-500"/> Live Lecture Recommendations</h2>
                 <div className="space-y-4">
                   {studyPlan.lectures && studyPlan.lectures.map((l, i) => (
                      <a href={l.url} target="_blank" rel="noreferrer" key={i} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-dark-700/50 rounded-2xl border border-slate-100 dark:border-dark-600 hover:border-pink-500/50 transition-colors group/link">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-red-100 dark:bg-red-500/20 text-red-600 flex items-center justify-center rounded-xl"><MonitorPlay className="w-5 h-5"/></div>
                          <span className="font-bold text-slate-800 dark:text-white text-sm group-hover/link:text-pink-600 dark:group-hover/link:text-pink-400 transition-colors">{l.title}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover/link:text-pink-500 group-hover/link:translate-x-1 transition-transform" />
                      </a>
                   ))}
                 </div>
               </div>
            </div>

            <div className="space-y-6">
               <div className="bg-white/80 dark:bg-dark-800/80 backdrop-blur-md p-8 rounded-3xl border border-slate-200 dark:border-dark-600/50 shadow-sm">
                 <h2 className="text-xl font-bold dark:text-white flex items-center gap-3 mb-6"><ListChecks className="w-5 h-5 text-emerald-500"/> Key Topics</h2>
                 <ul className="space-y-3">
                   {studyPlan.topics && studyPlan.topics.map((t, i) => (
                     <li key={i} className="flex items-start gap-3 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-dark-700/30 p-3 rounded-xl border border-slate-100 dark:border-dark-600"><span className="text-emerald-500 mt-0.5">•</span> {t}</li>
                   ))}
                 </ul>
               </div>

               <div className="p-8 bg-gradient-to-br from-purple-900 to-indigo-900 rounded-3xl text-white shadow-xl shadow-purple-900/20 text-center relative overflow-hidden mb-6">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-[40px] rounded-full"></div>
                 <h3 className="text-lg font-black mb-2">Ready to test yourself?</h3>
                 <p className="text-indigo-200 text-xs leading-relaxed mb-6">Enter the high-fidelity mock interview chamber to practice answering real questions under pressure.</p>
                 <button onClick={startMockInterview} className="w-full py-4 bg-white text-purple-900 hover:bg-slate-50 font-bold rounded-xl shadow-lg transition-transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2">
                   Start Simulation <ArrowRight className="w-4 h-4" />
                 </button>
               </div>

               <div className="p-8 bg-gradient-to-br from-blue-900 to-cyan-900 rounded-3xl text-white shadow-xl shadow-blue-900/20 text-center relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-[40px] rounded-full"></div>
                 <h3 className="text-lg font-black mb-2">Domain Quiz</h3>
                 <p className="text-cyan-200 text-xs leading-relaxed mb-6">Test your fundamental knowledge of {role} with an AI-generated domain quiz.</p>
                 <button onClick={startQuiz} className="w-full py-4 bg-white text-blue-900 hover:bg-slate-50 font-bold rounded-xl shadow-lg transition-transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2">
                   Take Quiz <HelpCircle className="w-4 h-4" />
                 </button>
               </div>
            </div>
         </div>

         <style dangerouslySetInnerHTML={{__html: `
            @media print {
              body * { visibility: hidden; }
              .printable-study, .printable-study * { visibility: visible; }
              .printable-study { position: absolute; left: 0; top: 0; width: 100%; }
              button, .print\\:hidden, nav, sidebar, footer { display: none !important; }
            }
         `}} />
       </div>
     );
  }

  if (mode === 'quiz') {
    if (isLoading || quizData.length === 0) {
      return (
        <div className="flex justify-center items-center h-full min-h-[80vh] w-full">
          <div className="flex flex-col items-center gap-4">
            <span className="w-10 h-10 border-[4px] border-blue-500/30 border-t-blue-600 rounded-full animate-spin"></span>
            <p className="text-slate-600 dark:text-slate-400 font-medium animate-pulse">Generating your custom quiz...</p>
          </div>
        </div>
      );
    }

    if (quizFinished) {
      return (
        <div className="flex justify-center items-center h-full min-h-[80vh] w-full">
          <div className="max-w-md w-full p-8 bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-slate-200 dark:border-dark-600/50 text-center relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-blue-500/20 to-transparent"></div>
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white mx-auto mb-6 shadow-xl relative z-10">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-black mb-2 text-slate-800 dark:text-white">Quiz Completed!</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-8">You scored <span className="font-bold text-blue-600 dark:text-blue-400">{score}</span> out of {quizData.length}</p>
            
            <div className="space-y-4">
              <button 
                onClick={startQuiz}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-transform"
              >
                Retake Quiz
              </button>
              <button 
                onClick={() => setMode('study')}
                className="w-full py-3 bg-slate-100 dark:bg-dark-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-dark-600 transition-colors"
              >
                Back to Study Hub
              </button>
            </div>
          </div>
        </div>
      );
    }

    const currentQ = quizData[currentQuestionIndex];

    return (
      <div className="max-w-3xl mx-auto w-full pt-8 pb-16 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center justify-between mb-8">
          <div>
             <h1 className="text-2xl font-black dark:text-white flex items-center gap-2"><HelpCircle className="w-6 h-6 text-blue-500"/> Domain Quiz</h1>
             <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Question {currentQuestionIndex + 1} of {quizData.length}</p>
          </div>
          <div className="bg-white dark:bg-dark-800 px-4 py-2 rounded-xl shadow-sm border border-slate-100 dark:border-dark-600 text-sm font-bold text-slate-700 dark:text-slate-200">
            Score: <span className="text-blue-600 dark:text-blue-400">{score}</span>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-dark-600/50 shadow-lg relative overflow-hidden mb-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 leading-relaxed bg-slate-50 dark:bg-dark-700/50 p-6 rounded-2xl border border-slate-100 dark:border-dark-600">
            {currentQ.question}
          </h2>
          
          <div className="space-y-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedAnswer === opt;
              const isCorrect = showExplanation && opt === currentQ.correctAnswer;
              const isWrongSelected = showExplanation && isSelected && !isCorrect;
              
              let btnClass = "w-full text-left p-4 rounded-xl border-2 transition-all font-medium flex items-center justify-between ";
              
              if (!showExplanation) {
                btnClass += "border-slate-200 dark:border-dark-600 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-700 dark:text-slate-200";
              } else {
                if (isCorrect) {
                  btnClass += "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
                } else if (isWrongSelected) {
                  btnClass += "border-red-500 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400";
                } else {
                  btnClass += "border-slate-200 dark:border-dark-600 opacity-50 text-slate-500";
                }
              }

              return (
                <button 
                  key={idx}
                  disabled={showExplanation}
                  onClick={() => handleSelectAnswer(opt)}
                  className={btnClass}
                >
                  <span>{opt}</span>
                  {showExplanation && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                  {showExplanation && isWrongSelected && <XCircle className="w-5 h-5 text-red-500" />}
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className="mt-8 p-5 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-500/30 animate-in fade-in zoom-in-95 duration-300">
              <h3 className="font-bold text-blue-800 dark:text-blue-300 flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4" /> Explanation
              </h3>
              <p className="text-sm text-blue-700 dark:text-blue-200/80 leading-relaxed">
                {currentQ.explanation}
              </p>
            </div>
          )}
        </div>

        {showExplanation && (
          <div className="flex justify-end animate-in fade-in slide-in-from-bottom-2">
            <button 
              onClick={handleNextQuestion}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg flex items-center gap-2 transition-transform hover:-translate-y-0.5"
            >
              {currentQuestionIndex < quizData.length - 1 ? 'Next Question' : 'Finish Quiz'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex justify-center h-full max-h-[calc(100vh-80px)]">
      <div className="w-full max-w-4xl flex flex-col h-full bg-white/60 dark:bg-dark-800/60 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/60 dark:border-dark-600/50 overflow-hidden relative">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200/50 dark:border-dark-600/50 bg-white/70 dark:bg-dark-900/70 backdrop-blur-md flex justify-between items-center z-10 shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-lg relative">
              <Bot className="w-6 h-6" />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-dark-900 rounded-full shadow-sm"></span>
            </div>
            <div>
              <h3 className="font-bold text-[17px] text-slate-800 dark:text-white leading-tight">AI Interviewer</h3>
              <p className="text-[13px] text-slate-500 dark:text-slate-400 font-medium tracking-wide w-full max-w-[250px] truncate">Role: <span className="text-purple-600 dark:text-purple-400 font-bold">{role}</span></p>
            </div>
          </div>
          <button 
            onClick={() => {setMode('study'); setMessages([]);}}
            className="text-[13px] font-bold px-5 py-2.5 bg-slate-100 dark:bg-dark-700 hover:bg-slate-200 dark:hover:bg-dark-600 text-slate-600 dark:text-slate-300 rounded-xl transition-all shadow-sm flex items-center gap-2"
          >
            ← Back to Notes
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar relative z-0 scroll-smooth">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm mt-1 ${msg.role === 'user' ? 'bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/60 dark:to-blue-800/60 text-blue-700 dark:text-blue-300' : 'bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/60 dark:to-pink-900/60 text-purple-700 dark:text-purple-300'}`}>
                  {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`p-4 md:p-5 rounded-2xl shadow-sm text-[15px] leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-tr-sm' : 'bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 rounded-tl-sm border border-slate-100 dark:border-dark-600/50'}`}>
                  {msg.content}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start animate-in fade-in duration-300">
              <div className="flex gap-3 max-w-[80%] flex-row">
                <div className="w-9 h-9 mt-1 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/60 dark:to-pink-900/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 shadow-sm">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="p-5 rounded-2xl shadow-sm bg-white dark:bg-dark-700 rounded-tl-sm border border-slate-100 dark:border-dark-600/50 flex items-center gap-2 h-[46px]">
                  <span className="w-2 h-2 bg-purple-500/80 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
                  <span className="w-2 h-2 bg-purple-500/80 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                  <span className="w-2 h-2 bg-purple-500/80 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-1" />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white/70 dark:bg-dark-900/70 backdrop-blur-md border-t border-slate-200/50 dark:border-dark-600/50 shrink-0 z-10">
          <form onSubmit={handleSendMessage} className="relative flex items-end gap-3 mx-auto">
            <div className="relative flex-1 flex items-center gap-2 bg-white dark:bg-dark-800 border-2 border-slate-200/60 dark:border-dark-600/60 rounded-2xl shadow-sm focus-within:ring-0 focus-within:border-purple-500/80 transition-all overflow-visible">
              <textarea
                 value={currentInput}
                 onChange={(e) => setCurrentInput(e.target.value)}
                 onKeyDown={(e) => {
                   if (e.key === 'Enter' && !e.shiftKey) {
                     e.preventDefault();
                     handleSendMessage(e);
                   }
                 }}
                 placeholder="Type your answer... (Press Enter to send)"
                 className="flex-1 max-h-[120px] min-h-[56px] py-4 pl-5 pr-2 bg-transparent border-none focus:ring-0 text-slate-800 dark:text-white resize-none text-[15px] custom-scrollbar font-medium outline-none"
                 rows={1}
              />
              
              <div className="relative group shrink-0 pr-3">
                <input 
                  type="file" 
                  id="interviewDoubtUpload" 
                  className="hidden" 
                  onChange={handleUploadDoubt}
                />
                <button 
                  type="button"
                  onClick={() => document.getElementById('interviewDoubtUpload').click()}
                  className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-dark-700 hover:bg-slate-200 dark:hover:bg-dark-600 text-slate-500 flex items-center justify-center transition-colors"
                  title="Upload Doubt & Fetch Solution Link"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
              </div>
            </div>
            <button 
              type="submit"
              disabled={isLoading || !currentInput.trim()}
              className="w-[56px] h-[56px] shrink-0 bg-gradient-to-br from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-2xl flex items-center justify-center shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-[0_4px_15px_rgb(147,51,234,0.4)] hover:-translate-y-0.5 disabled:hover:translate-y-0"
            >
              <Send className="w-5 h-5 ml-0.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InterviewPrep;
