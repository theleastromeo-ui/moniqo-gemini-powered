import { Bell, ChevronLeft, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export function Header({ title = "FinTrack", showBack }: { title?: string, showBack?: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldShowBack = showBack !== undefined ? showBack : location.pathname !== '/';
  return (
    <header className="flex justify-between items-center w-full px-container-padding h-16 bg-surface fixed top-0 z-40">
      <div className="flex items-center gap-3">
        {shouldShowBack ? (
          <button onClick={() => navigate(-1)} className="text-primary active:scale-95 transition-transform" aria-label="Go back">
            <ChevronLeft size={24} />
          </button>
        ) : (
          <button className="w-8 h-8 rounded-full bg-primary-fixed overflow-hidden flex items-center justify-center text-on-primary-fixed active:scale-95 transition-transform" aria-label="Profile">
             <User size={18} />
          </button>
        )}
        <h1 className="font-headline-md text-headline-md text-primary">{title}</h1>
      </div>
      
      {!shouldShowBack && (
        <button className="text-primary hover:opacity-80 transition-opacity p-2 rounded-full active:scale-95 duration-100" aria-label="Notifications">
          <Bell size={24} />
        </button>
      )}
    </header>
  );
}
