import React, { useState, useEffect } from 'react';
import CourseTable from '../components/CourseTable';
import TodoList from '../components/TodoList';
import { getCourses, getTasks, toggleTask, getUser } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const { user, loginUser } = useAuth();

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return '早安';
    if (hour >= 12 && hour < 18) return '午安';
    return '晚安';
  };

  const fetchData = async () => {
    try {
      const [coursesRes, tasksRes, userRes] = await Promise.all([
        getCourses(),
        getTasks(),
        getUser()
      ]);
      setCourses(coursesRes.data);
      setTasks(tasksRes.data);
      
      // Update user info if available
      if (userRes.data) {
        const token = localStorage.getItem('token');
        loginUser(token, { ...user, ...userRes.data });
      }
    } catch (error) {
      console.error('Failed to fetch data', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleTask = async (id) => {
    try {
      await toggleTask(id);
      setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    } catch (error) {
      console.error('Failed to toggle task', error);
    }
  };

  const displayName = user?.display_name || user?.username || '用戶';

  return (
    <div className="p-6 h-full flex flex-col gap-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">
            {greeting()}, {displayName}
          </h1>
          <p className="text-zinc-400 text-sm">這是你今天的概覽</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-light text-zinc-100">
            {new Date().toLocaleDateString('zh-TW', { month: 'short', day: 'numeric' })}
          </div>
          <div className="text-zinc-500 text-sm">
            {new Date().toLocaleDateString('zh-TW', { weekday: 'long' })}
          </div>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden min-h-0">
        <div className="lg:col-span-2 h-full min-h-[400px]">
          <CourseTable courses={courses} onUpdate={fetchData} />
        </div>
        <div className="h-full min-h-[400px]">
          <TodoList tasks={tasks} onToggle={handleToggleTask} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
