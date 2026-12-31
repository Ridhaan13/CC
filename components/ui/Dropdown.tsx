'use client';

import { useState, useRef, useEffect, ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DropdownProps {
  trigger: ReactNode;
  content: ReactNode;
  align?: 'left' | 'right';
  className?: string;
}

export function Dropdown({ trigger, content, align = 'right', className }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} className={cn('relative inline-block', className)}>
      <div onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
        {trigger}
      </div>

      {isOpen && (
        <div
          className={cn(
            'absolute z-50 mt-2 w-56 origin-top-right rounded-xl bg-white border border-canvas-border shadow-lg animate-slide-down',
            align === 'right' ? 'right-0' : 'left-0'
          )}
          role="menu"
        >
          <div className="py-1">{content}</div>
        </div>
      )}
    </div>
  );
}

interface DropdownItemProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  icon?: ReactNode;
}

export function DropdownItem({ children, onClick, className, disabled, icon }: DropdownItemProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-full px-4 py-2 text-left text-sm text-canvas-text hover:bg-canvas-bg transition-colors',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      role="menuitem"
    >
      <div className="flex items-center gap-2">
        {icon}
        {children}
      </div>
    </button>
  );
}

interface DropdownTriggerProps {
  children: ReactNode;
  className?: string;
  'aria-label'?: string;
}

export function DropdownTrigger({ children, className, 'aria-label': ariaLabel }: DropdownTriggerProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-canvas-text hover:text-canvas-accent transition-colors',
        className
      )}
      aria-haspopup="true"
      aria-expanded="false"
      aria-label={ariaLabel}
    >
      {children}
      <ChevronDown className="w-4 h-4 text-canvas-muted" aria-hidden="true" />
    </button>
  );
}