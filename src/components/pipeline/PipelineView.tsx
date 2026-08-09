import React, { useState, useEffect } from 'react';
import {
  GitPullRequest, Plus, ChevronRight, DollarSign, Calendar,
  User, Building2, MoveRight, ArrowRight, CheckCircle2, Edit3, Trash2
} from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { Opportunity, PipelineStage } from '../../types';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';

interface PipelineViewProps {
  onNavigate: (view: string, itemId?: string) => void;
}

const STAGES: { id: PipelineStage; label: string; color: string }[] = [
  { id: 'lead_new', label: '1. Khách Mới', color: 'bg-blue-500' },
  { id: 'contacted', label: '2. Đã Liên Hệ', color: 'bg-cyan-500' },
  { id: 'consulting', label: '3. Đang Tư Vấn', color: 'bg-amber-500' },
  { id: 'property_sent', label: '4. Đã Gửi BĐS', color: 'bg-indigo-500' },
  { id: 'appointment_scheduled', label: '5. Đặt Lịch Hẹn', color: 'bg-purple-500' },
  { id: 'viewed', label: '6. Đã Xem BĐS', color: 'bg-fuchsia-500' },
  { id: 'negotiating', label: '7. Đàm Phán Giá', color: 'bg-orange-500' },
  { id: 'deposited', label: '8. Đặt Cọc', color: 'bg-teal-500' },
  { id: 'won', label: '9. Thành Công 🎉', color: 'bg-emerald-600' },
  { id: 'lost', label: '10. Thất Bại', color: 'bg-rose-500' },
];

export const PipelineView: React.FC<PipelineViewProps> = ({ onNavigate }) => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState<Partial<Opportunity> | null>(null);

  useEffect(() => {
    setOpportunities(CRMService.getOpportunities());
  }, []);

  const handleStageChange = (oppId: string, newStage: PipelineStage) => {
    CRMService.updateOpportunityStage(oppId, newStage);
    setOpportunities(CRMService.getOpportunities());
  };

  const [deleteModal, setDeleteModal] = useState<{ id: string; name: string } | null>(null);

  const handleDeleteOpp = (id: string, name: string) => {
    setDeleteModal({ id, name });
  };

  const confirmDeleteOpp = () => {
    if (!deleteModal) return;
    CRMService.deleteOpportunity(deleteModal.id);
    setOpportunities(CRMService.getOpportunities());
    setDeleteModal(null);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOpp?.customerName) return;

    const estVal = Number(editingOpp.estimatedValue) || 2000000000;
    const estComm = (estVal * 0.025);

    const saved: Opportunity = {
      id: editingOpp.id || 'opp-' + Date.now(),
      userId: 'user',
      customerId: editingOpp.customerId || 'cust-1',
      customerName: editingOpp.customerName,
      customerPhone: editingOpp.customerPhone || '0901234567',
      propertyId: editingOpp.propertyId,
      propertyTitle: editingOpp.propertyTitle || 'BĐS Long Xuyên',
      stage: (editingOpp.stage as PipelineStage) || 'lead_new',
      estimatedValue: estVal,
      estimatedCommission: estComm,
      probability: Number(editingOpp.probability) || 50,
      lastInteractionDate: editingOpp.lastInteractionDate || new Date().toISOString().split('T')[0],
      nextAction: editingOpp.nextAction || 'Gọi điện tư vấn',
      nextActionDate: editingOpp.nextActionDate || new Date().toISOString().split('T')[0],
      createdAt: editingOpp.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    CRMService.saveOpportunity(saved);
    setOpportunities(CRMService.getOpportunities());
    setIsFormOpen(false);
    setEditingOpp(null);
  };

  const totalValue = opportunities.reduce((acc, o) => acc + o.estimatedValue, 0);

  return (
    <div className="p-4 md:p-8 max-w-full mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Quy Trình Bán Hàng (Cơ Hội)</h2>
          <p className="text-xs text-slate-500">
            Theo dõi từng cơ hội giao dịch qua 10 giai đoạn từ Khách mới đến Chốt cọc thành công
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800">
            Tổng giá trị cơ hội: {(totalValue / 1000000000).toFixed(1)} Tỷ
          </div>
          <button
            onClick={() => {
              setEditingOpp({});
              setIsFormOpen(true);
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Thêm Cơ Hội Mới
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Kanban Columns */}
      <div className="flex gap-4 overflow-x-auto pb-6 pt-2">
        {STAGES.map((stage) => {
          const stageOpps = opportunities.filter((o) => o.stage === stage.id);
          const stageTotalValue = stageOpps.reduce((acc, o) => acc + o.estimatedValue, 0);

          return (
            <div
              key={stage.id}
              className="w-72 shrink-0 bg-slate-100/80 rounded-2xl p-3 border border-slate-200/80 flex flex-col max-h-[75vh]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${stage.color}`} />
                  <span className="font-bold text-slate-800 text-xs">{stage.label}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-white text-slate-600 rounded-full border border-slate-200">
                    {stageOpps.length}
                  </span>
                </div>
              </div>

              {stageOpps.length > 0 && (
                <div className="text-[11px] font-semibold text-slate-500 mb-2">
                  Giá trị: <span className="font-bold text-slate-800">{(stageTotalValue / 1000000000).toFixed(1)} Tỷ</span>
                </div>
              )}

              {/* Cards inside Column */}
              <div className="space-y-3 overflow-y-auto flex-1 pr-1">
                {stageOpps.map((opp) => (
                  <div
                    key={opp.id}
                    className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs hover:shadow-md transition space-y-2 group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="font-bold text-slate-900 text-xs group-hover:text-emerald-600">
                        {opp.customerName}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                          {opp.probability}%
                        </span>
                        <button
                          onClick={() => {
                            setEditingOpp(opp);
                            setIsFormOpen(true);
                          }}
                          className="p-1 text-slate-400 hover:text-emerald-600 rounded"
                          title="Sửa cơ hội"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteOpp(opp.id, opp.customerName)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          title="Xóa cơ hội"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {opp.propertyTitle && (
                      <div className="text-[11px] text-slate-600 flex items-center gap-1 font-medium line-clamp-1">
                        <Building2 className="w-3 h-3 text-slate-400 shrink-0" /> {opp.propertyTitle}
                      </div>
                    )}

                    <div className="text-xs font-extrabold text-slate-800 pt-1">
                      {(opp.estimatedValue / 1000000000).toFixed(2)} Tỷ
                      <span className="text-[10px] font-normal text-slate-500 ml-1">
                        (HH: {(opp.estimatedCommission / 1000000).toFixed(0)}Tr)
                      </span>
                    </div>

                    {opp.nextAction && (
                      <div className="text-[10px] text-slate-600 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                        👉 {opp.nextAction}
                      </div>
                    )}

                    {/* Move Stage Selector */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                      <span>Chuyển bước:</span>
                      <select
                        value={opp.stage}
                        onChange={(e) => handleStageChange(opp.id, e.target.value as PipelineStage)}
                        className="text-[10px] font-semibold bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-slate-800"
                      >
                        {STAGES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}

                {stageOpps.length === 0 && (
                  <div className="text-center py-8 text-slate-400 text-[11px]">Chưa có cơ hội ở bước này</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Opportunity Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in duration-150">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">
                {editingOpp?.id ? 'Sửa Cơ Hội Bán Hàng' : 'Thêm Cơ Hội Bán Hàng Mới'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveForm} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tên khách hàng *</label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A..."
                  value={editingOpp?.customerName || ''}
                  onChange={(e) => setEditingOpp({ ...editingOpp, customerName: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">BĐS quan tâm</label>
                <input
                  type="text"
                  placeholder="Lô KDC Tây Sông Hậu..."
                  value={editingOpp?.propertyTitle || ''}
                  onChange={(e) => setEditingOpp({ ...editingOpp, propertyTitle: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Giai đoạn</label>
                  <select
                    value={editingOpp?.stage || 'lead_new'}
                    onChange={(e) => setEditingOpp({ ...editingOpp, stage: e.target.value as PipelineStage })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white"
                  >
                    {STAGES.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Giá trị dự kiến (VNĐ)</label>
                  <input
                    type="number"
                    step="100000000"
                    value={editingOpp?.estimatedValue || 2000000000}
                    onChange={(e) => setEditingOpp({ ...editingOpp, estimatedValue: Number(e.target.value) })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tỉ lệ chốt (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editingOpp?.probability ?? 50}
                    onChange={(e) => setEditingOpp({ ...editingOpp, probability: Number(e.target.value) })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hành động tiếp theo</label>
                  <input
                    type="text"
                    value={editingOpp?.nextAction || ''}
                    onChange={(e) => setEditingOpp({ ...editingOpp, nextAction: e.target.value })}
                    placeholder="Dẫn xem nhà..."
                    className="w-full p-2.5 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
                >
                  Lưu Cơ Hội
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteModal}
        title="Xóa Cơ Hội Bán Hàng"
        message={`Bạn có chắc chắn muốn xóa cơ hội bán hàng với khách hàng "${deleteModal?.name}" không? Dữ liệu đã xóa sẽ không thể khôi phục.`}
        onConfirm={confirmDeleteOpp}
        onCancel={() => setDeleteModal(null)}
      />
    </div>
  );
};

