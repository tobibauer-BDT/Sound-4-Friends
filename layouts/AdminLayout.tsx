import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Mic, Settings, Rss, Menu, X, Home, Music, Search, LogOut } from 'lucide-react';

export const AdminLayout: React.FC<{ onLogout: () => void; logoutError: string }> = ({ onLogout, logoutError }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    return () => {
      robotsMeta?.remove();
    };
  }, []);

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/episodes', icon: Mic, label: 'Episoden' },
    { path: '/admin/uploads', icon: Music, label: 'Mediathek' },
    { path: '/admin/seo', icon: Search, label: 'SEO - Google' },
    { path: '/admin/settings', icon: Settings, label: 'Einstellungen' },
    { path: '/admin/rss', icon: Rss, label: 'RSS Feed' },
  ];

  const isActive = (path: string) => {
      if (path === '/admin' && location.pathname === '/admin') return true;
      if (path !== '/admin' && location.pathname.startsWith(path)) return true;
      return false;
  };

  return (
    <div className="min-h-screen bg-dark flex text-gray-100 font-sans">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:sticky top-0 left-0 h-screen w-64 bg-[#0a0a0a] border-r border-gray-900 
        transform transition-transform duration-300 ease-in-out z-50
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white tracking-tight">
            Sound 4 Friends <span className="text-accent text-xs block font-mono font-normal">ADMIN</span>
          </h2>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-400">
            <X size={24} />
          </button>
        </div>

        <nav className="px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(item.path) 
                  ? 'bg-[#1a1a1a] text-accent border-l-2 border-accent' 
                  : 'text-gray-400 hover:bg-[#111] hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-900">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:text-white transition-colors">
            <Home size={20} />
            <span>Zur Webseite</span>
          </Link>
          <button type="button" onClick={onLogout} className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:text-white transition-colors">
            <LogOut size={20} />
            <span>Abmelden</span>
          </button>
          {logoutError && <p role="alert" className="px-4 text-sm text-red-400">{logoutError}</p>}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden border-b border-gray-900 p-4 bg-[#0a0a0a] flex items-center justify-between sticky top-0 z-30">
          <span className="font-bold">Admin Panel</span>
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-100">
            <Menu size={24} />
          </button>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};