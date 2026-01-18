import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Calendar as CalendarIcon, LogOut, User, Brain } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTasks } from '../services/api';
import ToastContainer from './Toast';
import clsx from 'clsx';
import { differenceInMinutes } from 'date-fns';

const Layout = () => {
  const { logoutUser } = useAuth();
  const location = useLocation();
  const [notifications, setNotifications] = useState([]);

  const navItems = [
    { path: '/dashboard', label: '主頁', icon: LayoutDashboard },
    { path: '/tasks', label: '待辦', icon: CheckSquare },
    { path: '/calendar', label: '日歷', icon: CalendarIcon },
    { path: '/contacts', label: '關係', icon: User },
    { path: '/thoughts', label: '想法', icon: Brain },
    { path: '/settings', label: '設置', icon: LogOut },
  ];

  // Notification Logic
  useEffect(() => {
    const checkUpcomingTasks = async () => {
      try {
        const res = await getTasks();
        const tasks = res.data;
        const now = new Date();

        tasks.forEach(task => {
          if (!task.completed && task.due_date) {
            const dueDate = new Date(task.due_date);
            const diffMinutes = differenceInMinutes(dueDate, now);
            
            if (diffMinutes > 0 && diffMinutes <= 60) {
              const notifKey = `notified_${task.id}_${dueDate.getTime()}`;
              const hasNotified = localStorage.getItem(notifKey);

              if (!hasNotified) {
                addNotification({
                  id: Date.now(),
                  title: '任務即將到期',
                  message: `"${task.title}" 將在 ${diffMinutes} 分鐘後截止`
                });
                localStorage.setItem(notifKey, 'true');
              }
            }
          }
        });
      } catch (error) {
        console.error("Failed to check tasks", error);
      }
    };

    checkUpcomingTasks();
    const interval = setInterval(checkUpcomingTasks, 60000);

    return () => clearInterval(interval);
  }, []);

  const addNotification = (notif) => {
    setNotifications(prev => [...prev, notif]);
    setTimeout(() => {
      removeNotification(notif.id);
    }, 5000);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="flex h-screen bg-zinc-900 text-zinc-100 font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col p-4">
        <div className="text-xl font-bold mb-8 px-4 text-purple-400">Agenda+</div>
        
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={clsx(
                  'flex items-center px-4 py-3 rounded-lg transition-colors',
                  isActive 
                    ? 'bg-purple-600/20 text-purple-300' 
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                )}
              >
                <Icon size={20} className="mr-3" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <button 
          onClick={logoutUser}
          className="flex items-center px-4 py-3 text-zinc-400 hover:text-red-400 transition-colors mt-auto"
        >
          <LogOut size={20} className="mr-3" />
          登出
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto relative">
        <Outlet />
        <ToastContainer notifications={notifications} removeNotification={removeNotification} />
      </div>
    </div>
  );
};

export default Layout;
