// ToastStack: Componente reutilizable de React
import { Check } from 'lucide-react';

export const ToastStack = ({ toasts }) => (
  <div className="toast-stack" aria-live="polite">
    {toasts.map((t) => (
      <div className="cp-toast" key={t.id}>
        <span className="ic"><Check size={16} strokeWidth={3} /></span>
        <span>{t.text}</span>
      </div>
    ))}
  </div>
);
