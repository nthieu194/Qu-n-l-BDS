import React, { useState } from 'react';
import {
  LayoutDashboard, Users, Building2, GitPullRequest, CheckSquare,
  Calendar, Megaphone, DollarSign, Bot, BarChart3, Settings, Menu, X, Plus, Mic
} from 'lucide-react';

interface MobileNavProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenQuickAdd: () => void;
  onOpenNaturalCRM: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  currentView,
  onNavigate,
  onOpenQuickAdd,
  onOpenNaturalCRM
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const mainNavs = [
    { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'customers', label: 'Khách hàng', icon: Users },
    { id: 'properties', label: 'BĐS', icon: Building2 },
    { id: 'pipeline', label: 'Pipeline', icon: GitPullRequest },
    { id: 'ai-assistant', label: 'Trợ lý AI', icon: Bot, isAi: true },
  ];

  const fullNavs = [
    { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'customers', label: 'Khách hàng CRM', icon: Users },
    { id: 'properties', label: 'Bất động sản', icon: Building2 },
    { id: 'pipeline', label: 'Cơ hội bán hàng', icon: GitPullRequest },
    { id: 'tasks', label: 'Công việc', icon: CheckSquare },
    { id: 'calendar', label: 'Lịch làm việc', icon: Calendar },
    { id: 'marketing', label: 'Trung tâm Marketing', icon: Megaphone },
    { id: 'transactions', label: 'Giao dịch & Hoa hồng', icon: DollarSign },
    { id: 'ai-assistant', label: 'Trợ lý Bán Hàng AI', icon: Bot },
    { id: 'analytics', label: 'Báo cáo KPI', icon: BarChart3 },
    { id: 'settings', label: 'Cài đặt', icon: Settings },
  ];

  return (
    <>
      {/* Top Mobile Header Trigger */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white text-slate-900 z-40 px-4 flex items-center justify-between border-b border-slate-200 shadow-2xs font-sans">
        <div className="flex items-center gap-2.5 font-bold text-base">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white text-sm shadow-xs">R</div>
          <span className="tracking-tight text-slate-900">RealEstateOS</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenNaturalCRM}
            className="p-2 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold flex items-center gap-1 border border-indigo-100"
          >
            <Mic className="w-4 h-4 text-indigo-600" />
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Full Screen Slide-Over Menu for Mobile */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-white text-slate-800 flex flex-col pt-16 animate-in slide-in-from-top duration-200 font-sans">
          <div className="p-4 border-b border-slate-100 flex gap-2 bg-slate-50">
            <button
              onClick={() => {
                onOpenQuickAdd();
                setIsOpen(false);
              }}
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> + Tạo Nhanh (&lt;30s)
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-1">
            {fullNavs.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition ${
                    isActive ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Fixed Navigation Bar for Mobile (One-Handed UX) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 z-30 flex items-center justify-around px-2 shadow-sm font-sans">
        {mainNavs.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition ${
                isActive ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${item.isAi ? 'text-indigo-600' : ''}`} />
              <span className="text-[10px] mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
};
