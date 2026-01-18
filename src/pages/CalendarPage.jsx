import React, { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { getCourses, getTasks } from '../services/api';
import DayView from '../components/DayView';
import clsx from 'clsx';

const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cRes, tRes] = await Promise.all([getCourses(), getTasks()]);
      setCourses(cRes.data);
      setTasks(tRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  // Generate calendar days
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const getDayContent = (day) => {
    const dayTasks = tasks.filter(t => t.due_date && isSameDay(new Date(t.due_date), day));
    const dayOfWeek = day.getDay();
    const dbDayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
    const dayCourses = courses.filter(c => c.day_of_week === dbDayOfWeek);

    return { tasks: dayTasks, courses: dayCourses };
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  return (
    <div className="h-full flex flex-col lg:flex-row p-6 text-zinc-100 gap-6">
      {/* Left: Monthly Calendar */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CalendarIcon className="text-purple-500" />
            {format(currentDate, 'yyyy年 MMMM', { locale: zhTW })}
          </h1>
          <div className="flex gap-2">
            <button onClick={prevMonth} className="p-2 hover:bg-zinc-800 rounded-lg"><ChevronLeft /></button>
            <button onClick={() => { setCurrentDate(new Date()); setSelectedDate(new Date()); }} className="px-4 py-2 hover:bg-zinc-800 rounded-lg text-sm">今天</button>
            <button onClick={nextMonth} className="p-2 hover:bg-zinc-800 rounded-lg"><ChevronRight /></button>
          </div>
        </div>

        <div className="flex-1 bg-zinc-900 rounded-xl border border-zinc-800 p-4 flex flex-col min-h-[400px]">
          {/* Week headers */}
          <div className="grid grid-cols-7 mb-2">
            {['日', '一', '二', '三', '四', '五', '六'].map(d => (
              <div key={d} className="text-center text-zinc-500 text-sm py-2">{d}</div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 grid-rows-6 flex-1 gap-1">
            {calendarDays.map((day, idx) => {
              const { tasks: dTasks, courses: dCourses } = getDayContent(day);
              const isSelected = isSameDay(day, selectedDate);
              const isCurrentMonth = isSameMonth(day, currentDate);

              return (
                <div
                  key={day.toString()}
                  onClick={() => setSelectedDate(day)}
                  className={clsx(
                    "relative rounded-lg p-2 transition-colors cursor-pointer border border-transparent flex flex-col",
                    !isCurrentMonth && "opacity-30",
                    isSelected ? "bg-zinc-800 border-zinc-700" : "hover:bg-zinc-800/50",
                    isToday(day) && "bg-purple-900/20"
                  )}
                >
                  <div className={clsx(
                    "text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1",
                    isToday(day) ? "bg-purple-600 text-white" : "text-zinc-400"
                  )}>
                    {format(day, 'd')}
                  </div>

                  <div className="space-y-1 overflow-hidden flex-1">
                    {/* Dots for courses */}
                    <div className="flex gap-0.5 flex-wrap content-start">
                       {dCourses.slice(0, 4).map((c, i) => (
                         <div key={i} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.color }} />
                       ))}
                    </div>
                    {/* Dots for tasks */}
                    <div className="flex gap-0.5 flex-wrap content-start">
                       {dTasks.slice(0, 4).map((t, i) => (
                         <div key={i} className={clsx("w-1.5 h-1.5 rounded-full", t.type === 'homework' ? "bg-blue-400" : "bg-emerald-400")} />
                       ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Right: Selected Day Schedule View */}
      <div className="lg:w-96 w-full flex flex-col h-full bg-zinc-900 rounded-xl border border-zinc-800 p-4">
         <h2 className="text-lg font-bold mb-4 border-b border-zinc-800 pb-2">
            {format(selectedDate, 'MM月dd日 EEEE', { locale: zhTW })}
         </h2>
         <DayView date={selectedDate} courses={courses} tasks={tasks} />
      </div>
    </div>
  );
};

export default CalendarPage;
