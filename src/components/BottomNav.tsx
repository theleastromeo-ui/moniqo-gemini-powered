import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, PieChart, History, TrendingUp } from 'lucide-react';
import { cn } from '../lib/utils';

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 w-full z-50 flex justify-around items-center px-container-padding py-2 bg-surface-container-lowest border-t border-outline-variant shadow-sm rounded-t-lg pb-[env(safe-area-inset-bottom,16px)]">
      <NavItem to="/" icon={<Home size={24} />} label="Dashboard" />
      <NavItem to="/allocations" icon={<PieChart size={24} />} label="Allocations" />
      <NavItem to="/history" icon={<History size={24} />} label="History" />
      <NavItem to="/investments" icon={<TrendingUp size={24} />} label="Investments" />
    </nav>
  );
}

function NavItem({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) {
  return (
    <NavLink 
      to={to} 
      className={({ isActive }) => cn(
        "flex flex-col items-center justify-center p-2 rounded-lg transition-colors relative",
        isActive ? "text-primary after:content-[''] after:absolute after:-bottom-1 after:w-1 after:h-1 after:bg-primary after:rounded-full" : "text-on-surface-variant hover:bg-surface-container-low"
      )}
    >
      {icon}
      <span className="font-label-caps text-label-caps uppercase mt-1">{label}</span>
    </NavLink>
  );
}
