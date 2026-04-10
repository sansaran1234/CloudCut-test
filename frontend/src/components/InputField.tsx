import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InputFieldProps {
  label: string;
  type: 'email' | 'password';
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  icon: LucideIcon;
  brandColor?: 'primary' | 'secondary';
  size?: 'default' | 'small';
  className?: string;
}

export const InputField = ({
  label,
  type,
  value,
  onChange,
  placeholder,
  icon: Icon,
  brandColor = 'primary',
  size = 'default',
  className
}: InputFieldProps) => {
  const focusColor = brandColor === 'secondary' ? 'focus:border-brand-secondary/50 focus:ring-4 focus:ring-brand-secondary/5' : 'focus:border-brand-primary/50 focus:ring-4 focus:ring-brand-primary/5';
  const iconFocusColor = brandColor === 'secondary' ? 'group-focus-within:text-brand-secondary' : 'group-focus-within:text-brand-primary';
  const py = size === 'small' ? 'py-3.5' : 'py-4';
  const labelSize = size === 'small' ? 'text-xs font-semibold text-white/40 uppercase tracking-wider' : 'text-[11px] font-bold text-white/30 uppercase tracking-[0.2em]';
  const inputBg = size === 'small' ? 'bg-white/5' : 'bg-white/[0.03]';
  const placeholderColor = size === 'small' ? 'placeholder:text-white/20' : 'placeholder:text-white/10';

  return (
    <div className={cn("space-y-2", className)}>
      <label className={labelSize}>{label}</label>
      <div className="relative group">
        <Icon className={cn("w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/20", iconFocusColor, "transition-colors")} />
        <input
          type={type}
          required
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={cn(
            "w-full border border-white/10 rounded-2xl pl-12 pr-4 text-white",
            inputBg,
            placeholderColor,
            py,
            focusColor,
            "focus:outline-none transition-all"
          )}
        />
      </div>
    </div>
  );
};