'use strict';

import React from 'react';

export function Button({ 
  children, 
  variant = 'primary', 
  className = '', 
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' 
}) {
  const baseStyle = "px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-all rounded-[2px] cursor-pointer focus:outline-none focus:ring-1 focus:ring-orange-600";
  const styles = {
    primary: "bg-orange-600 text-white hover:bg-orange-700 border border-transparent",
    secondary: "border border-stone-200 text-stone-900 bg-white hover:bg-stone-50",
    danger: "border border-red-200 text-red-700 bg-red-50 hover:bg-red-100",
    ghost: "text-stone-500 hover:text-orange-600 bg-transparent"
  };

  return (
    <button className={`${baseStyle} ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Input({ 
  label, 
  error, 
  className = '', 
  ...props 
}: React.InputHTMLAttributes<HTMLInputElement> & { 
  label?: string; 
  error?: string 
}) {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
          {label}
        </label>
      )}
      <input 
        className={`w-full px-3 py-2 border border-stone-200 focus:border-stone-900 bg-white text-stone-900 text-sm focus:outline-none rounded-[2px] transition-colors ${error ? 'border-red-400 focus:border-red-400' : ''} ${className}`}
        {...props}
      />
      {error && <span className="text-red-500 text-[10px] mt-0.5">{error}</span>}
    </div>
  );
}

export function Select({ 
  label, 
  error, 
  options, 
  className = '', 
  ...props 
}: React.SelectHTMLAttributes<HTMLSelectElement> & { 
  label?: string; 
  error?: string;
  options: { label: string; value: string }[]
}) {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
          {label}
        </label>
      )}
      <select 
        className={`w-full px-3 py-2 border border-stone-200 focus:border-stone-900 bg-white text-stone-900 text-sm focus:outline-none rounded-[2px] transition-colors ${error ? 'border-red-400 focus:border-red-400' : ''} ${className}`}
        {...props}
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {error && <span className="text-red-500 text-[10px] mt-0.5">{error}</span>}
    </div>
  );
}
