import React, { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { MobileNav } from './components/layout/MobileNav';

import { GlobalSearch } from './components/common/GlobalSearch';
import { QuickAddModal } from './components/common/QuickAddModal';
import { NaturalCRMModal } from './components/common/NaturalCRMModal';

import { DashboardView } from './components/dashboard/DashboardView';
import { CustomerView } from './components/customers/CustomerView';
import { PropertyView } from './components/properties/PropertyView';
import { PipelineView } from './components/pipeline/PipelineView';
import { TasksView } from './components/tasks/TasksView';
import { CalendarView } from './components/calendar/CalendarView';
import { TransactionView } from './components/transactions/TransactionView';
import { MarketingView } from './components/marketing/MarketingView';
import { AIAssistantView } from './components/ai-assistant/AIAssistantView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { SettingsView } from './components/settings/SettingsView';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Global Modals State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isNaturalCRMOpen, setIsNaturalCRMOpen] = useState(false);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleNavigate = (view: string, itemId?: string) => {
    setCurrentView(view);
    if (itemId) {
      setSelectedItemId(itemId);
    } else {
      setSelectedItemId(null);
    }
  };

  const getViewTitle = () => {
    switch (currentView) {
      case 'dashboard': return 'Tổng Quan Bàn Làm Việc';
      case 'customers': return 'Quản Lý Khách Hàng (CRM)';
      case 'properties': return 'Kho Bất Động Sản (Nguồn Hàng)';
      case 'pipeline': return 'Quy Trình Bán Hàng (Cơ Hội)';
      case 'tasks': return 'Quản Lý Công Việc';
      case 'calendar': return 'Lịch Hẹn & Dẫn Xem BĐS';
      case 'marketing': return 'Trung Tâm Marketing Bất Động Sản';
      case 'transactions': return 'Giao Dịch & Quản Lý Hoa Hồng';
      case 'ai-assistant': return 'Trợ Lý Bán Hàng AI RealEstateOS';
      case 'analytics': return 'Báo Cáo Hiệu Suất & KPI';
      case 'settings': return 'Cài Đặt Hệ Thống';
      default: return 'RealEstateOS';
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-800 font-sans flex flex-col md:flex-row antialiased">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/50 text-xs font-semibold flex items-center gap-2 animate-in slide-in-from-bottom duration-200">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          {toastMessage}
        </div>
      )}

      {/* Desktop Sidebar Navigation */}
      <Sidebar
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
        onOpenNaturalCRM={() => setIsNaturalCRMOpen(true)}
      />

      {/* Mobile Nav Top/Bottom */}
      <MobileNav
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
        onOpenNaturalCRM={() => setIsNaturalCRMOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 md:ml-64 pt-16 pb-20 md:pb-8">
        <Header
          currentViewTitle={getViewTitle()}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenQuickAdd={() => setIsQuickAddOpen(true)}
          onOpenNaturalCRM={() => setIsNaturalCRMOpen(true)}
        />

        <main className="flex-1 overflow-y-auto">
          {currentView === 'dashboard' && (
            <DashboardView
              onNavigate={handleNavigate}
              onOpenQuickAdd={() => setIsQuickAddOpen(true)}
              onOpenNaturalCRM={() => setIsNaturalCRMOpen(true)}
            />
          )}

          {currentView === 'customers' && (
            <CustomerView
              selectedCustomerId={selectedItemId}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'properties' && (
            <PropertyView
              selectedPropertyId={selectedItemId}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'pipeline' && (
            <PipelineView onNavigate={handleNavigate} />
          )}

          {currentView === 'tasks' && <TasksView />}

          {currentView === 'calendar' && <CalendarView />}

          {currentView === 'marketing' && <MarketingView />}

          {currentView === 'transactions' && <TransactionView />}

          {currentView === 'ai-assistant' && <AIAssistantView />}

          {currentView === 'analytics' && <AnalyticsView />}

          {currentView === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Global Modals */}
      <GlobalSearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={handleNavigate}
      />

      <QuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onSuccess={showToast}
      />

      <NaturalCRMModal
        isOpen={isNaturalCRMOpen}
        onClose={() => setIsNaturalCRMOpen(false)}
        onSuccess={showToast}
      />
    </div>
  );
}
