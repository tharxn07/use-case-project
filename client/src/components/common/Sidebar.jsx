import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Code2, 
  CheckSquare, 
  BookOpen, 
  HelpCircle, 
  Sparkles, 
  BarChart3, 
  Users, 
  Bookmark, 
  Clock, 
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useKnowledge } from '../../context/KnowledgeContext';

export const Sidebar = () => {
  const { isAdmin, role } = useAuth();
  const { bookmarks, recentlyViewed } = useKnowledge();

  const navItems = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, exact: true },
    { to: '/documents', label: 'Documents', icon: FileText },
    { to: '/apis', label: 'API Catalog', icon: Code2 },
    { to: '/sops', label: 'SOPs & Workflows', icon: CheckSquare },
    { to: '/manuals', label: 'Manuals & Guides', icon: BookOpen },
    { to: '/faqs', label: 'FAQ Knowledge Hub', icon: HelpCircle },
    { to: '/ai-chat', label: 'AI RAG Assistant', icon: Sparkles, badge: 'Smart' },
    { to: '/analytics', label: 'Analytics & Audit', icon: BarChart3 },
    ...(isAdmin ? [{ to: '/admin/users', label: 'User Governance', icon: Users, badge: 'Admin' }] : [])
  ];

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block border-r border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-4 space-y-6">
      
      {/* Primary Navigation */}
      <div>
        <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-3 mb-2">
          Repository
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 text-xs font-medium rounded-xl transition-all ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-500/25 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                  }`
                }
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white/20 text-current border border-current/20">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bookmarks Section */}
      <div>
        <div className="flex items-center justify-between px-3 mb-2">
          <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Bookmarks
          </span>
          <span className="text-[11px] font-semibold text-slate-400">
            {bookmarks.length}
          </span>
        </div>
        {bookmarks.length === 0 ? (
          <div className="px-3 py-2 text-xs text-slate-400 italic">
            No bookmarked articles yet.
          </div>
        ) : (
          <div className="space-y-1">
            <NavLink
              to="/documents/doc-001"
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg truncate"
            >
              <Bookmark className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
              <span className="truncate">Microservices Architecture</span>
            </NavLink>
            <NavLink
              to="/documents/doc-004"
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg truncate"
            >
              <Bookmark className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
              <span className="truncate">SOP-019: Prod Deployment</span>
            </NavLink>
          </div>
        )}
      </div>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <div>
          <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-3 mb-2">
            Recently Viewed
          </div>
          <div className="space-y-1">
            {recentlyViewed.slice(0, 3).map((doc) => (
              <NavLink
                key={doc.id}
                to={`/documents/${doc.id}`}
                className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg truncate"
              >
                <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span className="truncate">{doc.title}</span>
              </NavLink>
            ))}
          </div>
        </div>
      )}

      {/* RBAC Security Notice Card */}
      <div className="p-3 bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-800/70 dark:to-slate-900/70 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Access Level: {role.toUpperCase()}</span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {role === 'admin' && 'You have full access to view, edit, classify, and configure all documents and users.'}
          {role === 'editor' && 'You can create, edit, upload, and update SOPs and API specifications.'}
          {role === 'viewer' && 'You have read access to Public and Internal documents with AI search capabilities.'}
        </p>
      </div>

    </aside>
  );
};
