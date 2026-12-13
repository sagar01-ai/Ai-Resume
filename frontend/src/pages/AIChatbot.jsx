import { Bot, Send, User, Paperclip } from 'lucide-react';
import { useState } from 'react';
import { apiUrl } from '../config/api';

const AIChatbot = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your AI-Integrated Career Growth Platform Assistant. I can help you improve your resume, practice interview questions, or suggest career paths. What would you like to focus on today?' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage = input;
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    
    try {
      const response = await fetch(apiUrl('/api/ai/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      });
      const data = await response.json();
      if (response.ok) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${data.detail}` }]);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'assistant', content: "⚠️ Could not connect to backend. Please ensure the Python FastAPI server is running on port 8000." }]);
    }
  };

  const handleUploadDoubt = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileMsg = `[Uploaded: ${file.name}] I have a doubt regarding this. Please analyze the problem, provide a detailed step-by-step solution, and attach a reference link for further reading.`;
    setInput(fileMsg);
  };

  return (
    <div className="h-full max-w-4xl mx-auto flex flex-col bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-slate-100 dark:border-dark-700 overflow-hidden animate-in fade-in duration-500">
      <div className="p-6 border-b border-slate-100 dark:border-dark-700 flex items-center gap-4 bg-slate-50/50 dark:bg-dark-900/50">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white shadow-md">
          <Bot className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold dark:text-white">AI-Integrated Career Growth Platform Assistant</h2>
          <p className="text-sm text-green-500 font-medium flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse"></span> Online
          </p>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-slate-100 dark:bg-dark-700 text-slate-600 dark:text-slate-300' : 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'}`}>
              {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
            <div className={`p-4 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-50 dark:bg-dark-700 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-dark-600'}`}>
              {msg.content}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-dark-700 bg-white dark:bg-dark-800">
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-xl p-2 focus-within:border-primary-500 transition-colors">
          <button 
            onClick={() => document.getElementById('aiChatDoubtUpload').click()}
            className="p-2.5 text-slate-400 hover:text-primary-600 hover:bg-slate-200 dark:hover:bg-dark-700 rounded-lg transition-colors shrink-0"
            title="Upload Doubt & Solution Link"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          <input 
            type="file" 
            id="aiChatDoubtUpload" 
            className="hidden" 
            onChange={handleUploadDoubt}
          />
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your career question..." 
            className="flex-1 bg-transparent px-2 py-2 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-400"
          />
          <button 
            onClick={handleSend}
            className="p-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChatbot;
