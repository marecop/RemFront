import React, { useEffect, useState } from 'react';
import { X, Bell } from 'lucide-react';
import clsx from 'clsx';

const ToastContainer = ({ notifications, removeNotification }) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={clsx(
            "pointer-events-auto min-w-[300px] max-w-sm bg-zinc-900 border border-zinc-800 shadow-xl rounded-lg p-4 flex items-start gap-3 transform transition-all animate-slide-in",
            "hover:border-zinc-700"
          )}
        >
          <div className="text-purple-500 mt-1">
            <Bell size={18} />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-zinc-200">{notif.title}</h4>
            <p className="text-xs text-zinc-400 mt-1">{notif.message}</p>
          </div>
          <button
            onClick={() => removeNotification(notif.id)}
            className="text-zinc-500 hover:text-zinc-300"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
