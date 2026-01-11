
import { ThemeColor } from '../types';

export const getThemeClasses = (theme: ThemeColor) => {
  const themes = {
    indigo: {
      bg: 'bg-indigo-600',
      bgHover: 'hover:bg-indigo-700',
      bgLight: 'bg-indigo-50',
      text: 'text-indigo-600',
      border: 'border-indigo-200',
      borderFocus: 'focus:ring-indigo-500',
      ring: 'ring-indigo-500',
      shadow: 'shadow-indigo-200',
      shadowHover: 'hover:shadow-indigo-300'
    },
    blue: {
      bg: 'bg-blue-600',
      bgHover: 'hover:bg-blue-700',
      bgLight: 'bg-blue-50',
      text: 'text-blue-600',
      border: 'border-blue-200',
      borderFocus: 'focus:ring-blue-500',
      ring: 'ring-blue-500',
      shadow: 'shadow-blue-200',
      shadowHover: 'hover:shadow-blue-300'
    },
    rose: {
      bg: 'bg-rose-600',
      bgHover: 'hover:bg-rose-700',
      bgLight: 'bg-rose-50',
      text: 'text-rose-600',
      border: 'border-rose-200',
      borderFocus: 'focus:ring-rose-500',
      ring: 'ring-rose-500',
      shadow: 'shadow-rose-200',
      shadowHover: 'hover:shadow-rose-300'
    },
    emerald: {
      bg: 'bg-emerald-600',
      bgHover: 'hover:bg-emerald-700',
      bgLight: 'bg-emerald-50',
      text: 'text-emerald-600',
      border: 'border-emerald-200',
      borderFocus: 'focus:ring-emerald-500',
      ring: 'ring-emerald-500',
      shadow: 'shadow-emerald-200',
      shadowHover: 'hover:shadow-emerald-300'
    },
    amber: {
      bg: 'bg-amber-600',
      bgHover: 'hover:bg-amber-700',
      bgLight: 'bg-amber-50',
      text: 'text-amber-600',
      border: 'border-amber-200',
      borderFocus: 'focus:ring-amber-500',
      ring: 'ring-amber-500',
      shadow: 'shadow-amber-200',
      shadowHover: 'hover:shadow-amber-300'
    },
    violet: {
      bg: 'bg-violet-600',
      bgHover: 'hover:bg-violet-700',
      bgLight: 'bg-violet-50',
      text: 'text-violet-600',
      border: 'border-violet-200',
      borderFocus: 'focus:ring-violet-500',
      ring: 'ring-violet-500',
      shadow: 'shadow-violet-200',
      shadowHover: 'hover:shadow-violet-300'
    },
    slate: {
      bg: 'bg-slate-700',
      bgHover: 'hover:bg-slate-800',
      bgLight: 'bg-slate-100',
      text: 'text-slate-700',
      border: 'border-slate-300',
      borderFocus: 'focus:ring-slate-500',
      ring: 'ring-slate-500',
      shadow: 'shadow-slate-200',
      shadowHover: 'hover:shadow-slate-300'
    },
    cyan: {
      bg: 'bg-cyan-600',
      bgHover: 'hover:bg-cyan-700',
      bgLight: 'bg-cyan-50',
      text: 'text-cyan-600',
      border: 'border-cyan-200',
      borderFocus: 'focus:ring-cyan-500',
      ring: 'ring-cyan-500',
      shadow: 'shadow-cyan-200',
      shadowHover: 'hover:shadow-cyan-300'
    },
    fuchsia: {
      bg: 'bg-fuchsia-600',
      bgHover: 'hover:bg-fuchsia-700',
      bgLight: 'bg-fuchsia-50',
      text: 'text-fuchsia-600',
      border: 'border-fuchsia-200',
      borderFocus: 'focus:ring-fuchsia-500',
      ring: 'ring-fuchsia-500',
      shadow: 'shadow-fuchsia-200',
      shadowHover: 'hover:shadow-fuchsia-300'
    },
    orange: {
      bg: 'bg-orange-500',
      bgHover: 'hover:bg-orange-600',
      bgLight: 'bg-orange-50',
      text: 'text-orange-600',
      border: 'border-orange-200',
      borderFocus: 'focus:ring-orange-500',
      ring: 'ring-orange-500',
      shadow: 'shadow-orange-200',
      shadowHover: 'hover:shadow-orange-300'
    },
    teal: {
      bg: 'bg-teal-600',
      bgHover: 'hover:bg-teal-700',
      bgLight: 'bg-teal-50',
      text: 'text-teal-600',
      border: 'border-teal-200',
      borderFocus: 'focus:ring-teal-500',
      ring: 'ring-teal-500',
      shadow: 'shadow-teal-200',
      shadowHover: 'hover:shadow-teal-300'
    },
    pink: {
      bg: 'bg-pink-500',
      bgHover: 'hover:bg-pink-600',
      bgLight: 'bg-pink-50',
      text: 'text-pink-600',
      border: 'border-pink-200',
      borderFocus: 'focus:ring-pink-500',
      ring: 'ring-pink-500',
      shadow: 'shadow-pink-200',
      shadowHover: 'hover:shadow-pink-300'
    }
  };
  return themes[theme] || themes.indigo;
};
