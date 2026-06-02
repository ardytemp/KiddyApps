import React from "react";
import { cn } from "../../lib/utils";

interface AtomScaleButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
  variant: "BB" | "MB" | "BSH" | "BSB";
  customColor?: string;
}

const variants = {
  BB: {
    active: "bg-rose-600 border-rose-700 text-white shadow-md shadow-rose-600/20 hover:bg-rose-700",
    inactive: "bg-rose-50/50 border-rose-200/80 text-rose-700 hover:bg-rose-100/70 hover:border-rose-300 dark:bg-rose-950/10 dark:border-rose-900/40 dark:text-rose-400",
    badge: "bg-rose-200 text-rose-800"
  },
  MB: {
    active: "bg-amber-500 border-amber-600 text-white shadow-md shadow-amber-500/20 hover:bg-amber-600",
    inactive: "bg-amber-50/50 border-amber-200/80 text-amber-700 hover:bg-amber-100/70 hover:border-amber-300 dark:bg-amber-950/10 dark:border-amber-900/40 dark:text-amber-400",
    badge: "bg-amber-200 text-amber-900"
  },
  BSH: {
    active: "bg-emerald-600 border-emerald-700 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700",
    inactive: "bg-emerald-50/50 border-emerald-200/80 text-emerald-700 hover:bg-emerald-100/70 hover:border-emerald-300 dark:bg-emerald-950/10 dark:border-emerald-900/40 dark:text-emerald-400",
    badge: "bg-emerald-200 text-emerald-900"
  },
  BSB: {
    active: "bg-sky-600 border-sky-700 text-white shadow-md shadow-sky-600/20 hover:bg-sky-700",
    inactive: "bg-sky-50/50 border-sky-200/80 text-sky-700 hover:bg-sky-100/70 hover:border-sky-300 dark:bg-sky-950/10 dark:border-sky-900/40 dark:text-sky-400",
    badge: "bg-sky-200 text-sky-900"
  }
};

export const AtomScaleButton: React.FC<AtomScaleButtonProps> = ({ 
  label, 
  active, 
  onClick, 
  variant, 
  customColor 
}) => {
  const isHex = customColor && (customColor.startsWith('#') || customColor.startsWith('rgb') || customColor.startsWith('hsl'));

  // If there's a customColor, determine if we should apply a hex style or use standard variants.
  // When a Tailwind class name is passed (like 'bg-red-500'), we apply it as a class,
  // otherwise we use our brand new premium designs.
  const activeClass = isHex 
    ? "text-white border-transparent shadow-md"
    : (customColor ? `${customColor} text-white border-transparent shadow-md` : variants[variant].active);

  const buttonStyle = active && isHex 
    ? { backgroundColor: customColor, borderColor: customColor } 
    : undefined;

  return (
    <button
      id={`btn-${variant}-${label}`}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "flex-1 min-h-[44px] px-2.5 rounded-2xl text-[12px] font-black transition-all duration-200 border active:scale-[0.96] flex items-center justify-center text-center cursor-pointer leading-tight uppercase select-none tracking-wider gap-1.5 relative",
        active 
          ? activeClass 
          : variants[variant].inactive
      )}
      style={buttonStyle}
    >
      <span className="truncate">{label}</span>
      {active && (
        <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0 animate-ping absolute top-1 right-1" />
      )}
    </button>
  );
};


