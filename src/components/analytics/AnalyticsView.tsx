import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, PieChart, Users, DollarSign, Award } from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { Customer, Transaction, Opportunity } from '../../types';

export const AnalyticsView: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);

  useEffect(() => {
    setCustomers(CRMService.getCustomers());
    setTransactions(CRMService.getTransactions());
    setOpportunities(CRMService.getOpportunities());
  }, []);

  // Lead Sources breakdown
  const sourcesCount: Record<string, number> = {};
  customers.forEach(c => {
    sourcesCount[c.source] = (sourcesCount[c.source] || 0) + 1;
  });

  const totalClosedVal = transactions.filter(t => t.status === 'received').reduce((a, b) => a + b.dealValue, 0);
  const totalNetComm = transactions.filter(t => t.status === 'received').reduce((a, b) => a + b.netProfit, 0);

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900">Báo Cáo Hiệu Suất & KPI Bán Hàng</h2>
        <p className="text-xs text-slate-500">Phân tích nguồn khách hàng, tỷ lệ chuyển đổi phễu & doanh thu hoa hồng</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs text-slate-500 font-semibold">Tỷ Lệ Chốt Thành Công</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {((customers.filter(c => c.status === 'closed').length / (customers.length || 1)) * 100).toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Trên tổng số {customers.length} khách hàng</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs text-slate-500 font-semibold">Giá Trị Giao Dịch Đã Chốt</div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {(totalClosedVal / 1000000000).toFixed(2)} Tỷ
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Doanh số thực tế</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs text-slate-500 font-semibold">Hoa Hồng Thực Nhận (Net)</div>
          <div className="text-2xl font-black text-teal-600 mt-1">
            {(totalNetComm / 1000000).toFixed(0)} Triệu
          </div>
          <div className="text-[11px] text-teal-600 mt-1">Lợi nhuận môi giới</div>
        </div>
      </div>

      {/* Lead Sources Distribution */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <PieChart className="w-4 h-4 text-emerald-600" /> Phân Bố Nguồn Khách Hàng
        </h3>

        <div className="space-y-2">
          {Object.entries(sourcesCount).map(([src, count]) => {
            const pct = ((count / customers.length) * 100).toFixed(0);
            return (
              <div key={src} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{src}</span>
                  <span>{count} khách ({pct}%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
