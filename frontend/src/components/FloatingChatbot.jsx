import { Bot, Send, User, X, MessageSquarePlus, Paperclip } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { apiUrl } from '../config/api';

const FloatingChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi there! I am your AI-Integrated Career Growth Platform assistant. How can I assist your career progression today?' }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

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
      setMessages(prev => [...prev, { role: 'assistant', content: "⚠️ Could not connect to API server." }]);
    }
  };

  const handleUploadDoubt = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileMsg = `[Uploaded: ${file.name}] I have a doubt regarding this. Please analyze the problem, provide a detailed step-by-step solution, and attach a reference link for further reading.`;
    setInput(fileMsg);
  };

  return (
    <>
      <div className={`fixed bottom-24 right-4 md:right-8 w-[calc(100vw-2rem)] md:w-[400px] bg-white/90 dark:bg-dark-800/95 backdrop-blur-md rounded-3xl shadow-2xl border border-slate-200 dark:border-dark-700 overflow-hidden transition-all duration-300 z-50 transform origin-bottom-right ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-75 opacity-0 translate-y-10 pointer-events-none'}`}>
        <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-between text-white shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide">AI-Integrated Career Growth Platform Pilot</h3>
              <p className="text-xs text-white/80 font-medium flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span> Online</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors"><X className="w-4 h-4" /></button>
        </div>

        <div className="h-96 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50/50 dark:bg-dark-900/50">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-primary-100 text-primary-700' : 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'}`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-none' : 'bg-white dark:bg-dark-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-dark-700'}`}>
                {msg.content}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-3 bg-white dark:bg-dark-800 border-t border-slate-100 dark:border-dark-700">
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-dark-900 rounded-full p-1 border border-slate-200 dark:border-dark-700 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all">
            <button 
              onClick={() => document.getElementById('chatDoubtUpload').click()}
              className="w-8 h-8 rounded-full text-slate-400 hover:text-primary-500 hover:bg-slate-200 dark:hover:bg-dark-800 flex items-center justify-center transition-colors shrink-0 ml-1"
              title="Upload Doubt & Solution Link"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input 
              type="file" 
              id="chatDoubtUpload" 
              className="hidden" 
              onChange={handleUploadDoubt}
            />
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything..." 
              className="flex-1 bg-transparent px-2 py-2 text-sm outline-none text-slate-800 dark:text-slate-200"
            />
            <button 
              onClick={handleSend}
              className="w-9 h-9 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 text-white flex items-center justify-center transition-all shadow-md shrink-0 mr-0.5"
            >
              <Send className="w-4 h-4 translate-x-[-1px] translate-y-[1px]" />
            </button>
          </div>
        </div>
      </div>

      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="fixed bottom-6 right-4 md:bottom-8 md:right-8 w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:shadow-[0_8px_40px_rgb(59,130,246,0.3)] hover:-translate-y-1 transition-all flex items-center justify-center z-50 border-2 border-white/20 group"
      >
        {isOpen ? <X className="w-6 h-6 text-white group-hover:rotate-90 transition-transform" /> : <MessageSquarePlus className="w-6 h-6 text-white" />}
      </button>
    </>
  );
};

export default FloatingChatbot;
