import React, { useState, useEffect } from 'react';
import {
  Users, Building2, GitPullRequest, DollarSign, Calendar, CheckSquare,
  Sparkles, TrendingUp, PhoneCall, ArrowRight, Clock, Award, ShieldAlert,
  UserCheck, AlertCircle, RefreshCw
} from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { Customer, Property, Opportunity, Task, Transaction } from '../../types';

interface DashboardViewProps {
  onNavigate: (view: string, itemId?: string) => void;
  onOpenQuickAdd: () => void;
  onOpenNaturalCRM: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onOpenQuickAdd, onOpenNaturalCRM }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    setCustomers(CRMService.getCustomers());
    setProperties(CRMService.getProperties());
    setOpportunities(CRMService.getOpportunities());
    setTasks(CRMService.getTasks());
    setTransactions(CRMService.getTransactions());
  }, []);

  // Calculate Metrics
  const hotCustomers = customers.filter(c => c.aiCategory === 'Hot' || c.interestLevel === 'Cao');
  const newLeadsCount = customers.filter(c => c.status === 'new').length;
  const pendingTasksCount = tasks.filter(t => t.status === 'pending').length;

  const totalPipelineValue = opportunities.reduce((acc, o) => acc + o.estimatedValue, 0);
  const totalExpectedCommission = opportunities.reduce((acc, o) => acc + o.estimatedCommission, 0);
  const closedTransactions = transactions.filter(t => t.status === 'received');
  const totalNetEarned = closedTransactions.reduce((acc, t) => acc + t.netProfit, 0);

  // Funnel Stage Counts
  const funnel = {
    lead: customers.filter(c => c.status === 'new' || c.status === 'uncontacted').length,
    qualified: customers.filter(c => c.status === 'potential').length,
    consulting: customers.filter(c => c.status === 'consulting').length,
    viewing: customers.filter(c => c.status === 'viewing').length,
    negotiating: customers.filter(c => c.status === 'negotiating').length,
    closed: customers.filter(c => c.status === 'closed').length,
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 font-sans">
      {/* Top Welcome & AI Daily Briefing Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden border border-slate-800">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5" /> Bản Tin AI Hàng Ngày • Long Xuyên & An Giang
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Chào Minh BĐS, hôm nay bạn có <span className="text-indigo-400">{hotCustomers.length} khách Nóng</span> cần chốt!
            </h2>
            <p className="text-slate-300 text-xs md:text-sm max-w-2xl">
              "Hôm nay ưu tiên gọi điện cho anh Nguyễn Văn An (lô KDC Tây Sông Hậu) & anh Đặng Thanh Em (đất vườn Mỹ Hòa cọc 200tr)."
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={onOpenNaturalCRM}
              className="px-4 py-2.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 font-semibold text-xs rounded-lg border border-indigo-500/40 transition flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" /> Nhập Bằng Giọng Nói
            </button>
            <button
              onClick={onOpenQuickAdd}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-2"
            >
              + Thêm Nhanh CRM
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigate('customers')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Khách hàng CRM</span>
            <Users className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">{customers.length}</div>
          <div className="text-[11px] text-indigo-600 font-medium mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> {newLeadsCount} khách mới tuần này
          </div>
        </div>

        <div
          onClick={() => onNavigate('properties')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Nguồn BĐS Đang Bán</span>
            <Building2 className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">{properties.length}</div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">
            Kho hàng chính chủ An Giang
          </div>
        </div>

        <div
          onClick={() => onNavigate('pipeline')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Cơ Hội Bán Hàng</span>
            <GitPullRequest className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            {(totalPipelineValue / 1000000000).toFixed(1)} Tỷ
          </div>
          <div className="text-[11px] text-indigo-600 font-medium mt-1">
            Hoa hồng dự kiến: {(totalExpectedCommission / 1000000).toFixed(0)}Tr
          </div>
        </div>

        <div
          onClick={() => onNavigate('transactions')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Hoa Hồng Đã Nhận</span>
            <DollarSign className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            {(totalNetEarned / 1000000).toFixed(0)} Triệu
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">
            Lợi nhuận ròng tháng 8
          </div>
        </div>
      </div>

      {/* Main Grid: AI Recommendations & Sales Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): AI Recommendations + Urgent Tasks */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Prioritized Customers Recommendation */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Đề Xuất AI — Khách Ưu Tiên Hôm Nay</h3>
                  <p className="text-xs text-slate-500">Phân tích từ CRM để bạn không bỏ quên khách chốt</p>
                </div>
              </div>
              <button onClick={() => onNavigate('customers')} className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
                Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {hotCustomers.slice(0, 5).map((cust) => (
                <div
                  key={cust.id}
                  onClick={() => onNavigate('customers', cust.id)}
                  className="p-4 bg-slate-50 hover:bg-indigo-50/40 border border-slate-100 hover:border-indigo-200 rounded-xl transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm group-hover:text-indigo-700">{cust.name}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                        🔥 Điểm AI: {cust.aiScore}/100
                      </span>
                      <span className="text-xs text-slate-500 font-mono">{cust.phone}</span>
                    </div>
                    <div className="text-xs text-slate-600">
                      Nhu cầu: <span className="font-semibold">{cust.propertyType} {cust.locationPreference}</span> (Ngân sách: {(cust.budgetMax/1000000000).toFixed(1)} Tỷ)
                    </div>
                    {cust.nextBestAction && (
                      <div className="text-xs text-indigo-900 bg-white p-2 rounded-lg border border-indigo-100 font-medium">
                        👉 <span className="font-bold">Hành động tiếp theo:</span> {cust.nextBestAction}
                      </div>
                    )}
                  </div>

                  <button className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-xs shrink-0 self-start sm:self-center">
                    Gợi ý chăm sóc
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Urgent Tasks Today */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-slate-100 text-slate-700 rounded-xl">
                  <CheckSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Công Việc Cần Xử Lý ({pendingTasksCount})</h3>
                  <p className="text-xs text-slate-500">Các cuộc gọi, lịch xem nhà & chuẩn bị hợp đồng</p>
                </div>
              </div>
              <button onClick={() => onNavigate('tasks')} className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
                Xem Quản Lý Công Việc <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {tasks.slice(0, 4).map((task) => (
                <div key={task.id} className="p-3.5 border border-slate-100 rounded-xl hover:bg-slate-50 transition flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => {
                        CRMService.toggleTaskStatus(task.id);
                        setTasks(CRMService.getTasks());
                      }}
                      className="w-4 h-4 text-indigo-600 rounded accent-indigo-600 cursor-pointer"
                    />
                    <div>
                      <div className={`text-xs md:text-sm font-semibold ${task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {task.title}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Hạn: {task.dueDate} • Mức ưu tiên: <span className="font-semibold text-indigo-600">{task.priority === 'high' ? 'CAO' : task.priority === 'medium' ? 'TRUNG BÌNH' : 'THẤP'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Sales Funnel & Quick Stats */}
        <div className="space-y-6">
          {/* Sales Funnel Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h3 className="font-bold text-slate-900 text-base mb-1">Phễu Bán Hàng</h3>
            <p className="text-xs text-slate-500 mb-4">Trạng thái chuyển đổi khách hàng từ Khách mới đến Chốt</p>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Khách hàng mới</span>
                <span className="font-bold text-slate-900">{funnel.lead}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full" style={{ width: `${(funnel.lead / customers.length) * 100}%` }} />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Đang tư vấn</span>
                <span className="font-bold text-slate-900">{funnel.consulting}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${(funnel.consulting / customers.length) * 100}%` }} />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Đã dẫn xem nhà</span>
                <span className="font-bold text-slate-900">{funnel.viewing}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(funnel.viewing / customers.length) * 100}%` }} />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Đang đàm phán</span>
                <span className="font-bold text-slate-900">{funnel.negotiating}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-purple-500 h-full rounded-full" style={{ width: `${(funnel.negotiating / customers.length) * 100}%` }} />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Đã chốt thành công</span>
                <span className="font-bold text-emerald-600">{funnel.closed}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${(funnel.closed / customers.length) * 100}%` }} />
              </div>
            </div>
          </div>

          {/* Quick Real Estate Tools Launcher */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-sm border border-slate-800 space-y-3">
            <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-400" /> Trợ Lý AI Bất Động Sản
            </div>
            <div className="text-sm font-bold">Bạn muốn thực hiện công việc gì?</div>

            <div className="space-y-2 pt-1">
              <button
                onClick={() => onNavigate('ai-assistant')}
                className="w-full py-2.5 px-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold text-left transition flex items-center justify-between"
              >
                <span>💬 Hỏi AI về hoạt động CRM hôm nay</span>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-300" />
              </button>
              <button
                onClick={() => onNavigate('marketing')}
                className="w-full py-2.5 px-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold text-left transition flex items-center justify-between"
              >
                <span>🎬 Tạo video script TikTok & bài đăng FB</span>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-300" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
