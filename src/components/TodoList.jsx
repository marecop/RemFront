import React from 'react';
import { Check, Circle, Clock } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const TodoList = ({ tasks, onToggle }) => {
  return (
    <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-zinc-100">待辦事項</h2>
        <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded-full">
          {tasks.filter(t => !t.completed).length} 待完成
        </span>
      </div>

      <div className="flex-1 overflow-auto space-y-2 pr-1 custom-scrollbar">
        {tasks.length === 0 ? (
          <div className="text-zinc-500 text-center py-8 text-sm">
            暫無待辦事項
          </div>
        ) : (
          <AnimatePresence mode='popLayout'>
            {tasks.map((task) => (
              <motion.div 
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                key={task.id} 
                className={clsx(
                  "group flex items-start p-3 rounded-lg border transition-colors",
                  task.completed ? "border-zinc-800 bg-zinc-900/50 opacity-50" : "border-zinc-800 bg-zinc-800/20 hover:bg-zinc-800/50"
                )}
              >
                <motion.button 
                  whileTap={{ scale: 0.8 }}
                  onClick={() => onToggle(task.id)}
                  className="mt-1 mr-3 text-zinc-500 hover:text-purple-400 transition-colors"
                >
                  {task.completed ? <Check size={18} className="text-purple-500" /> : <Circle size={18} />}
                </motion.button>
                
                <div className="flex-1 min-w-0">
                  <div className={clsx("font-medium text-sm truncate transition-all duration-300", task.completed ? "text-zinc-500 line-through" : "text-zinc-200")}>
                    {task.title}
                  </div>
                  
                  <div className="flex items-center mt-1 space-x-2 text-xs">
                    <span className={clsx(
                      "px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider",
                      task.type === 'homework' ? "bg-blue-500/10 text-blue-400" : "bg-emerald-500/10 text-emerald-400"
                    )}>
                      {task.type === 'homework' ? '作業' : '任務'}
                    </span>
                    
                    {task.due_date && (
                      <span className={clsx(
                        "flex items-center",
                        new Date(task.due_date) < new Date() && !task.completed ? "text-red-400" : "text-zinc-500"
                      )}>
                        <Clock size={10} className="mr-1" />
                        {format(new Date(task.due_date), 'MM/dd HH:mm')}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default TodoList;
