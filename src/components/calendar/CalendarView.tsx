import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, User, Building2, Plus, CheckCircle, CheckCircle2, Edit3, Trash2, Filter } from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { Appointment, Customer, Property } from '../../types';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';

export const CalendarView: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'scheduled' | 'completed'>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Partial<Appointment> | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    setAppointments(CRMService.getAppointments());
    setCustomers(CRMService.getCustomers());
    setProperties(CRMService.getProperties());
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const [deleteModal, setDeleteModal] = useState<{ id: string; title: string } | null>(null);

  const handleDeleteApp = (id: string, titleStr: string) => {
    setDeleteModal({ id, title: titleStr });
  };

  const confirmDeleteApp = () => {
    if (!deleteModal) return;
    CRMService.deleteAppointment(deleteModal.id);
    setAppointments(CRMService.getAppointments());
    setDeleteModal(null);
    showToast('Đã xóa lịch hẹn!');
  };

  const handleToggleComplete = (app: Appointment) => {
    const updated = CRMService.toggleAppointmentStatus(app.id);
    setAppointments(CRMService.getAppointments());
    if (updated?.status === 'Completed') {
      showToast(`Đã hoàn thành lịch hẹn "${app.title}" & đồng bộ nhật ký làm việc!`);
    } else {
      showToast(`Đã chuyển lại thành Chưa hoàn thành: "${app.title}"`);
    }
  };

  const handleSaveApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApp?.title || !editingApp?.customerName) return;

    const selectedCust = customers.find(c => c.id === editingApp.customerId);
    const selectedProp = properties.find(p => p.id === editingApp.propertyId);

    const saved: Appointment = {
      id: editingApp.id || 'app-' + Date.now(),
      userId: 'user',
      title: editingApp.title,
      customerId: editingApp.customerId || (selectedCust ? selectedCust.id : 'cust-1'),
      customerName: editingApp.customerName,
      propertyId: editingApp.propertyId || undefined,
      propertyTitle: selectedProp ? selectedProp.title : editingApp.propertyTitle || undefined,
      dateTime: editingApp.dateTime || new Date().toISOString().slice(0, 16),
      location: editingApp.location || 'Long Xuyên',
      type: (editingApp.type as any) || 'Dẫn xem nhà',
      status: editingApp.status || 'Scheduled',
      notes: editingApp.notes || undefined,
      createdAt: editingApp.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    CRMService.saveAppointment(saved);
    setAppointments(CRMService.getAppointments());
    setIsFormOpen(false);
    setEditingApp(null);
    showToast('Đã lưu lịch hẹn & cập nhật nhật ký làm việc với khách hàng!');
  };

  const filteredAppointments = appointments.filter((a) => {
    if (filterStatus === 'scheduled') return a.status === 'Scheduled';
    if (filterStatus === 'completed') return a.status === 'Completed';
    return true;
  });

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 font-sans relative">
      {/* Toast notification */}
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Lịch Hẹn & Dẫn Xem BĐS</h2>
          <p className="text-xs text-slate-500">Quản lý các lịch đi thực địa, gặp gỡ đàm phán, gắn khách hàng & tự động cập nhật nhật ký lịch sử làm việc</p>
        </div>

        <button
          onClick={() => {
            setEditingApp({});
            setIsFormOpen(true);
          }}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> + Đặt Lịch Hẹn Mới
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-semibold">
        <span className="text-slate-400 flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5" /> Lọc trạng thái:
        </span>
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-3 py-1.5 rounded-xl transition ${
            filterStatus === 'all'
              ? 'bg-slate-900 text-white font-bold'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Tất cả ({appointments.length})
        </button>
        <button
          onClick={() => setFilterStatus('scheduled')}
          className={`px-3 py-1.5 rounded-xl transition ${
            filterStatus === 'scheduled'
              ? 'bg-amber-600 text-white font-bold'
              : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200/60'
          }`}
        >
          Chưa hoàn thành ({appointments.filter((a) => a.status === 'Scheduled').length})
        </button>
        <button
          onClick={() => setFilterStatus('completed')}
          className={`px-3 py-1.5 rounded-xl transition ${
            filterStatus === 'completed'
              ? 'bg-emerald-600 text-white font-bold'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/60'
          }`}
        >
          Đã hoàn thành ({appointments.filter((a) => a.status === 'Completed').length})
        </button>
      </div>

      {/* Appointment Cards */}
      <div className="space-y-3">
        {filteredAppointments.map((app) => {
          const isCompleted = app.status === 'Completed';

          return (
            <div
              key={app.id}
              className={`bg-white p-5 rounded-2xl border shadow-xs hover:shadow-md transition space-y-3 ${
                isCompleted ? 'border-emerald-200/80 bg-emerald-50/20' : 'border-slate-200/80'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-indigo-50 text-indigo-800 rounded">
                    {app.type}
                  </span>
                  <span className={`font-bold text-sm ${isCompleted ? 'text-slate-600 line-through' : 'text-slate-900'}`}>
                    {app.title}
                  </span>
                  {app.propertyTitle && (
                    <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-800 font-medium px-2 py-0.5 rounded-lg border border-indigo-100 text-[11px] truncate max-w-[220px]">
                      <Building2 className="w-3 h-3 text-indigo-600" /> {app.propertyTitle}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  {/* Mark as Completed Button */}
                  <button
                    onClick={() => handleToggleComplete(app)}
                    className={`px-3 py-1.5 font-bold text-xs rounded-xl border transition flex items-center gap-1.5 shadow-2xs ${
                      isCompleted
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                        : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <CheckCircle className={`w-4 h-4 ${isCompleted ? 'text-emerald-700 fill-emerald-200' : 'text-white'}`} />
                    <span>{isCompleted ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setEditingApp(app);
                      setIsFormOpen(true);
                    }}
                    className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg transition"
                    title="Sửa lịch hẹn"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteApp(app.id, app.title)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition"
                    title="Xóa lịch hẹn"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600 pt-1 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Khách: <strong className="text-emerald-800 font-bold">{app.customerName}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Thời gian: <strong className="text-slate-800">{new Date(app.dateTime).toLocaleString('vi-VN')}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>Địa điểm: <strong className="text-slate-800">{app.location}</strong></span>
                </div>
              </div>

              {app.notes && (
                <div className="text-xs text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
                  Ghi chú: {app.notes}
                </div>
              )}
            </div>
          );
        })}

        {filteredAppointments.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-xs bg-white rounded-2xl border border-dashed border-slate-200">
            Chưa có lịch hẹn nào trong danh mục này
          </div>
        )}
      </div>

      {/* Appointment Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in duration-150 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">
                {editingApp?.id ? 'Sửa Lịch Hẹn' : 'Đặt Lịch Hẹn Mới'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveApp} className="p-5 space-y-4 overflow-y-auto">
              {/* Customer Selector Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-emerald-600" /> Chọn Khách Hàng Có Sẵn
                </label>
                <select
                  value={editingApp?.customerId || ''}
                  onChange={(e) => {
                    const custId = e.target.value;
                    if (custId === 'custom') {
                      setEditingApp({
                        ...editingApp,
                        customerId: '',
                        customerName: '',
                      });
                    } else {
                      const selectedCust = customers.find((c) => c.id === custId);
                      setEditingApp({
                        ...editingApp,
                        customerId: custId,
                        customerName: selectedCust ? selectedCust.name : editingApp?.customerName || '',
                      });
                    }
                  }}
                  className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  <option value="">-- Chọn từ danh sách khách hàng --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      👤 {c.name} ({c.phone}) - {c.status === 'new' ? 'Mới' : c.status === 'viewing' ? 'Đã xem nhà' : c.status === 'consulting' ? 'Đang tư vấn' : c.status === 'negotiating' ? 'Đang đàm phán' : c.status === 'closed' ? 'Đã chốt' : c.status}
                    </option>
                  ))}
                  <option value="custom">✏️ Nhập tên khách hàng mới / Khác...</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1">Lịch hẹn sẽ tự động cập nhật vào nhật ký lịch sử làm việc của khách hàng.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tên khách hàng *</label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={editingApp?.customerName || ''}
                  onChange={(e) => setEditingApp({ ...editingApp, customerName: e.target.value })}
                  className="w-full text-xs px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề lịch hẹn *</label>
                <input
                  type="text"
                  required
                  placeholder="Dẫn xem nhà Mỹ Bình..."
                  value={editingApp?.title || ''}
                  onChange={(e) => setEditingApp({ ...editingApp, title: e.target.value })}
                  className="w-full text-xs px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              {/* Associated Property */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-indigo-600" /> BĐS liên quan (Tùy chọn)
                </label>
                <select
                  value={editingApp?.propertyId || ''}
                  onChange={(e) => {
                    const selectedProp = properties.find((p) => p.id === e.target.value);
                    setEditingApp({
                      ...editingApp,
                      propertyId: e.target.value || undefined,
                      propertyTitle: selectedProp ? selectedProp.title : undefined,
                    });
                  }}
                  className="w-full text-xs px-3.5 py-2 border border-slate-300 rounded-xl bg-white font-medium truncate"
                >
                  <option value="">-- Không chọn BĐS --</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      🏠 {p.code} - {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Loại lịch hẹn</label>
                  <select
                    value={editingApp?.type || 'Dẫn xem nhà'}
                    onChange={(e) => setEditingApp({ ...editingApp, type: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium"
                  >
                    <option value="Dẫn xem nhà">🏠 Dẫn xem nhà</option>
                    <option value="Gặp tư vấn">💬 Gặp tư vấn</option>
                    <option value="Thỏa thuận đàm phán">🤝 Thỏa thuận đàm phán</option>
                    <option value="Ký hợp đồng đặt cọc">📝 Ký hợp đồng đặt cọc</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Thời gian</label>
                  <input
                    type="datetime-local"
                    value={editingApp?.dateTime || new Date().toISOString().slice(0, 16)}
                    onChange={(e) => setEditingApp({ ...editingApp, dateTime: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Địa điểm hẹn</label>
                <input
                  type="text"
                  value={editingApp?.location || ''}
                  onChange={(e) => setEditingApp({ ...editingApp, location: e.target.value })}
                  className="w-full text-xs px-3.5 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ghi chú bổ sung</label>
                <textarea
                  rows={2}
                  placeholder="Ghi chú nhu cầu khách, chuẩn bị tài liệu..."
                  value={editingApp?.notes || ''}
                  onChange={(e) => setEditingApp({ ...editingApp, notes: e.target.value })}
                  className="w-full text-xs px-3.5 py-2 border border-slate-300 rounded-xl"
                />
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
                  Lưu Lịch Hẹn
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteModal}
        title="Xóa Lịch Hẹn"
        message={`Bạn có chắc chắn muốn xóa lịch hẹn "${deleteModal?.title}" không?`}
        onConfirm={confirmDeleteApp}
        onCancel={() => setDeleteModal(null)}
      />
    </div>
  );
};
