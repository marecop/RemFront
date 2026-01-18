import React, { useState, useEffect } from 'react';
import { getThoughts, createThought, deleteThought } from '../services/api';
import { Plus, Trash2, Brain, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

const ThoughtsPage = () => {
  const [thoughts, setThoughts] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newThought, setNewThought] = useState({ title: '', content: '' });

  useEffect(() => {
    fetchThoughts();
  }, []);

  const fetchThoughts = async () => {
    try {
      const res = await getThoughts();
      setThoughts(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createThought(newThought);
      setShowAddModal(false);
      setNewThought({ title: '', content: '' });
      fetchThoughts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('確定要刪除此想法嗎？')) return;
    try {
      await deleteThought(id);
      fetchThoughts();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-zinc-100 flex items-center">
          <Brain className="mr-3 text-purple-500" />
          想法與日記
        </h1>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAddModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
        >
          <Plus size={18} className="mr-2" /> 新增想法
        </motion.button>
      </div>

      <div className="flex-1 overflow-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {thoughts.map((thought, index) => (
            <motion.div
              key={thought.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              whileHover={{ scale: 1.02, y: -4 }}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col group hover:border-purple-500/50 transition-all"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-zinc-100 flex-1">{thought.title}</h3>
                <button
                  onClick={() => handleDelete(thought.id)}
                  className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity ml-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {thought.content && (
                <p className="text-zinc-400 text-sm mb-4 line-clamp-4 flex-1">{thought.content}</p>
              )}

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-800">
                <div className="flex items-center text-xs text-zinc-500">
                  <Calendar size={12} className="mr-1" />
                  {thought.created_at && format(new Date(thought.created_at), 'yyyy/MM/dd')}
                </div>
                {thought.contact_name && (
                  <span className="text-xs px-2 py-1 bg-purple-500/10 text-purple-400 rounded-full">
                    關於: {thought.contact_name}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {showAddModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setShowAddModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-700 p-6 rounded-xl w-full max-w-md shadow-2xl"
          >
            <h2 className="text-xl font-bold mb-4 text-zinc-100">新增想法</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1">標題</label>
                <input
                  value={newThought.title}
                  onChange={(e) => setNewThought({ ...newThought, title: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">內容</label>
                <textarea
                  value={newThought.content}
                  onChange={(e) => setNewThought({ ...newThought, content: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 h-32"
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded text-zinc-400 hover:text-zinc-100"
                >
                  取消
                </button>
                <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded">
                  創建
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default ThoughtsPage;
