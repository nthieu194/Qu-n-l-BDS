import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, CheckCircle, Clock, ArrowUpRight, Calculator, Calendar, Edit3, Trash2 } from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { Transaction } from '../../types';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';

export const TransactionView: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTrans, setEditingTrans] = useState<Partial<Transaction> | null>(null);

  useEffect(() => {
    setTransactions(CRMService.getTransactions());
  }, []);

  const totalGross = transactions.reduce((acc, t) => acc + t.grossCommission, 0);
  const totalNet = transactions.reduce((acc, t) => acc + t.netProfit, 0);

  const [deleteModal, setDeleteModal] = useState<{ id: string; name: string } | null>(null);

  const handleDeleteTrans = (id: string, name: string) => {
    setDeleteModal({ id, name });
  };

  const confirmDeleteTrans = () => {
    if (!deleteModal) return;
    CRMService.deleteTransaction(deleteModal.id);
    setTransactions(CRMService.getTransactions());
    setDeleteModal(null);
  };

  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTrans?.customerName || !editingTrans?.dealValue) return;

    const dealVal = Number(editingTrans.dealValue) || 2000000000;
    const commPct = Number(editingTrans.commissionPct) || 2.5;
    const partFee = Number(editingTrans.partnerFee) || 0;
    const mktCost = Number(editingTrans.marketingCost) || 0;

    const gross = (dealVal * commPct) / 100;
    const net = gross - partFee - mktCost;

    const saved: Transaction = {
      id: editingTrans.id || 'trans-' + Date.now(),
      userId: 'user',
      customerId: editingTrans.customerId || 'cust-1',
      customerName: editingTrans.customerName,
      propertyId: editingTrans.propertyId || 'prop-1',
      propertyTitle: editingTrans.propertyTitle || 'BĐS Long Xuyên',
      dealValue: dealVal,
      depositDate: editingTrans.depositDate || new Date().toISOString().split('T')[0],
      contractDate: editingTrans.contractDate || new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      commissionPct: commPct,
      grossCommission: gross,
      ownerFee: 0,
      partnerFee: partFee,
      marketingCost: mktCost,
      netProfit: net,
      status: editingTrans.status || 'pending_commission',
      createdAt: editingTrans.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    CRMService.saveTransaction(saved);
    setTransactions(CRMService.getTransactions());
    setIsFormOpen(false);
    setEditingTrans(null);
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Giao Dịch & Quản Lý Hoa Hồng</h2>
          <p className="text-xs text-slate-500">
            Theo dõi cọc, lịch ký hợp đồng công chứng & tính toán lợi nhuận ròng sau chi phí
          </p>
        </div>

        <button
          onClick={() => {
            setEditingTrans({});
            setIsFormOpen(true);
          }}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> + Nhập Giao Dịch Chốt Cọc
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs text-slate-500 font-semibold">Tổng Doanh Số Giao Dịch</div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {(transactions.reduce((acc, t) => acc + t.dealValue, 0) / 1000000000).toFixed(2)} Tỷ
          </div>
          <div className="text-[11px] text-slate-400 mt-1">{transactions.length} giao dịch thành công</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs text-slate-500 font-semibold">Tổng Hoa Hồng Gross</div>
          <div className="text-2xl font-black text-indigo-600 mt-1">
            {(totalGross / 1000000).toFixed(0)} Triệu
          </div>
          <div className="text-[11px] text-indigo-500 mt-1">Hoa hồng chưa trừ phí</div>
        </div>

        <div className="bg-emerald-900 text-white p-5 rounded-2xl shadow-md">
          <div className="text-xs text-emerald-300 font-bold">Lợi Nhuận Ròng (Net Earned)</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            {(totalNet / 1000000).toFixed(0)} Triệu
          </div>
          <div className="text-[11px] text-emerald-200 mt-1">Lợi nhuận ròng thực nhận của môi giới</div>
        </div>
      </div>

      {/* Transactions List Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100 font-bold text-slate-900 text-sm">
          Danh Sách Giao Dịch Chi Tiết
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <th className="p-3.5">Khách Hàng & BĐS</th>
                <th className="p-3.5">Giá Trị Giao Dịch</th>
                <th className="p-3.5">% Hoa Hồng</th>
                <th className="p-3.5">Phí CTV & Ads</th>
                <th className="p-3.5">Lợi Nhuận Ròng</th>
                <th className="p-3.5">Trạng Thái</th>
                <th className="p-3.5 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tr) => (
                <tr key={tr.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-3.5">
                    <div className="font-bold text-slate-900">{tr.customerName}</div>
                    <div className="text-slate-500 text-[11px]">{tr.propertyTitle}</div>
                  </td>
                  <td className="p-3.5 font-bold text-slate-800">
                    {(tr.dealValue / 1000000000).toFixed(2)} Tỷ
                  </td>
                  <td className="p-3.5 font-medium">{tr.commissionPct}%</td>
                  <td className="p-3.5 text-slate-500">
                    {((tr.partnerFee + tr.marketingCost) / 1000000).toFixed(1)}Tr
                  </td>
                  <td className="p-3.5 font-bold text-emerald-600">
                    {(tr.netProfit / 1000000).toFixed(0)} Triệu
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        tr.status === 'received'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {tr.status === 'received' ? 'Đã nhận đủ' : 'Chờ công chứng'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => {
                          setEditingTrans(tr);
                          setIsFormOpen(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg transition"
                        title="Sửa giao dịch"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTrans(tr.id, tr.customerName)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition"
                        title="Xóa giao dịch"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in duration-150">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">
                {editingTrans?.id ? 'Sửa Giao Dịch' : 'Nhập Giao Dịch Chốt Cọc Mới'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveTransaction} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tên khách chốt *</label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={editingTrans?.customerName || ''}
                  onChange={(e) => setEditingTrans({ ...editingTrans, customerName: e.target.value })}
                  className="w-full text-xs px-3.5 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tên / Mã BĐS *</label>
                <input
                  type="text"
                  required
                  placeholder="Lô KDC Mỹ Phước..."
                  value={editingTrans?.propertyTitle || ''}
                  onChange={(e) => setEditingTrans({ ...editingTrans, propertyTitle: e.target.value })}
                  className="w-full text-xs px-3.5 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Giá trị giao dịch (VNĐ) *</label>
                  <input
                    type="number"
                    required
                    step="50000000"
                    value={editingTrans?.dealValue || 2500000000}
                    onChange={(e) => setEditingTrans({ ...editingTrans, dealValue: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">% Hoa hồng *</label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    value={editingTrans?.commissionPct || 2.5}
                    onChange={(e) => setEditingTrans({ ...editingTrans, commissionPct: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Chia CTV (VNĐ)</label>
                  <input
                    type="number"
                    step="1000000"
                    value={editingTrans?.partnerFee || 0}
                    onChange={(e) => setEditingTrans({ ...editingTrans, partnerFee: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Chi phí Marketing / Ads</label>
                  <input
                    type="number"
                    step="1000000"
                    value={editingTrans?.marketingCost || 0}
                    onChange={(e) => setEditingTrans({ ...editingTrans, marketingCost: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
                >
                  Lưu Giao Dịch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteModal}
        title="Xóa Giao Dịch"
        message={`Bạn có chắc chắn muốn xóa giao dịch của khách hàng "${deleteModal?.name}" không? Dữ liệu doanh thu và lợi nhuận tương ứng sẽ bị loại bỏ khỏi thống kê.`}
        onConfirm={confirmDeleteTrans}
        onCancel={() => setDeleteModal(null)}
      />
    </div>
  );
};
