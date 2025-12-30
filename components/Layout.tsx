
import React, { ReactNode, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Shirt, PlusCircle, Sparkles, MessageCircle, Settings as SettingsIcon, ChevronLeft, Loader2, X, Plus } from 'lucide-react';

// --- ATOMIC COMPONENTS ---

export const Button: React.FC<{
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  className?: string;
  disabled?: boolean;
  isLoading?: boolean;
}> = ({ onClick, children, variant = 'primary', className = '', disabled, isLoading }) => {
  const baseStyle = "w-full py-3 rounded-xl font-semibold transition-all duration-200 active:scale-95 flex items-center justify-center";
  
  const variants = {
    primary: "bg-dark-gold dark:bg-dark-gold text-dark-bg hover:brightness-110 shadow-lg shadow-dark-gold/20",
    secondary: "bg-transparent border-2 border-dark-gold text-dark-gold hover:bg-dark-gold/10",
    danger: "bg-dark-error text-white"
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled || isLoading}
      className={`${baseStyle} ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : children}
    </button>
  );
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string }> = ({ label, className, ...props }) => (
  <div className="w-full mb-4">
    {label && <label className="block text-sm font-medium text-light-subtext dark:text-dark-subtext mb-1">{label}</label>}
    <input 
      className={`w-full px-4 py-3 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text focus:outline-none focus:border-dark-gold ${className}`}
      {...props}
    />
  </div>
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }> = ({ label, className, children, ...props }) => (
    <div className="w-full mb-4">
      {label && <label className="block text-sm font-medium text-light-subtext dark:text-dark-subtext mb-1">{label}</label>}
      <select 
        className={`w-full px-4 py-3 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text focus:outline-none focus:border-dark-gold appearance-none ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );

export const TagInput: React.FC<{ 
  label?: string; 
  tags: string[]; 
  onChange: (tags: string[]) => void 
}> = ({ label, tags, onChange }) => {
  const [input, setInput] = useState('');

  const addTag = () => {
    if (input.trim() && !tags.includes(input.trim())) {
      onChange([...tags, input.trim()]);
      setInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    onChange(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <div className="w-full mb-4">
      {label && <label className="block text-sm font-medium text-light-subtext dark:text-dark-subtext mb-1">{label}</label>}
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map(tag => (
          <span key={tag} className="px-3 py-1 bg-dark-gold/20 text-dark-gold text-sm rounded-full flex items-center">
            {tag}
            <button onClick={() => removeTag(tag)} className="ml-2 hover:text-white"><X size={12} /></button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input 
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add tag..."
          className="flex-1 px-4 py-2 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text focus:outline-none focus:border-dark-gold"
        />
        <button onClick={addTag} className="p-2 bg-light-panel dark:bg-dark-border rounded-lg text-light-text dark:text-dark-text">
          <Plus size={20} />
        </button>
      </div>
    </div>
  );
};

// --- LAYOUT COMPONENTS ---

export const MobileLayout: React.FC<{ children: ReactNode; showNav?: boolean; title?: string; backAction?: () => void }> = ({ 
  children, 
  showNav = true, 
  title,
  backAction 
}) => {
  return (
    <div className="min-h-screen w-full flex justify-center bg-light-bg dark:bg-dark-bg">
      <div className="w-full max-w-md h-screen flex flex-col relative bg-light-bg dark:bg-dark-bg shadow-2xl overflow-hidden">
        
        {/* Header */}
        {(title || backAction) && (
          <div className="absolute top-0 left-0 right-0 z-20 h-16 flex items-center px-4 bg-light-bg/80 dark:bg-dark-bg/80 backdrop-blur-md border-b border-light-divider dark:border-dark-divider">
            {backAction && (
              <button onClick={backAction} className="p-2 -ml-2 text-dark-gold">
                <ChevronLeft size={28} />
              </button>
            )}
            {title && <h1 className="text-xl font-bold text-light-text dark:text-dark-text ml-2">{title}</h1>}
          </div>
        )}

        {/* Content */}
        <main className={`flex-1 overflow-y-auto overflow-x-hidden ${title ? 'pt-16' : ''} ${showNav ? 'pb-24' : ''} scrollbar-hide`}>
          {children}
        </main>

        {/* Bottom Navigation */}
        {showNav && (
          <nav className="absolute bottom-0 left-0 right-0 h-20 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-lg border-t border-light-border dark:border-dark-border flex justify-around items-center px-2 pb-2 z-30">
            <NavItem to="/closet" icon={<Shirt size={22} />} label="Closet" />
            <NavItem to="/stylist" icon={<Sparkles size={22} />} label="Stylist" />
            <NavItem to="/add" icon={<PlusCircle size={28} />} label="Add" isPrimary />
            <NavItem to="/ask" icon={<MessageCircle size={22} />} label="Ask AI" />
            <NavItem to="/settings" icon={<SettingsIcon size={22} />} label="Settings" />
          </nav>
        )}
      </div>
    </div>
  );
};

const NavItem: React.FC<{ to: string; icon: ReactNode; label: string; isPrimary?: boolean }> = ({ to, icon, label, isPrimary }) => (
  <NavLink 
    to={to} 
    className={({ isActive }) => `
      flex flex-col items-center justify-center w-16 h-14 rounded-xl transition-all duration-200
      ${isActive ? 'text-dark-gold' : 'text-light-muted dark:text-dark-muted hover:text-light-subtext dark:hover:text-dark-subtext'}
      ${isPrimary ? 'mb-6' : ''}
    `}
  >
    <div className={`${isPrimary ? 'bg-dark-gold text-dark-bg p-3 rounded-full shadow-lg transform -translate-y-2' : ''}`}>
      {icon}
    </div>
    {!isPrimary && <span className="text-[10px] font-medium mt-1">{label}</span>}
  </NavLink>
);