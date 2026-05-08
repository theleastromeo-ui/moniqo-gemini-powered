import { BottomNav } from './BottomNav';
import { Header } from './Header';
import { Outlet } from 'react-router-dom';

export function Layout() {
  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col font-body-lg">
      <Outlet />
      <BottomNav />
    </div>
  );
}
