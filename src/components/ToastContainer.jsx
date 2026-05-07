import React from 'react';
import { X, Info, AlertTriangle, CheckCircle, AlertOctagon } from 'lucide-react';
import { cn } from '../lib/utils';

const ICONS = {
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle,
  error: AlertOctagon
};

const COLORS = {
  info: 'bg-accent-blue',
  warning: 'bg-accent-yellow',
  success: 'bg-accent-green',
  error: 'bg-accent-red'
};

export default function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 pointer-events-none w-full max-w-sm">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || ICONS.info;
        return (
          <div
            key={toast.id}
            className={cn(
              "flex items-start gap-3 p-4 rounded-lg shadow-xl pointer-events-auto bg-bg-secondary border border-bg-tertiary animate-slide-in-right",
              "border-l-4",
              toast.type === 'warning' ? 'border-l-accent-yellow' :
              toast.type === 'error' ? 'border-l-accent-red' :
              toast.type === 'success' ? 'border-l-accent-green' : 'border-l-accent-blue'
            )}
          >
            <Icon className={cn("w-5 h-5 shrink-0", 
              toast.type === 'warning' ? 'text-accent-yellow' :
              toast.type === 'error' ? 'text-accent-red' :
              toast.type === 'success' ? 'text-accent-green' : 'text-accent-blue'
            )} />
            <div className="flex-1">
              {toast.title && <h4 className="font-semibold text-sm mb-1">{toast.title}</h4>}
              <p className="text-sm text-text-secondary">{toast.message}</p>
            </div>
            <button onClick={() => removeToast(toast.id)} className="p-1 hover:bg-bg-tertiary rounded">
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
