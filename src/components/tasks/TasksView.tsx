import React, { useState, useEffect } from 'react';
import { CheckSquare, Plus, Calendar, Clock, AlertTriangle, Check, Trash2, Edit3, Filter, User, Building2, CheckCircle2 } from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { Task, TaskPriority, TaskType, Customer, Property } from '../../types';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';

export const TasksView: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [filterTab, setFilterTab] = useState<'today' | 'upcoming' | 'overdue' | 'completed'>('today');

  // Form Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Partial<Task> | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  useEffect(() => {
    setTasks(CRMService.getTasks());
    setCustomers(CRMService.getCustomers());
    setProperties(CRMService.getProperties());
  }, []);

  const handleToggle = (id: string) => {
    const task = tasks.find(t => t.id === id);
    CRMService.toggleTaskStatus(id);
    setTasks(CRMService.getTasks());
    if (task) {
      if (task.status !== 'completed') {
        showToast(`Đã hoàn thành công việc "${task.title}" & đồng bộ lịch sử làm việc!`);
      } else {
        showToast(`Đã chuyển lại công việc "${task.title}" thành chưa xong`);
      }
    }
  };

  const [deleteModal, setDeleteModal] = useState<{ id: string; title: string } | null>(null);

  const handleDelete = (id: string, titleStr: string) => {
    setDeleteModal({ id, title: titleStr });
  };

  const confirmDeleteTask = () => {
    if (!deleteModal) return;
    CRMService.deleteTask(deleteModal.id);
    setTasks(CRMService.getTasks());
    setDeleteModal(null);
    showToast('Đã xóa công việc!');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask?.title?.trim()) return;

    const selectedCust = customers.find(c => c.id === editingTask.customerId);
    const selectedProp = properties.find(p => p.id === editingTask.propertyId);

    const taskToSave: Task = {
      id: editingTask.id || 'task-' + Date.now(),
      userId: 'user',
      title: editingTask.title,
      type: (editingTask.type as TaskType) || 'call',
      customerId: editingTask.customerId || undefined,
      customerName: selectedCust ? selectedCust.name : editingTask.customerName || undefined,
      propertyId: editingTask.propertyId || undefined,
      propertyTitle: selectedProp ? selectedProp.title : editingTask.propertyTitle || undefined,
      dueDate: editingTask.dueDate || new Date().toISOString().split('T')[0],
      priority: (editingTask.priority as TaskPriority) || 'medium',
      status: editingTask.status || 'pending',
      description: editingTask.description || undefined,
      createdAt: editingTask.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    CRMService.saveTask(taskToSave);
    setTasks(CRMService.getTasks());
    setIsFormOpen(false);
    setEditingTask(null);

    if (taskToSave.customerId) {
      showToast('Đã lưu công việc & cập nhật lịch sử làm việc của khách hàng!');
    } else {
      showToast('Đã lưu công việc thành công!');
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredTasks = tasks.filter((t) => {
    if (filterTab === 'completed') return t.status === 'completed';
    if (t.status === 'completed') return false;

    if (filterTab === 'today') return t.dueDate === todayStr;
    if (filterTab === 'upcoming') return t.dueDate > todayStr;
    if (filterTab === 'overdue') return t.dueDate < todayStr;
    return true;
  });

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 font-sans relative">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Quản Lý Công Việc</h2>
          <p className="text-xs text-slate-500">Lịch gọi điện, dẫn xem nhà, gửi BĐS, gắn khách hàng & tự động cập nhật nhật ký làm việc</p>
        </div>

        <button
          onClick={() => {
            setEditingTask({});
            setIsFormOpen(true);
          }}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> + Tạo Công Việc Mới
        </button>
      </div>

      {/* Tabs Filter */}
      <div className="flex border-b border-slate-200 text-xs font-semibold gap-2">
        <button
          onClick={() => setFilterTab('today')}
          className={`py-3 px-4 border-b-2 transition ${
            filterTab === 'today' ? 'border-emerald-600 text-emerald-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Hôm Nay ({tasks.filter(t => t.status === 'pending' && t.dueDate === todayStr).length})
        </button>
        <button
          onClick={() => setFilterTab('overdue')}
          className={`py-3 px-4 border-b-2 transition ${
            filterTab === 'overdue' ? 'border-rose-600 text-rose-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Quá Hạn 🔥 ({tasks.filter(t => t.status === 'pending' && t.dueDate < todayStr).length})
        </button>
        <button
          onClick={() => setFilterTab('upcoming')}
          className={`py-3 px-4 border-b-2 transition ${
            filterTab === 'upcoming' ? 'border-emerald-600 text-emerald-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Sắp Tới ({tasks.filter(t => t.status === 'pending' && t.dueDate > todayStr).length})
        </button>
        <button
          onClick={() => setFilterTab('completed')}
          className={`py-3 px-4 border-b-2 transition ${
            filterTab === 'completed' ? 'border-emerald-600 text-emerald-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Đã Hoàn Thành ({tasks.filter(t => t.status === 'completed').length})
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.map((t) => (
          <div
            key={t.id}
            className={`p-4 rounded-2xl border transition flex items-center justify-between gap-4 ${
              t.status === 'completed'
                ? 'bg-slate-50 border-slate-200 opacity-60'
                : t.dueDate < todayStr
                ? 'bg-rose-50/50 border-rose-200'
                : 'bg-white border-slate-200 shadow-xs hover:shadow-md'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <input
                type="checkbox"
                checked={t.status === 'completed'}
                onChange={() => handleToggle(t.id)}
                className="w-5 h-5 text-emerald-600 rounded accent-emerald-600 cursor-pointer mt-0.5"
              />
              <div className="space-y-1">
                <div className={`font-semibold text-sm ${t.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                  {t.title}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-medium">
                    <Calendar className="w-3 h-3 text-slate-400" /> {t.dueDate}
                  </span>

                  {t.customerName && (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-lg border border-emerald-200/60 text-[11px]">
                      <User className="w-3 h-3 text-emerald-600" /> Khách: {t.customerName}
                    </span>
                  )}

                  {t.propertyTitle && (
                    <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-800 font-medium px-2 py-0.5 rounded-lg border border-indigo-100 text-[11px] truncate max-w-[200px]">
                      <Building2 className="w-3 h-3 text-indigo-600" /> {t.propertyTitle}
                    </span>
                  )}

                  <span
                    className={`font-bold text-[10px] uppercase px-1.5 py-0.2 rounded ${
                      t.priority === 'high' ? 'bg-rose-100 text-rose-700' : t.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {t.priority === 'high' ? 'Cao' : t.priority === 'medium' ? 'Trung bình' : 'Thấp'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setEditingTask(t);
                  setIsFormOpen(true);
                }}
                className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg transition"
                title="Sửa công việc"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(t.id, t.title)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition"
                title="Xóa công việc"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {filteredTasks.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-xs bg-white rounded-2xl border border-dashed border-slate-200">
            Không có công việc nào trong danh mục này
          </div>
        )}
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in duration-150 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">
                {editingTask?.id ? 'Sửa Công Việc' : 'Tạo Công Việc Mới'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 overflow-y-auto">
              {/* Select Customer Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-emerald-600" /> Chọn Khách Hàng Có Sẵn (Tùy chọn)
                </label>
                <select
                  value={editingTask?.customerId || ''}
                  onChange={(e) => {
                    const selectedCust = customers.find((c) => c.id === e.target.value);
                    setEditingTask({
                      ...editingTask,
                      customerId: e.target.value || undefined,
                      customerName: selectedCust ? selectedCust.name : undefined,
                    });
                  }}
                  className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  <option value="">-- Không gắn (Công việc nội bộ/chung) --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      👤 {c.name} ({c.phone}) - {c.status === 'new' ? 'Mới' : c.status === 'viewing' ? 'Đã xem nhà' : c.status === 'consulting' ? 'Đang tư vấn' : c.status === 'negotiating' ? 'Đang đàm phán' : c.status === 'closed' ? 'Đã chốt' : c.status}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400 mt-1">Gắn khách hàng để tự động cập nhật nhật ký lịch sử làm việc ở hồ sơ khách hàng.</p>
              </div>

              {/* Task Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nội dung công việc *</label>
                <input
                  type="text"
                  required
                  placeholder="Gọi lại chốt lịch xem nhà..."
                  value={editingTask?.title || ''}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  className="w-full text-xs px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              {/* Task Type & Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Loại công việc</label>
                  <select
                    value={editingTask?.type || 'call'}
                    onChange={(e) => setEditingTask({ ...editingTask, type: e.target.value as TaskType })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium"
                  >
                    <option value="call">📞 Gọi điện tư vấn</option>
                    <option value="message">💬 Nhắn tin Zalo / FB</option>
                    <option value="send_property">🏠 Gửi thông tin BĐS</option>
                    <option value="viewing">🚗 Dẫn xem thực địa</option>
                    <option value="meeting">🤝 Gặp đàm phán giá</option>
                    <option value="contract">📝 Chuẩn bị hợp đồng cọc</option>
                    <option value="followup">🔔 Chăm sóc định kỳ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mức ưu tiên</label>
                  <select
                    value={editingTask?.priority || 'medium'}
                    onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium"
                  >
                    <option value="high">🔴 Cao (Gấp)</option>
                    <option value="medium">🟡 Trung bình</option>
                    <option value="low">🟢 Thấp</option>
                  </select>
                </div>
              </div>

              {/* Associated Property */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-indigo-600" /> BĐS liên quan (Tùy chọn)
                </label>
                <select
                  value={editingTask?.propertyId || ''}
                  onChange={(e) => {
                    const selectedProp = properties.find((p) => p.id === e.target.value);
                    setEditingTask({
                      ...editingTask,
                      propertyId: e.target.value || undefined,
                      propertyTitle: selectedProp ? selectedProp.title : undefined,
                    });
                  }}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium truncate"
                >
                  <option value="">-- Không gắn BĐS --</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      🏠 {p.code} - {p.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hạn chót công việc</label>
                <input
                  type="date"
                  value={editingTask?.dueDate || todayStr}
                  onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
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
                  Lưu Công Việc
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteModal}
        title="Xóa Công Việc"
        message={`Bạn có chắc chắn muốn xóa công việc "${deleteModal?.title}" không?`}
        onConfirm={confirmDeleteTask}
        onCancel={() => setDeleteModal(null)}
      />
    </div>
  );
};
