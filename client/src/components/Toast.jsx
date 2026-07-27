import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const Toast = ({ toast, onClose }) => {
  const { type, message } = toast;

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-spotify-dark/95 border-spotify-green/60 text-white',
          icon: <CheckCircle2 className="w-5 h-5 text-spotify-green shrink-0" />,
        };
      case 'error':
        return {
          bg: 'bg-spotify-dark/95 border-red-500/60 text-white',
          icon: <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />,
        };
      case 'info':
      default:
        return {
          bg: 'bg-spotify-dark/95 border-blue-500/60 text-white',
          icon: <Info className="w-5 h-5 text-blue-400 shrink-0" />,
        };
    }
  };

  const style = getTypeStyles();

  return (
    <div
      className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 animate-in slide-in-from-top-5 duration-200 ${style.bg}`}
    >
      <div className="flex items-center gap-3 text-sm font-medium">
        {style.icon}
        <span>{message}</span>
      </div>
      <button
        onClick={onClose}
        className="p-1 rounded-full text-spotify-subtext hover:text-white transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;
