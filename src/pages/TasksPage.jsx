import React, { useState, useEffect } from 'react';
import { getTasks, createTask, updateTask, toggleTask, deleteTask } from '../services/api';
import { Plus, Trash2, CheckSquare, BookOpen, Filter } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';

const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'homework', 'task', 'completed', 'pending'
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', type: 'homework', start_date: '', due_date: '', description: '' });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const res = await getTasks();
    setTasks(res.data);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (newTask.id) {
        await updateTask(newTask.id, newTask);
      } else {
        await createTask(newTask);
      }
      setShowAddModal(false);
      setNewTask({ title: '', type: 'homework', start_date: '', due_date: '', description: '' });
      fetchTasks();
    } catch (e) {
      console.error(e);
    }
  };

  const handleEdit = (task) => {
    setNewTask(task);
    setShowAddModal(true);
  };

  const handleDelete = async (id) => {
    if(!window.confirm('確定要刪除嗎？')) return;
    try {
      await deleteTask(id);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleTask(id);
      setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    } catch (e) {
      console.error(e);
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'completed') return t.completed;
    if (filter === 'pending') return !t.completed;
    return t.type === filter;
  });

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-zinc-100 flex items-center">
            <CheckSquare className="mr-3 text-emerald-500" />
            待辦事項
        </h1>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
        >
          <Plus size={18} className="mr-2" /> 新增任務
        </button>
      </div>

      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
        {['all', 'pending', 'completed', 'homework', 'task'].map(f => (
            <button
                key={f}
                onClick={() => setFilter(f)}
                className={clsx(
                    "px-4 py-1.5 rounded-full text-sm font-medium transition-colors capitalize",
                    filter === f ? "bg-zinc-100 text-zinc-900" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                )}
            >
                {f === 'all' ? '全部' : f === 'pending' ? '未完成' : f === 'completed' ? '已完成' : f === 'homework' ? '作業' : '一般任務'}
            </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTasks.map(task => (
            <div key={task.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between group hover:border-zinc-700 transition-colors">
                <div>
                    <div className="flex justify-between items-start mb-2">
                        <span className={clsx(
                            "text-xs px-2 py-1 rounded font-bold uppercase tracking-wider",
                            task.type === 'homework' ? "bg-blue-500/10 text-blue-400" : "bg-emerald-500/10 text-emerald-400"
                        )}>
                            {task.type === 'homework' ? '作業' : '任務'}
                        </span>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEdit(task)} className="text-zinc-600 hover:text-purple-400">
                                <Plus size={16} className="rotate-45" /> {/* Use Plus rotated as Edit icon alternative if Pencil not imported, or import Pencil */}
                            </button>
                            <button onClick={() => handleDelete(task.id)} className="text-zinc-600 hover:text-red-400">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                    <h3 className={clsx("font-semibold text-lg mb-2", task.completed ? "line-through text-zinc-500" : "text-zinc-200")}>
                        {task.title}
                    </h3>
                    <p className="text-zinc-500 text-sm line-clamp-3 mb-4">{task.description}</p>
                </div>
                
                <div className="flex flex-col gap-1 pt-4 border-t border-zinc-800">
                     {task.start_date && (
                        <div className="text-xs text-zinc-500 flex justify-between">
                            <span>開始:</span>
                            <span>{format(new Date(task.start_date), 'MM/dd HH:mm')}</span>
                        </div>
                    )}
                    <div className="text-xs text-zinc-500 flex justify-between mb-2">
                        <span>結束:</span>
                        <span>{task.due_date ? format(new Date(task.due_date), 'MM/dd HH:mm') : '-'}</span>
                    </div>
                    
                    <button 
                        onClick={() => handleToggle(task.id)}
                        className={clsx(
                            "w-full px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                            task.completed 
                                ? "bg-zinc-800 text-zinc-500 hover:bg-zinc-700" 
                                : "bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30"
                        )}
                    >
                        {task.completed ? '標記未完成' : '完成'}
                    </button>
                </div>
            </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-zinc-900 border border-zinc-700 p-6 rounded-xl w-full max-w-md shadow-2xl">
                <h2 className="text-xl font-bold mb-4 text-zinc-100">{newTask.id ? '編輯任務' : '新增任務'}</h2>
                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-sm text-zinc-400 mb-1">標題</label>
                        <input 
                            value={newTask.title} 
                            onChange={e => setNewTask({...newTask, title: e.target.value})}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-purple-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-zinc-400 mb-1">類型</label>
                        <select 
                            value={newTask.type} 
                            onChange={e => setNewTask({...newTask, type: e.target.value})}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 focus:outline-none"
                        >
                            <option value="homework">作業</option>
                            <option value="task">任務</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-zinc-400 mb-1">開始時間</label>
                            <input 
                                type="datetime-local"
                                value={newTask.start_date} 
                                onChange={e => setNewTask({...newTask, start_date: e.target.value})}
                                className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-zinc-400 mb-1">結束時間 (截止)</label>
                            <input 
                                type="datetime-local"
                                value={newTask.due_date} 
                                onChange={e => setNewTask({...newTask, due_date: e.target.value})}
                                className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 focus:outline-none"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm text-zinc-400 mb-1">描述</label>
                        <textarea 
                            value={newTask.description} 
                            onChange={e => setNewTask({...newTask, description: e.target.value})}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 focus:outline-none h-24"
                        />
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button 
                            type="button" 
                            onClick={() => {
                                setShowAddModal(false);
                                setNewTask({ title: '', type: 'homework', start_date: '', due_date: '', description: '' });
                            }}
                            className="px-4 py-2 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
                        >
                            取消
                        </button>
                        <button 
                            type="submit"
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors"
                        >
                            {newTask.id ? '保存' : '創建'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default TasksPage;
