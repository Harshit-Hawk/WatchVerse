import { Outlet } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import MobileNav from '@/components/layout/MobileNav';
import ToastContainer from '@/components/ui/Toast';
import { useUIStore } from '@/store/uiStore';
import './AppLayout.css';

export default function AppLayout() {
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);

  return (
    <div className="wv-app-layout">
      <Sidebar />
      <main
        className="wv-app-layout__main"
        style={{ marginLeft: window.innerWidth > 768 ? (sidebarCollapsed ? 72 : 240) : 0 }}
      >
        <Outlet />
      </main>
      <MobileNav />
      <ToastContainer />
    </div>
  );
}
