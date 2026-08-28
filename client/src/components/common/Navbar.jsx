import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, 
  Sparkles, 
  Moon, 
  Sun, 
  Shield, 
  User, 
  ChevronDown, 
  Layers, 
  PlusCircle, 
  UploadCloud,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useKnowledge } from '../../context/KnowledgeContext';

export const Navbar = ({ onOpenUploadModal }) => {
  const { user, role, quickSwitch, logout, isAdmin, isEditor } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const { openCommandPalette, toggleAiAssistant } = useKnowledge();
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleRoleChange = async (newRole) => {
    setIsRoleMenuOpen(false);
    await quickSwitch(newRole);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-sky-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-base bg-gradient-to-r from-slate-900 via-brand-700 to-sky-600 dark:from-white dark:via-sky-300 dark:to-brand-400 bg-clip-text text-transparent">
                  Enterprise Knowledge Portal
                </span>
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Secure Repository & AI Assistant
                </span>
              </div>
            </Link>
          </div>

          {/* Center Search Bar Trigger (Ctrl + K) */}
          <div className="flex-1 max-w-xl">
            <button
              onClick={openCommandPalette}
              className="w-full flex items-center justify-between px-3.5 py-2 text-sm text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 border border-slate-200/80 dark:border-slate-700/80 rounded-xl transition-all shadow-sm group"
            >
              <div className="flex items-center gap-2.5">
                <Search className="w-4 h-4 text-brand-500 group-hover:scale-110 transition-transform" />
                <span>Search documents, APIs, SOPs, FAQs...</span>
              </div>
              <div className="flex items-center gap-1">
                <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono font-medium text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded shadow-xs">
                  Ctrl
                </kbd>
                <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono font-medium text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded shadow-xs">
                  K
                </kbd>
              </div>
            </button>
          </div>

          {/* Right Action Icons & Role Switcher */}
          <div className="flex items-center gap-2">
            
            {/* Quick Action Button for Editors/Admins */}
            {isEditor && (
              <div className="hidden md:flex items-center gap-1.5">
                <Link
                  to="/documents/new"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-sm shadow-brand-500/20 transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Create</span>
                </Link>
                {onOpenUploadModal && (
                  <button
                    onClick={onOpenUploadModal}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    <UploadCloud className="w-3.5 h-3.5 text-brand-500" />
                    <span>Upload</span>
                  </button>
                )}
              </div>
            )}

            {/* AI RAG Assistant Button */}
            <button
              onClick={toggleAiAssistant}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 rounded-lg transition-all shadow-xs"
              title="Open AI Knowledge Assistant"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>

            {/* Dark / Light Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Fast RBAC Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setIsRoleMenuOpen(prev => !prev)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                  role === 'admin'
                    ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                    : role === 'editor'
                    ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                }`}
                title="Switch active role for testing permissions"
              >
                <Shield className="w-3.5 h-3.5" />
                <span className="capitalize font-semibold">{role}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {isRoleMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-1.5 z-50 text-xs">
                  <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Evaluate Roles (RBAC)
                  </div>
                  {[
                    { id: 'admin', label: 'Admin / CISO', desc: 'Full Access & Governance' },
                    { id: 'editor', label: 'Editor / Tech Lead', desc: 'Authoring & SOPs' },
                    { id: 'viewer', label: 'Viewer / Employee', desc: 'Search & Read Only' }
                  ].map(r => (
                    <button
                      key={r.id}
                      onClick={() => handleRoleChange(r.id)}
                      className={`w-full flex items-start justify-between px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
                        role === r.id ? 'bg-brand-50/70 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400' : ''
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{r.label}</div>
                        <div className="text-[10px] text-slate-400">{r.desc}</div>
                      </div>
                      {role === r.id && <Check className="w-3.5 h-3.5 mt-0.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Avatar Profile */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(prev => !prev)}
                  className="flex items-center gap-2 pl-1.5 pr-1 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                  />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 text-xs">
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {user.department}
                      </span>
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin/users"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="block px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        User Governance & Roles
                      </Link>
                    )}
                    <Link
                      to="/analytics"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="block px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      Audit Trail & Analytics
                    </Link>
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-3 py-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-medium"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
