import React from 'react';

/**
 * Button Component
 * Sourced from {{DATA:DESIGN_SYSTEM:DESIGN_SYSTEM_2}}
 */
export const Button = ({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  onClick, 
  ariaLabel,
  className = '' 
}) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-200 rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none";
  
  const variants = {
    primary: "bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container",
    secondary: "bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container border border-outline",
    outline: "bg-transparent border border-primary text-primary hover:bg-primary-container hover:text-on-primary-container",
    error: "bg-error text-on-error hover:bg-error-container hover:text-on-error-container",
    success: "bg-success text-on-success hover:bg-success-container hover:text-on-success-container"
  };

  const sizes = {
    sm: "px-4 py-2 text-label-md",
    md: "px-6 py-3 text-label-lg",
    lg: "px-8 py-4 text-headline-sm"
  };

  return (
    <button 
      onClick={onClick}
      aria-label={ariaLabel}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
};

/**
 * Card Component
 */
export const Card = ({ children, variant = 'elevated', className = '' }) => {
  const baseStyles = "p-6 rounded-2xl transition-all duration-300";
  const variants = {
    elevated: "bg-surface-container-low shadow-sm hover:shadow-md dark:bg-surface-dim",
    outlined: "bg-transparent border border-outline-variant dark:border-outline",
    filled: "bg-surface-container dark:bg-surface-container-low"
  };

  return (
    <div className={`${baseStyles} ${variants[variant]} ${className}`}>
      {children}
    </div>
  );
};

/**
 * Input Component
 */
export const Input = ({ label, icon, type = 'text', placeholder, ariaLabel, error }) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-label-md text-on-surface-variant ms-1">{label}</label>}
    <div className="relative group">
      {icon && (
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors">
          {icon}
        </span>
      )}
      <input 
        type={type}
        placeholder={placeholder}
        aria-label={ariaLabel || label}
        className={`w-full ${icon ? 'ps-12' : 'ps-4'} pe-4 py-3 bg-surface-container-lowest border border-outline-variant rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none dark:bg-inverse-surface dark:text-inverse-on-surface ${error ? 'border-error' : ''}`}
      />
    </div>
    {error && <span className="text-label-sm text-error ms-1">{error}</span>}
  </div>
);

/**
 * Word Chip
 */
export const WordChip = ({ word, onClick, variant = 'choice' }) => (
  <button 
    onClick={onClick}
    className={`px-4 py-2 rounded-lg text-body-md font-medium transition-all active:scale-95 ${variant === 'choice' ? 'bg-secondary-container text-on-secondary-container border border-outline-variant hover:bg-secondary' : 'bg-primary text-on-primary shadow-sm'}`}
  >
    {word}
  </button>
);

/**
 * Progress Ring
 */
export const ProgressRing = ({ value, max = 100, label, size = 120 }) => {
  const radius = (size / 2) - 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / max) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="rotate-[-90deg]" width={size} height={size}>
        <circle 
          cx={size/2} cy={size/2} r={radius} 
          className="stroke-outline-variant fill-none" 
          strokeWidth="8"
        />
        <circle 
          cx={size/2} cy={size/2} r={radius} 
          className="stroke-primary fill-none transition-all duration-500" 
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-headline-md font-bold text-on-surface">{value}</span>
        {label && <span className="text-label-sm text-on-surface-variant">{label}</span>}
      </div>
    </div>
  );
};
