import type { WeaponType } from '../types';

interface WeaponIconProps {
  weapon: WeaponType;
  className?: string;
}

export function WeaponIcon({ weapon, className = '' }: WeaponIconProps) {
  const size = 40;
  const shared = { width: size, height: size, className: `weapon-icon weapon-${weapon} ${className}`.trim() };

  switch (weapon) {
    case 'sword':
      return (
        <svg viewBox="0 0 24 48" {...shared} aria-hidden>
          <defs>
            <linearGradient id="sword-blade" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#b0bec5" />
              <stop offset="50%" stopColor="#eceff1" />
              <stop offset="100%" stopColor="#90a4ae" />
            </linearGradient>
            <linearGradient id="sword-handle" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#5d4037" />
              <stop offset="100%" stopColor="#3e2723" />
            </linearGradient>
          </defs>
          <path fill="url(#sword-blade)" d="M11 0 L13 0 L13 38 L11 38 Z" />
          <path fill="url(#sword-handle)" d="M9 38 L15 38 L15 48 L9 48 Z" />
          <ellipse cx="12" cy="40" rx="3" ry="1.5" fill="#4e342e" />
        </svg>
      );
    case 'staff':
      return (
        <svg viewBox="0 0 24 48" {...shared} aria-hidden>
          <defs>
            <linearGradient id="staff-wood" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8d6e63" />
              <stop offset="50%" stopColor="#5d4037" />
              <stop offset="100%" stopColor="#4e342e" />
            </linearGradient>
            <linearGradient id="staff-gem" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7e57c2" />
              <stop offset="100%" stopColor="#4527a0" />
            </linearGradient>
          </defs>
          <rect x="10" y="4" width="4" height="40" rx="1" fill="url(#staff-wood)" />
          <circle cx="12" cy="2" r="3" fill="url(#staff-gem)" />
          <circle cx="12" cy="2" r="1.5" fill="#b39ddb" opacity="0.8" />
        </svg>
      );
    case 'nunchucks':
      return (
        <svg viewBox="0 0 32 20" {...shared} aria-hidden>
          <defs>
            <linearGradient id="nunchuck-wood" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a1887f" />
              <stop offset="100%" stopColor="#5d4037" />
            </linearGradient>
          </defs>
          {/* Left stick (grip) – hand holds here; origin at left */}
          <rect x="0" y="6" width="10" height="5" rx="1" fill="url(#nunchuck-wood)" />
          {/* Chain */}
          <line x1="10" y1="8.5" x2="14" y2="8.5" stroke="#6d4c41" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="8.5" r="1.5" fill="#4e342e" />
          {/* Right stick */}
          <rect x="14" y="6" width="18" height="5" rx="1" fill="url(#nunchuck-wood)" />
        </svg>
      );
    case 'axe':
      return (
        <svg viewBox="0 0 28 44" {...shared} aria-hidden>
          <defs>
            <linearGradient id="axe-metal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#90a4ae" />
              <stop offset="50%" stopColor="#cfd8dc" />
              <stop offset="100%" stopColor="#78909c" />
            </linearGradient>
            <linearGradient id="axe-handle" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6d4c41" />
              <stop offset="100%" stopColor="#3e2723" />
            </linearGradient>
          </defs>
          <path fill="url(#axe-metal)" d="M4 0 L24 0 L20 18 L8 18 Z" />
          <path fill="url(#axe-handle)" d="M12 18 L16 18 L16 44 L12 44 Z" />
          <rect x="11" y="20" width="2" height="22" fill="#4e342e" />
        </svg>
      );
    case 'spear':
      return (
        <svg viewBox="0 0 20 52" {...shared} aria-hidden>
          <defs>
            <linearGradient id="spear-head" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#b0bec5" />
              <stop offset="100%" stopColor="#78909c" />
            </linearGradient>
            <linearGradient id="spear-shaft" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8d6e63" />
              <stop offset="100%" stopColor="#4e342e" />
            </linearGradient>
          </defs>
          <path fill="url(#spear-head)" d="M10 0 L20 8 L12 10 L10 8 Z M10 0 L0 8 L8 10 L10 8 Z" />
          <rect x="8" y="10" width="4" height="42" rx="1" fill="url(#spear-shaft)" />
        </svg>
      );
    default:
      return <svg viewBox="0 0 24 24" {...shared} aria-hidden><rect width="24" height="24" fill="#78909c" /></svg>;
  }
}
