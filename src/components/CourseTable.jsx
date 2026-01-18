import React, { useState } from 'react';
import { Plus, X, Trash2, User } from 'lucide-react';
import { createCourse, deleteCourse } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const DAYS = ['週一', '週二', '週三', '週四', '週五'];
const TIMES = Array.from({ length: 13 }, (_, i) => i + 8); // 8:00 to 20:00

const CourseTable = ({ courses, onUpdate }) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null); // For editing/viewing details
  const [newCourse, setNewCourse] = useState({
    name: '',
    day_of_week: 1,
    start_time: '08:00',
    end_time: '09:00',
    location: '',
    teacher: '',
    color: '#8b5cf6'
  });

  const getCoursePosition = (course) => {
    const [startH, startM] = course.start_time.split(':').map(Number);
    const [endH, endM] = course.end_time.split(':').map(Number);
    
    const startOffset = (startH - 8) * 60 + startM;
    const duration = (endH * 60 + endM) - (startH * 60 + startM);
    
    return { top: startOffset, height: duration };
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createCourse(newCourse);
      setShowModal(false);
      onUpdate && onUpdate();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('確定要刪除此課程嗎？')) return;
    try {
      await deleteCourse(id);
      setSelectedCourse(null);
      onUpdate && onUpdate();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4 h-full flex flex-col overflow-hidden relative">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-zinc-100">課程表</h2>
        <motion.button 
          whileHover={{ scale: 1.1, backgroundColor: "rgba(39, 39, 42, 1)" }}
          whileTap={{ scale: 0.9 }}
          onClick={() => { setSelectedCourse(null); setShowModal(true); }}
          className="p-1.5 rounded-lg text-purple-400 transition-colors"
          title="新增課程"
        >
          <Plus size={20} />
        </motion.button>
      </div>
      
      <div className="flex-1 overflow-auto relative custom-scrollbar">
        <div className="grid grid-cols-[50px_repeat(5,_1fr)] gap-0 min-w-[600px] pb-8">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-zinc-900 border-b border-zinc-800"></div>
          {DAYS.map((day, i) => (
            <div key={day} className="sticky top-0 z-10 bg-zinc-900 text-center py-2 text-sm text-zinc-400 border-b border-zinc-800 border-l border-zinc-800/50">
              {day}
            </div>
          ))}

          {/* Time Slots */}
          {TIMES.map((hour) => (
            <React.Fragment key={hour}>
              <div className="text-xs text-zinc-500 text-right pr-2 py-2 -mt-2.5 h-[60px] border-r border-zinc-800">
                {hour}:00
              </div>
              {DAYS.map((_, i) => (
                <div key={`${hour}-${i}`} className="h-[60px] border-b border-r border-zinc-800/50 relative group">
                   {/* Optional: Add button on hover for empty slots could go here */}
                </div>
              ))}
            </React.Fragment>
          ))}

          {/* Courses Overlay */}
          <div className="absolute top-[37px] left-[50px] right-0 bottom-0 grid grid-cols-5 pointer-events-none">
            <AnimatePresence>
            {courses.map((course) => {
              const { top, height } = getCoursePosition(course);
              const colIndex = course.day_of_week - 1; 
              
              if (colIndex < 0 || colIndex > 4) return null;

              return (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ scale: 1.05, zIndex: 10 }}
                  key={course.id}
                  className="absolute w-full px-1 pointer-events-auto"
                  style={{
                    left: `${colIndex * 20}%`,
                    width: '20%',
                    top: `${top}px`,
                    height: `${height}px`
                  }}
                  onClick={() => setSelectedCourse(course)}
                >
                  <div 
                    className="h-full rounded-md p-2 text-xs overflow-hidden border-l-4 shadow-sm transition-all cursor-pointer flex flex-col"
                    style={{ 
                      backgroundColor: `${course.color}20`, 
                      borderColor: course.color,
                      color: course.color 
                    }}
                  >
                    <div className="font-bold truncate">{course.name}</div>
                    <div className="opacity-80 truncate">{course.location}</div>
                    {course.teacher && (
                      <div className="opacity-70 truncate text-[10px] mt-0.5 flex items-center">
                        <User size={10} className="mr-1 inline" /> {course.teacher}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
      {showModal && (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div 
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-zinc-900 border border-zinc-700 p-6 rounded-xl w-full max-w-sm shadow-2xl"
          >
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-zinc-100">新增課程</h3>
                <button onClick={() => setShowModal(false)} className="text-zinc-500 hover:text-zinc-300"><X size={20} /></button>
             </div>
             <form onSubmit={handleCreate} className="space-y-3">
               <input 
                 placeholder="課程名稱" 
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 text-sm focus:ring-1 focus:ring-purple-500 outline-none"
                 value={newCourse.name}
                 onChange={e => setNewCourse({...newCourse, name: e.target.value})}
                 required 
               />
               <div className="grid grid-cols-2 gap-2">
                 <select 
                   className="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 text-sm outline-none"
                   value={newCourse.day_of_week}
                   onChange={e => setNewCourse({...newCourse, day_of_week: Number(e.target.value)})}
                 >
                   {DAYS.map((d, i) => <option key={i} value={i+1}>{d}</option>)}
                 </select>
                 <input 
                   placeholder="地點" 
                   className="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 text-sm outline-none"
                   value={newCourse.location}
                   onChange={e => setNewCourse({...newCourse, location: e.target.value})}
                 />
               </div>
               <input 
                 placeholder="授課教師" 
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 text-sm outline-none"
                 value={newCourse.teacher}
                 onChange={e => setNewCourse({...newCourse, teacher: e.target.value})}
               />
               <div className="grid grid-cols-2 gap-2">
                 <input 
                   type="time" 
                   className="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 text-sm outline-none"
                   value={newCourse.start_time}
                   onChange={e => setNewCourse({...newCourse, start_time: e.target.value})}
                   required 
                 />
                 <input 
                   type="time" 
                   className="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 text-sm outline-none"
                   value={newCourse.end_time}
                   onChange={e => setNewCourse({...newCourse, end_time: e.target.value})}
                   required 
                 />
               </div>
               <div className="flex gap-2">
                 {['#8b5cf6', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'].map(c => (
                   <motion.button
                     whileHover={{ scale: 1.2 }}
                     whileTap={{ scale: 0.9 }}
                     key={c}
                     type="button"
                     className={`w-6 h-6 rounded-full border-2 ${newCourse.color === c ? 'border-white' : 'border-transparent'}`}
                     style={{ backgroundColor: c }}
                     onClick={() => setNewCourse({...newCourse, color: c})}
                   />
                 ))}
               </div>
               <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded text-sm mt-2"
               >
                創建
               </motion.button>
             </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Edit/View Modal */}
      <AnimatePresence>
      {selectedCourse && (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
           <motion.div 
             initial={{ scale: 0.9, y: 20 }}
             animate={{ scale: 1, y: 0 }}
             exit={{ scale: 0.9, y: 20 }}
             className="bg-zinc-900 border border-zinc-700 p-6 rounded-xl w-full max-w-sm shadow-2xl relative"
           >
              <button onClick={() => setSelectedCourse(null)} className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300"><X size={20} /></button>
              
              <h3 className="text-xl font-bold text-zinc-100 mb-1">{selectedCourse.name}</h3>
              <p className="text-zinc-400 text-sm mb-4">{selectedCourse.location}</p>
              
              <div className="space-y-2 text-sm text-zinc-300 mb-6">
                <div className="flex justify-between">
                  <span>時間</span>
                  <span>{DAYS[selectedCourse.day_of_week-1]} {selectedCourse.start_time} - {selectedCourse.end_time}</span>
                </div>
                {selectedCourse.teacher && (
                  <div className="flex justify-between">
                    <span>教師</span>
                    <span>{selectedCourse.teacher}</span>
                  </div>
                )}
              </div>

              <motion.button 
                whileHover={{ scale: 1.02, backgroundColor: "rgba(239, 68, 68, 0.2)" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleDelete(selectedCourse.id)}
                className="w-full flex items-center justify-center gap-2 border border-red-500/30 text-red-400 bg-red-500/10 py-2 rounded transition-colors"
              >
                <Trash2 size={16} /> 刪除課程
              </motion.button>
           </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};

export default CourseTable;
