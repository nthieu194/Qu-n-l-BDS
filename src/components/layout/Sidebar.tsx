import React from 'react';
import {
  LayoutDashboard, Users, Building2, GitPullRequest, CheckSquare,
  Calendar, Megaphone, DollarSign, Bot, BarChart3, Settings, Sparkles, Plus, Mic
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenQuickAdd: () => void;
  onOpenNaturalCRM: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  onOpenQuickAdd,
  onOpenNaturalCRM
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'customers', label: 'Khách hàng', icon: Users, badge: '20' },
    { id: 'properties', label: 'Bất động sản', icon: Building2, badge: '20' },
    { id: 'pipeline', label: 'Cơ hội bán hàng', icon: GitPullRequest },
    { id: 'tasks', label: 'Công việc', icon: CheckSquare, badge: '5' },
    { id: 'calendar', label: 'Lịch làm việc', icon: Calendar },
    { id: 'marketing', label: 'Trung tâm Marketing', icon: Megaphone },
    { id: 'transactions', label: 'Giao dịch & Hoa hồng', icon: DollarSign },
    { id: 'ai-assistant', label: 'Trợ lý AI', icon: Bot, isAi: true },
    { id: 'analytics', label: 'Báo cáo KPI', icon: BarChart3 },
    { id: 'settings', label: 'Cài đặt', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white text-slate-800 flex flex-col h-screen fixed top-0 left-0 z-30 border-r border-slate-200 hidden md:flex font-sans">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-base shadow-sm">
            R
          </div>
          <div>
            <div className="font-bold text-slate-900 text-base tracking-tight leading-none flex items-center gap-1.5">
              RealEstateOS
              <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-100">PRO</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Trợ lý điều hành môi giới</div>
          </div>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="p-4 space-y-2 border-b border-slate-100 bg-slate-50/50">
        <button
          onClick={onOpenQuickAdd}
          className="w-full py-2 px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg flex items-center justify-center gap-2 transition shadow-sm active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" /> + Tạo Nhanh (&lt; 30s)
        </button>

        <button
          onClick={onOpenNaturalCRM}
          className="w-full py-1.5 px-3 bg-white hover:bg-indigo-50/60 text-indigo-700 border border-slate-200 font-medium text-xs rounded-lg flex items-center justify-center gap-2 transition shadow-xs"
        >
          <Mic className="w-3.5 h-3.5 text-indigo-600" /> Nhập Bằng Giọng Nói
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium text-xs transition ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-2xs'
                  : item.isAi
                  ? 'text-indigo-600 hover:bg-indigo-50/80 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : item.isAi ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  isActive ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-500'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Footer / SaaS Tier */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 border border-slate-300">
            AN
          </div>
          <div className="text-left">
            <div className="text-xs font-bold text-slate-900 leading-none">Minh BĐS</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Gói Cao Cấp • An Giang</div>
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-indigo-600" />
      </div>
    </aside>
  );
};

