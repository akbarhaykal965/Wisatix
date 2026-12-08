import React from 'react';
import { TicketStatus } from '../../types';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: TicketStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  className = ''
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2.5 py-1 gap-1',
    md: 'text-sm px-3.5 py-1.5 gap-1.5 font-semibold',
    lg: 'text-base px-5 py-2.5 gap-2 font-bold tracking-wide'
  };

  const iconSizes = {
    sm: 14,
    md: 16,
    lg: 20
  };

  switch (status) {
    case 'VALID':
      return (
        <span
          className={`inline-flex items-center rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold tracking-wide ${sizeClasses[size]} ${className}`}
        >
          <CheckCircle2 size={iconSizes[size]} className="text-emerald-700" />
          <span>VALID</span>
        </span>
      );

    case 'SUDAH DIGUNAKAN':
      return (
        <span
          className={`inline-flex items-center rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-semibold tracking-wide ${sizeClasses[size]} ${className}`}
        >
          <Clock size={iconSizes[size]} className="text-amber-700" />
          <span>SUDAH DIGUNAKAN</span>
        </span>
      );

    case 'TIDAK VALID':
    default:
      return (
        <span
          className={`inline-flex items-center rounded-md bg-rose-50 text-rose-800 border border-rose-200 font-semibold tracking-wide ${sizeClasses[size]} ${className}`}
        >
          <XCircle size={iconSizes[size]} className="text-rose-700" />
          <span>TIDAK VALID</span>
        </span>
      );
  }
};
