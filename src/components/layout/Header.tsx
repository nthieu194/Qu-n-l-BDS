import React, { useState } from 'react';
import { Search, Bell, Sparkles, Plus, Mic, LogIn, LogOut, User as UserIcon, Database, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  currentViewTitle: string;
  onOpenSearch: () => void;
  onOpenQuickAdd: () => void;
  onOpenNaturalCRM: () => void;
  notificationsCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentViewTitle,
  onOpenSearch,
  onOpenQuickAdd,
  onOpenNaturalCRM,
  notificationsCount = 3
}) => {
  const { user, signInWithGoogle, logout, authError } = useAuth();
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-slate-200 fixed top-0 right-0 left-0 md:left-64 z-20 flex items-center justify-between px-4 md:px-8 font-sans">
      {/* Title */}
      <div className="flex items-center gap-2.5">
        <h1 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">{currentViewTitle}</h1>
        <span className="hidden sm:inline-block text-[11px] font-semibold px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
          An Giang & Miền Tây
        </span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global Search Button */}
        <button
          onClick={onOpenSearch}
          className="p-2 sm:px-3.5 sm:py-2 text-slate-600 hover:text-slate-900 bg-slate-100/80 hover:bg-slate-100 rounded-full transition text-xs font-medium flex items-center gap-2 border border-slate-200/60"
        >
          <Search className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden sm:inline">Tìm nhanh (Cmd + K)</span>
        </button>

        {/* Quick Voice Natural CRM */}
        <button
          onClick={onOpenNaturalCRM}
          className="p-2 sm:px-3 sm:py-2 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 rounded-lg border border-indigo-200/80 transition text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
          title="Nhập bằng giọng nói"
        >
          <Mic className="w-4 h-4 text-indigo-600" />
          <span className="hidden lg:inline">Giọng nói</span>
        </button>

        {/* Quick Add Button */}
        <button
          onClick={onOpenQuickAdd}
          className="p-2 sm:px-4 sm:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold text-xs transition shadow-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">+ Mới</span>
        </button>

        {/* Google Authentication & Firestore Sync Controls */}
        <div className="relative">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition border border-emerald-200 bg-emerald-50/50"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || 'User'} className="w-7 h-7 rounded-full border border-emerald-400" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="hidden lg:block text-left pr-1">
                  <div className="text-xs font-bold text-slate-800 line-clamp-1">{user.displayName || 'Thành viên'}</div>
                  <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                    <Database className="w-3 h-3" /> Firestore Active
                  </div>
                </div>
              </button>

              {/* Dropdown Menu */}
              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 text-xs space-y-2">
                  <div className="p-2.5 bg-slate-50 rounded-xl space-y-1">
                    <p className="font-bold text-slate-900">{user.displayName || 'Tài khoản Google'}</p>
                    <p className="text-[11px] text-slate-500 break-all">{user.email}</p>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 pt-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Đã đồng bộ trực tiếp với Firestore
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      logout();
                    }}
                    className="w-full text-left px-3 py-2 text-rose-600 hover:bg-rose-50 font-semibold rounded-xl transition flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Đăng xuất Google
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={signInWithGoogle}
              className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-2 border border-slate-700"
              title="Xác thực Google để đồng bộ Firestore"
            >
              <LogIn className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Đăng Nhập Google</span>
            </button>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition">
            <Bell className="w-5 h-5" />
            {notificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {notificationsCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

