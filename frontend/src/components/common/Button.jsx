import React from 'react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  icon: Icon,
  iconPosition = 'left',
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-offset-1';

  const variants = {
    primary: 'bg-[#005EA1] hover:bg-[#004D85] text-white shadow-[4px_4px_10px_#A3B1C6,-3px_-3px_8px_#FFFFFF] focus:ring-[#005EA1] border border-transparent',
    secondary: 'nm-btn-raised text-[#171C21] focus:ring-[#A3B1C6]',
    success: 'bg-[#006D40] hover:bg-[#005632] text-white shadow-[4px_4px_10px_#A3B1C6,-3px_-3px_8px_#FFFFFF] focus:ring-[#006D40] border border-transparent',
    danger: 'bg-[#BA1A1A] hover:bg-[#991515] text-white shadow-[4px_4px_10px_#A3B1C6,-3px_-3px_8px_#FFFFFF] focus:ring-[#BA1A1A] border border-transparent',
    warning: 'bg-[#BF5503] hover:bg-[#994200] text-white shadow-[4px_4px_10px_#A3B1C6,-3px_-3px_8px_#FFFFFF] focus:ring-[#BF5503] border border-transparent',
    ghost: 'bg-transparent hover:bg-[#D5DCE6] text-[#414751] hover:text-[#171C21] border border-transparent focus:ring-[#A3B1C6]',
    outline: 'nm-inset text-[#005EA1] hover:text-[#004D85] focus:ring-[#005EA1]',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-xs sm:text-sm px-4 py-2 gap-2',
    lg: 'text-sm sm:text-base px-5 py-2.5 gap-2.5',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : Icon && iconPosition === 'left' ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      <span>{children}</span>
      {!loading && Icon && iconPosition === 'right' && (
        <Icon className="w-4 h-4 shrink-0" />
      )}
    </button>
  );
}
