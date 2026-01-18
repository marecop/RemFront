import React, { useState, useMemo } from 'react';
import { format, isSameDay, addMinutes, differenceInMinutes, parseISO, setHours, setMinutes } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { User } from 'lucide-react';

const TIMES = Array.from({ length: 15 }, (_, i) => i + 7); // 7:00 to 21:00

const DayView = ({ date, courses, tasks }) => {
  // Filter items for this day
  const dayItems = useMemo(() => {
    // Filter courses
    // Convert date day (0-6) to DB day (1-5), handle Sunday(0) -> 7 if needed or ignore
    const dayOfWeek = date.getDay(); 
    const dbDayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
    
    const todaysCourses = courses
      .filter(c => c.day_of_week === dbDayOfWeek)
      .map(c => ({
        ...c,
        type: 'course',
        // Convert HH:mm to minutes from start of day (7:00)
        startMinutes: parseInt(c.start_time.split(':')[0]) * 60 + parseInt(c.start_time.split(':')[1]),
        endMinutes: parseInt(c.end_time.split(':')[0]) * 60 + parseInt(c.end_time.split(':')[1]),
      }));

    // Filter tasks
    const todaysTasks = tasks.filter(t => {
      // Show if start_date is today OR due_date is today
      // For simplicity, let's just map them if they have start_time/end_time on this day
      if (!t.start_date) return false;
      return isSameDay(new Date(t.start_date), date);
    }).map(t => {
       const start = new Date(t.start_date);
       const end = t.due_date ? new Date(t.due_date) : addMinutes(start, 60); // Default 1 hour duration
       return {
         ...t,
         name: t.title,
         location: t.type === 'homework' ? '作業' : '任務',
         color: t.type === 'homework' ? '#3b82f6' : '#10b981',
         type: 'task',
         startMinutes: start.getHours() * 60 + start.getMinutes(),
         endMinutes: end.getHours() * 60 + end.getMinutes(),
       };
    });

    return [...todaysCourses, ...todaysTasks].sort((a, b) => a.startMinutes - b.startMinutes);
  }, [date, courses, tasks]);

  const getPosition = (item) => {
    const startHour = 7; // View starts at 7:00
    const offset = item.startMinutes - (startHour * 60);
    const duration = item.endMinutes - item.startMinutes;
    return { top: offset, height: Math.max(duration, 30) }; // Min height 30m
  };

  return (
    <div className="flex-1 overflow-auto relative custom-scrollbar bg-zinc-900 rounded-xl border border-zinc-800">
       <div className="min-w-[300px] pb-8 relative">
          {/* Time Slots */}
          {TIMES.map((hour) => (
            <div key={hour} className="flex h-[60px] border-b border-zinc-800/50">
              <div className="w-14 flex-shrink-0 text-xs text-zinc-500 text-right pr-3 py-2 -mt-2.5 border-r border-zinc-800">
                {hour}:00
              </div>
              <div className="flex-1 relative">
                {/* Horizontal guide line */}
              </div>
            </div>
          ))}

          {/* Current Time Line (optional, skipping for simplicity) */}

          {/* Events Overlay */}
          <div className="absolute top-[10px] left-14 right-0 bottom-0 pointer-events-none"> 
            {/* top padding 10px to align with 7:00 text baseline slightly if needed, but here simple offset */}
            {dayItems.map((item, idx) => {
               const { top, height } = getPosition(item);
               if (top < 0) return null; // Started before 7am

               // Simple overlapping strategy: use left margin or width based on index if multiple items overlap
               // For lightweight app, we'll just stack them with some transparency or allow overlap
               
               return (
                 <div
                   key={`${item.type}-${item.id}`}
                   className="absolute left-1 right-1 px-1 pointer-events-auto"
                   style={{
                     top: `${top}px`,
                     height: `${height}px`,
                     maxWidth: '90%' // Prevent full width to show overlaps slightly
                   }}
                 >
                    <div 
                      className="h-full rounded-md p-2 text-xs overflow-hidden border-l-4 shadow-sm hover:brightness-110 transition-all cursor-pointer flex flex-col"
                      style={{ 
                        backgroundColor: `${item.color}20`, 
                        borderColor: item.color,
                        color: item.color 
                      }}
                    >
                      <div className="flex justify-between">
                         <span className="font-bold truncate">{item.name}</span>
                         {item.type === 'task' && <span className="text-[10px] opacity-70">Task</span>}
                      </div>
                      <div className="opacity-80 truncate">{item.location}</div>
                      {item.type === 'course' && item.teacher && (
                        <div className="opacity-70 truncate flex items-center mt-auto">
                            <User size={10} className="mr-1 inline" /> {item.teacher}
                        </div>
                      )}
                    </div>
                 </div>
               );
            })}
          </div>
       </div>
    </div>
  );
};

export default DayView;
