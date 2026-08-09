import React, { useState } from 'react';
import { X, UserPlus, Building2, Calendar, CheckSquare, DollarSign, Sparkles } from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { Customer, Property, Task, Appointment, Transaction } from '../../types';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  defaultTab?: 'customer' | 'property' | 'task' | 'appointment' | 'transaction';
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({ isOpen, onClose, onSuccess, defaultTab = 'customer' }) => {
  const [activeTab, setActiveTab] = useState<'customer' | 'property' | 'task' | 'appointment' | 'transaction'>(defaultTab);

  // Quick Customer Form State
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custPropertyType, setCustPropertyType] = useState('Đất nền');
  const [custBudget, setCustBudget] = useState('2000000000');
  const [custLocation, setCustLocation] = useState('Long Xuyên');

  // Quick Property Form State
  const [propTitle, setPropTitle] = useState('');
  const [propType, setPropType] = useState<'Đất nền' | 'Nhà phố' | 'Căn hộ' | 'Biệt thự' | 'Đất nông nghiệp' | 'Kho xưởng'>('Đất nền');
  const [propPrice, setPropPrice] = useState('2500000000');
  const [propAddress, setPropAddress] = useState('Đường KDC, P. Mỹ Phước');
  const [propOwnerName, setPropOwnerName] = useState('');
  const [propOwnerPhone, setPropOwnerPhone] = useState('');

  // Quick Task Form State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [taskPriority, setTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');

  if (!isOpen) return null;

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custPhone) return;

    const newCust: Customer = {
      id: 'cust-' + Date.now(),
      userId: 'user',
      name: custName,
      phone: custPhone,
      source: 'Nhập nhanh',
      locationPreference: custLocation,
      propertyType: custPropertyType,
      budgetMin: Number(custBudget) * 0.8,
      budgetMax: Number(custBudget),
      purpose: 'Đầu tư',
      timeframe: 'Ngay lập tức',
      interestLevel: 'Cao',
      status: 'new',
      notes: 'Thêm nhanh từ Quick Action',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    CRMService.saveCustomer(newCust);
    onSuccess(`Đã thêm khách hàng ${custName} thành công!`);
    onClose();
  };

  const handleCreateProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propTitle || !propPrice) return;

    const newProp: Property = {
      id: 'prop-' + Date.now(),
      userId: 'user',
      code: 'BĐS-' + Math.floor(100 + Math.random() * 900),
      title: propTitle,
      propertyType: propType,
      address: propAddress,
      location: 'Long Xuyên, An Giang',
      area: 100,
      price: Number(propPrice),
      legal: 'Sổ hồng riêng',
      status: 'available',
      ownerName: propOwnerName || 'Chủ BĐS',
      ownerPhone: propOwnerPhone || '0900000000',
      commissionPct: 2.5,
      images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80'],
      description: 'Nguồn hàng mới nhập nhanh',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    CRMService.saveProperty(newProp);
    onSuccess(`Đã thêm BĐS ${newProp.code} thành công!`);
    onClose();
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle) return;

    const newTask: Task = {
      id: 'task-' + Date.now(),
      userId: 'user',
      title: taskTitle,
      type: 'call',
      dueDate: taskDueDate,
      priority: taskPriority,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    CRMService.saveTask(newTask);
    onSuccess(`Đã tạo công việc "${taskTitle}" thành công!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-150">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2 font-bold text-slate-800 text-base">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            Tạo Nhanh (&lt; 30 giây)
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-100/60 p-1 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('customer')}
            className={`flex-1 py-2 flex items-center justify-center gap-1.5 rounded-lg transition ${
              activeTab === 'customer' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Khách hàng
          </button>
          <button
            onClick={() => setActiveTab('property')}
            className={`flex-1 py-2 flex items-center justify-center gap-1.5 rounded-lg transition ${
              activeTab === 'property' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Bất động sản
          </button>
          <button
            onClick={() => setActiveTab('task')}
            className={`flex-1 py-2 flex items-center justify-center gap-1.5 rounded-lg transition ${
              activeTab === 'task' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" /> Công việc
          </button>
        </div>

        <div className="p-5">
          {activeTab === 'customer' && (
            <form onSubmit={handleCreateCustomer} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tên khách hàng *</label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Số điện thoại *</label>
                <input
                  type="tel"
                  required
                  placeholder="0912345678"
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Loại BĐS quan tâm</label>
                  <select
                    value={custPropertyType}
                    onChange={(e) => setCustPropertyType(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  >
                    <option value="Đất nền">Đất nền</option>
                    <option value="Nhà phố">Nhà phố</option>
                    <option value="Căn hộ">Căn hộ</option>
                    <option value="Biệt thự">Biệt thự</option>
                    <option value="Đất nông nghiệp">Đất nông nghiệp</option>
                    <option value="Kho xưởng">Kho xưởng</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ngân sách tối đa (VNĐ)</label>
                  <input
                    type="number"
                    step="100000000"
                    value={custBudget}
                    onChange={(e) => setCustBudget(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Khu vực quan tâm</label>
                <input
                  type="text"
                  placeholder="Mỹ Xuyên, Long Xuyên, Long Xuyên..."
                  value={custLocation}
                  onChange={(e) => setCustLocation(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition shadow-sm"
                >
                  Lưu Khách Hàng
                </button>
              </div>
            </form>
          )}

          {activeTab === 'property' && (
            <form onSubmit={handleCreateProperty} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tên BĐS / Tiêu đề *</label>
                <input
                  type="text"
                  required
                  placeholder="Lô Thổ Cư KDC Mỹ Phước..."
                  value={propTitle}
                  onChange={(e) => setPropTitle(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Loại BĐS</label>
                  <select
                    value={propType}
                    onChange={(e) => setPropType(e.target.value as any)}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  >
                    <option value="Đất nền">Đất nền</option>
                    <option value="Nhà phố">Nhà phố</option>
                    <option value="Căn hộ">Căn hộ</option>
                    <option value="Biệt thự">Biệt thự</option>
                    <option value="Đất nông nghiệp">Đất nông nghiệp</option>
                    <option value="Kho xưởng">Kho xưởng</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Giá bán (VNĐ) *</label>
                  <input
                    type="number"
                    required
                    step="50000000"
                    value={propPrice}
                    onChange={(e) => setPropPrice(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Địa chỉ</label>
                <input
                  type="text"
                  value={propAddress}
                  onChange={(e) => setPropAddress(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tên chủ nhà</label>
                  <input
                    type="text"
                    placeholder="Chú Bảy"
                    value={propOwnerName}
                    onChange={(e) => setPropOwnerName(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">SĐT chủ nhà</label>
                  <input
                    type="tel"
                    placeholder="0901234567"
                    value={propOwnerPhone}
                    onChange={(e) => setPropOwnerPhone(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition shadow-sm"
                >
                  Lưu BĐS Nguồn Hàng
                </button>
              </div>
            </form>
          )}

          {activeTab === 'task' && (
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nội dung công việc *</label>
                <input
                  type="text"
                  required
                  placeholder="Gọi điện chốt lịch xem nhà..."
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hạn hoàn thành</label>
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ưu tiên</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as any)}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  >
                    <option value="high">🔴 Cao (Gấp)</option>
                    <option value="medium">🟡 Trung bình</option>
                    <option value="low">🟢 Thấp</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition shadow-sm"
                >
                  Tạo Công Việc
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
