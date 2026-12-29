import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Mic, Settings, Rss, Menu, X, Home, Music, Search, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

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

  const handleLogout = () => {
      if(window.confirm("Möchtest du dich wirklich abmelden?")) {
        navigate('/');
      }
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
        fixed md:sticky top-0 left-0 h-screen bg-[#0a0a0a] border-r border-gray-900 
        transform transition-all duration-300 ease-in-out z-50 flex flex-col
        ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'}
        ${isCollapsed ? 'md:w-20' : 'md:w-64'}
      `}>
        <div className={`p-6 flex items-center h-20 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          {!isCollapsed && (
            <h2 className="text-xl font-bold text-white tracking-tight whitespace-nowrap overflow-hidden">
              Sound 4 Friends <span className="text-accent text-xs block font-mono font-normal">ADMIN</span>
            </h2>
          )}
          
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-400">
            <X size={24} />
          </button>

          <button 
             onClick={() => setIsCollapsed(!isCollapsed)} 
             className="hidden md:flex p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-gray-800 transition"
             title={isCollapsed ? "Menü ausklappen" : "Menü einklappen"}
          >
             {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        <nav className="px-3 space-y-2 mt-2 flex-1 overflow-y-auto overflow-x-hidden">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsSidebarOpen(false)}
              title={isCollapsed ? item.label : ''}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors whitespace-nowrap group ${
                isActive(item.path) 
                  ? 'bg-[#1a1a1a] text-accent' 
                  : 'text-gray-400 hover:bg-[#111] hover:text-white'
              } ${isCollapsed ? 'justify-center' : ''}`}
            >
              <item.icon size={20} className={`flex-shrink-0 ${isActive(item.path) ? 'text-accent' : 'group-hover:text-white'}`} />
              <span className={`font-medium transition-all duration-200 ${isCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100'}`}>
                  {item.label}
              </span>
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-900 space-y-1">
          <Link 
            to="/" 
            className={`flex items-center gap-3 px-3 py-3 text-gray-500 hover:text-white transition-colors rounded-lg hover:bg-gray-800 whitespace-nowrap ${isCollapsed ? 'justify-center' : ''}`}
            title="Zur Webseite"
          >
            <Home size={20} className="flex-shrink-0" />
            <span className={`transition-all duration-200 ${isCollapsed ? 'hidden' : 'block'}`}>Zur Webseite</span>
          </Link>
          
          <button 
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-3 text-red-400 hover:text-red-300 transition-colors rounded-lg hover:bg-red-900/10 whitespace-nowrap ${isCollapsed ? 'justify-center' : ''}`}
            title="Abmelden"
          >
            <LogOut size={20} className="flex-shrink-0" />
            <span className={`transition-all duration-200 ${isCollapsed ? 'hidden' : 'block'}`}>Abmelden</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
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