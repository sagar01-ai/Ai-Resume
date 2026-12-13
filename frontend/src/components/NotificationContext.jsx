import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Bell, Briefcase, X, Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from './AuthContext';
import { apiUrl } from '../config/api';

const NotificationContext = createContext();

export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notification, setNotification] = useState(null);
  const seenJobsRef = useRef(new Set());
  const { user } = useAuth();

  // Welcome Notification Logic
  useEffect(() => {
    if (user) {
      setNotification({
        title: `Welcome back, ${user.full_name}!`,
        company: 'AI-Integrated Career Growth Platform System',
        isWelcome: true
      });
      const timer = setTimeout(() => {
        setNotification(null);
      }, 6000);
      return () => clearTimeout(timer);
    } else {
      setNotification(null);
      seenJobsRef.current = new Set();
    }
  }, [user]);

  // Job Polling Logic
  useEffect(() => {
    if (!user) return;

    let timeoutId;
    let intervalId;
    let dismissTimer;

    const fetchJobs = async () => {
      try {
        const searchParams = user?.domain ? `&search=${encodeURIComponent(user.domain)}` : '';
        const response = await fetch(apiUrl(`/api/jobs?limit=5${searchParams}`));
        if (!response.ok) return;
        const jobs = await response.json();

        if (Array.isArray(jobs) && jobs.length > 0) {
          const newJob = jobs.find((job) => !seenJobsRef.current.has(job.id));
          if (newJob) {
            seenJobsRef.current.add(newJob.id);
            setNotification(newJob);
            clearTimeout(dismissTimer);
            dismissTimer = setTimeout(() => {
              setNotification(null);
            }, 8000);
          }
        }
      } catch (error) {
        console.error('Failed to poll jobs:', error);
      }
    };

    timeoutId = setTimeout(() => {
      fetchJobs();
      intervalId = setInterval(fetchJobs, 30000);
    }, 10000);

    return () => {
      clearTimeout(timeoutId);
      clearInterval(intervalId);
      clearTimeout(dismissTimer);
    };
  }, [user?.email, user?.domain]);

  const closeNotification = () => setNotification(null);

  const triggerNotification = (job) => {
    setNotification(job);
    setTimeout(() => {
      setNotification(null);
    }, 8000);
  };

  return (
    <NotificationContext.Provider value={{ notification, triggerNotification, closeNotification }}>
      {children}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-right-8 fade-in fade-out duration-500">
          <div className="bg-white/90 dark:bg-dark-800/90 backdrop-blur-xl border-l-[6px] border-l-blue-500 border-y border-r border-slate-200/50 dark:border-dark-600/50 p-5 w-80 shadow-[0_10px_40px_rgba(59,130,246,0.25)] rounded-2xl relative group transform hover:-translate-y-1 transition-transform">
            <button
              onClick={closeNotification}
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white shrink-0 shadow-md relative overflow-hidden">
                <Sparkles className="w-6 h-6 absolute opacity-30 top-1 right-1" />
                {notification.isWelcome ? (
                  <UserCheck className="w-6 h-6" />
                ) : (
                  <Bell className="w-6 h-6 animate-[swing_2s_ease-in-out_infinite] origin-top" />
                )}
              </div>
              <div className="flex-1 pr-4">
                <h4 className="text-[13px] font-black tracking-widest uppercase text-slate-400 dark:text-slate-500 mb-1">
                  {notification.isWelcome ? 'System Initialized' : 'New Opportunity'}
                </h4>
                <p className="text-[15px] font-semibold text-slate-800 dark:text-white leading-tight line-clamp-2">{notification.title}</p>
                <p className="text-sm text-blue-600 dark:text-blue-400 mt-1.5 flex items-center gap-1.5 font-medium line-clamp-1">
                  <Briefcase className="w-3.5 h-3.5" /> {notification.company}
                </p>
                {!notification.isWelcome && (
                  <div className="mt-4 flex gap-2">
                    <a
                      href={notification.apply_url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 text-center py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-bold rounded-xl transition-all"
                    >
                      Apply Now
                    </a>
                  </div>
                )}
              </div>
            </div>
            <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-teal-500 animate-[shrink_8s_linear_forwards] rounded-bl" style={{ animationDuration: notification.isWelcome ? '6s' : '8s' }}></div>
          </div>
        </div>
      )}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shrink { from { width: 100%; } to { width: 0%; } }
        @keyframes swing {
          0%, 100% { transform: rotate(0deg); }
          20% { transform: rotate(15deg); }
          40% { transform: rotate(-10deg); }
          60% { transform: rotate(5deg); }
          80% { transform: rotate(-5deg); }
        }
      `}} />
    </NotificationContext.Provider>
  );
};
