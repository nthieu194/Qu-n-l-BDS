import React, { useState, useEffect } from 'react';
import {
  Users, UserPlus, Search, Filter, Phone, Mail, MapPin, Tag, Sparkles,
  ChevronRight, Calendar, Building2, Eye, Edit3, Trash2, ArrowUpRight, Check,
  MessageSquare, Clock, AlertCircle, Loader2, History, PhoneCall, Plus, CheckCircle2, FileText, Send
} from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { AIService } from '../../services/aiService';
import { Customer, Property, CustomerStatus, LeadCategory, Interaction } from '../../types';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';

interface CustomerViewProps {
  selectedCustomerId?: string | null;
  onNavigate: (view: string, itemId?: string) => void;
}

export const CustomerView: React.FC<CustomerViewProps> = ({ selectedCustomerId, onNavigate }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Selected Detail Modal state
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [matchedProperties, setMatchedProperties] = useState<any[]>([]);
  const [isMatching, setIsMatching] = useState(false);

  // Interaction History State
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [newInteractionType, setNewInteractionType] = useState<Interaction['type']>('Gói điện');
  const [newInteractionNotes, setNewInteractionNotes] = useState('');
  const [newInteractionSentiment, setNewInteractionSentiment] = useState<Interaction['sentiment']>('Tích cực');
  const [newInteractionPropertyId, setNewInteractionPropertyId] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Form Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Partial<Customer> | null>(null);

  // Lead Scoring Loading State
  const [isScoring, setIsScoring] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  useEffect(() => {
    const custs = CRMService.getCustomers();
    const props = CRMService.getProperties();
    setCustomers(custs);
    setProperties(props);

    if (selectedCustomerId) {
      const found = custs.find(c => c.id === selectedCustomerId);
      if (found) {
        setActiveCustomer(found);
        setInteractions(CRMService.getInteractions(found.id));
      }
    }
  }, [selectedCustomerId]);

  useEffect(() => {
    if (activeCustomer) {
      setInteractions(CRMService.getInteractions(activeCustomer.id));
    }
  }, [activeCustomer?.id]);

  const handleAddInteraction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer || !newInteractionNotes.trim()) return;

    const prop = properties.find(p => p.id === newInteractionPropertyId);

    const newInter: Interaction = {
      id: 'inter-' + Date.now(),
      userId: 'user',
      customerId: activeCustomer.id,
      customerName: activeCustomer.name,
      propertyId: prop?.id,
      propertyTitle: prop?.title,
      type: newInteractionType,
      notes: newInteractionNotes.trim(),
      sentiment: newInteractionSentiment,
      date: new Date().toISOString(),
    };

    CRMService.saveInteraction(newInter);
    setInteractions(CRMService.getInteractions(activeCustomer.id));
    setNewInteractionNotes('');
    setNewInteractionPropertyId('');
    showToast('Đã lưu nhật ký tương tác với khách hàng!');
  };

  const handleUpdateCustomerStatus = (newStatus: CustomerStatus) => {
    if (!activeCustomer) return;
    const updatedCust: Customer = {
      ...activeCustomer,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };
    CRMService.saveCustomer(updatedCust);
    setActiveCustomer(updatedCust);
    setCustomers(CRMService.getCustomers());
    showToast('Đã cập nhật trạng thái làm việc!');
  };

  const handleDeleteInteraction = (interId: string) => {
    if (!activeCustomer) return;
    CRMService.deleteInteraction(interId);
    setInteractions(CRMService.getInteractions(activeCustomer.id));
    showToast('Đã xóa nhật ký làm việc!');
  };

  const handleMatchProperties = async (cust: Customer) => {
    setIsMatching(true);
    try {
      const result = await AIService.matchProperties(cust, properties);
      setMatchedProperties(result.matches || []);
    } catch (err) {
      console.error('Match properties error', err);
    } finally {
      setIsMatching(false);
    }
  };

  const handleScoreLead = async (cust: Customer) => {
    setIsScoring(true);
    try {
      const scoreResult = await AIService.scoreLead(cust);
      const updatedCust: Customer = {
        ...cust,
        aiScore: scoreResult.score,
        aiCategory: scoreResult.category,
        aiReason: scoreResult.reason,
        nextBestAction: scoreResult.suggestedActions?.[0] || cust.nextBestAction,
      };
      CRMService.saveCustomer(updatedCust);
      setCustomers(CRMService.getCustomers());
      if (activeCustomer?.id === cust.id) {
        setActiveCustomer(updatedCust);
      }
    } catch (err) {
      console.error('Score lead error', err);
    } finally {
      setIsScoring(false);
    }
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer?.name || !editingCustomer?.phone) return;

    const saved: Customer = {
      id: editingCustomer.id || 'cust-' + Date.now(),
      userId: 'user',
      name: editingCustomer.name,
      phone: editingCustomer.phone,
      email: editingCustomer.email || '',
      source: editingCustomer.source || 'Trực tiếp',
      locationPreference: editingCustomer.locationPreference || 'Long Xuyên',
      propertyType: editingCustomer.propertyType || 'Đất nền',
      budgetMin: Number(editingCustomer.budgetMin) || 1000000000,
      budgetMax: Number(editingCustomer.budgetMax) || 2500000000,
      purpose: (editingCustomer.purpose as any) || 'Ở thực',
      timeframe: (editingCustomer.timeframe as any) || 'Ngay lập tức',
      interestLevel: (editingCustomer.interestLevel as any) || 'Cao',
      status: (editingCustomer.status as CustomerStatus) || 'new',
      notes: editingCustomer.notes || '',
      viewedProperties: editingCustomer.viewedProperties || [],
      favoriteProperties: editingCustomer.favoriteProperties || [],
      createdAt: editingCustomer.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    CRMService.saveCustomer(saved);
    setCustomers(CRMService.getCustomers());
    setIsFormOpen(false);
    setEditingCustomer(null);
  };

  const [deleteModal, setDeleteModal] = useState<{ id: string; name: string } | null>(null);

  const handleDeleteCustomer = (id: string, name: string) => {
    setDeleteModal({ id, name });
  };

  const confirmDeleteCustomer = () => {
    if (!deleteModal) return;
    CRMService.deleteCustomer(deleteModal.id);
    setCustomers(CRMService.getCustomers());
    if (activeCustomer?.id === deleteModal.id) {
      setActiveCustomer(null);
    }
    setDeleteModal(null);
  };

  // Filter Logic
  const filteredCustomers = customers.filter(c => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.locationPreference.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || c.aiCategory === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 relative font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Quản Lý Khách Hàng (CRM)</h2>
          <p className="text-xs text-slate-500">Phân loại lead, chấm điểm AI & gợi ý BĐS phù hợp</p>
        </div>

        <button
          onClick={() => {
            setEditingCustomer({});
            setIsFormOpen(true);
          }}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center gap-2 self-start md:self-auto"
        >
          <UserPlus className="w-4 h-4" /> + Thêm Khách Hàng Mới
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Tìm theo tên, SĐT, khu vực..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl bg-white text-slate-700 focus:outline-none"
          >
            <option value="all">Tất cả trạng thái ({customers.length})</option>
            <option value="new">Lead mới</option>
            <option value="potential">Tiềm năng</option>
            <option value="consulting">Đang tư vấn</option>
            <option value="viewing">Đang xem nhà</option>
            <option value="negotiating">Đàm phán</option>
            <option value="closed">Đã mua</option>
          </select>

          {/* AI Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl bg-white text-slate-700 focus:outline-none"
          >
            <option value="all">Tất cả phân loại AI</option>
            <option value="Hot">🔥 Khách Nóng (Hot)</option>
            <option value="Warm">🟡 Khách Ấm (Warm)</option>
            <option value="Cold">🔴 Khách Lạnh (Cold)</option>
          </select>
        </div>
      </div>

      {/* Customers List Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.map((cust) => {
          const isHot = cust.aiCategory === 'Hot';
          const isWarm = cust.aiCategory === 'Warm';

          return (
            <div
              key={cust.id}
              onClick={() => {
                setActiveCustomer(cust);
                setMatchedProperties([]);
              }}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-emerald-300 transition cursor-pointer flex flex-col justify-between space-y-3 group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-bold text-slate-900 text-base group-hover:text-emerald-600 transition flex items-center gap-1.5">
                      {cust.name}
                    </div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">{cust.phone}</div>
                  </div>

                  {/* AI Badge */}
                  {cust.aiCategory ? (
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                        isHot
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : isWarm
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" /> {cust.aiCategory === 'Hot' ? 'Khách Nóng' : cust.aiCategory === 'Warm' ? 'Khách Ấm' : 'Khách Lạnh'} ({cust.aiScore || 80})
                    </span>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleScoreLead(cust);
                      }}
                      className="text-[10px] font-semibold px-2 py-1 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200 hover:bg-emerald-100"
                    >
                      Chấm điểm AI
                    </button>
                  )}
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      Loại: <strong className="text-slate-800">{cust.propertyType}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      Khu vực: <strong className="text-slate-800">{cust.locationPreference}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      Ngân sách: <strong className="text-emerald-700 font-bold">{(cust.budgetMax / 1000000000).toFixed(1)} Tỷ</strong>
                    </span>
                  </div>
                </div>

                {cust.nextBestAction && (
                  <div className="mt-3 text-[11px] text-emerald-800 bg-emerald-50/60 p-2 rounded-xl border border-emerald-100 font-medium line-clamp-2">
                    💡 <span className="font-bold">Hành động AI:</span> {cust.nextBestAction}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="capitalize px-2 py-0.5 rounded bg-slate-100 font-medium">
                  {cust.status === 'new' ? 'Khách hàng mới' : cust.status === 'viewing' ? 'Đã xem nhà' : cust.status === 'consulting' ? 'Đang tư vấn' : cust.status === 'potential' ? 'Tiềm năng' : cust.status === 'negotiating' ? 'Đàm phán' : cust.status === 'closed' ? 'Đã giao dịch' : cust.status}
                </span>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingCustomer(cust);
                      setIsFormOpen(true);
                    }}
                    className="p-1 text-slate-400 hover:text-emerald-600 rounded transition"
                    title="Sửa khách hàng"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCustomer(cust.id, cust.name);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                    title="Xóa khách hàng"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-emerald-600 font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition ml-1">
                    Chi tiết <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customer Detail & Property Matcher Modal */}
      {activeCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-in fade-in duration-150">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-slate-900">{activeCustomer.name}</h3>
                  {activeCustomer.aiCategory && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      🔥 Điểm AI: {activeCustomer.aiScore}/100 ({activeCustomer.aiCategory === 'Hot' ? 'Nóng' : activeCustomer.aiCategory === 'Warm' ? 'Ấm' : 'Lạnh'})
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 font-mono mt-1">SĐT: {activeCustomer.phone} • Nguồn: {activeCustomer.source}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setEditingCustomer(activeCustomer);
                    setIsFormOpen(true);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Sửa
                </button>
                <button
                  onClick={() => handleDeleteCustomer(activeCustomer.id, activeCustomer.name)}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-xl flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Xóa
                </button>
                <button
                  onClick={() => setActiveCustomer(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Status Update Bar */}
              <div className="p-4 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                <div>
                  <span className="text-[11px] font-semibold text-slate-300 block">Trạng thái làm việc hiện tại:</span>
                  <span className="text-sm font-bold text-emerald-400">
                    {activeCustomer.status === 'new' ? 'Khách hàng mới' : activeCustomer.status === 'viewing' ? 'Đã dẫn xem nhà' : activeCustomer.status === 'consulting' ? 'Đang tư vấn' : activeCustomer.status === 'potential' ? 'Tiềm năng' : activeCustomer.status === 'negotiating' ? 'Đang đàm phán cọc' : activeCustomer.status === 'closed' ? 'Đã chốt giao dịch' : activeCustomer.status}
                  </span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs text-slate-300 hidden sm:inline">Chuyển trạng thái:</span>
                  <select
                    value={activeCustomer.status}
                    onChange={(e) => handleUpdateCustomerStatus(e.target.value as CustomerStatus)}
                    className="text-xs font-bold px-3 py-2 bg-slate-800 text-emerald-300 border border-slate-700 rounded-xl focus:outline-none cursor-pointer w-full sm:w-auto"
                  >
                    <option value="new">Lead mới</option>
                    <option value="potential">Tiềm năng</option>
                    <option value="consulting">Đang tư vấn</option>
                    <option value="viewing">Đã dẫn xem nhà</option>
                    <option value="negotiating">Đang đàm phán cọc</option>
                    <option value="closed">Đã chốt giao dịch</option>
                    <option value="unqualified">Không tiềm năng</option>
                  </select>
                </div>
              </div>

              {/* Needs & Budget Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Loại BĐS:</span>
                  <span className="font-bold text-slate-800 text-sm">{activeCustomer.propertyType}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Ngân sách:</span>
                  <span className="font-bold text-emerald-600 text-sm">{(activeCustomer.budgetMax / 1000000000).toFixed(1)} Tỷ</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Khu vực tìm:</span>
                  <span className="font-bold text-slate-800">{activeCustomer.locationPreference}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Mục đích mua:</span>
                  <span className="font-bold text-slate-800">{activeCustomer.purpose}</span>
                </div>
              </div>

              {/* Work Log Form */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-3">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <History className="w-4 h-4 text-emerald-600" /> + Ghi Nhận Nhật Ký & Quá Trình Làm Việc
                </h4>

                <form onSubmit={handleAddInteraction} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Hình thức tương tác</label>
                      <select
                        value={newInteractionType}
                        onChange={(e) => setNewInteractionType(e.target.value as any)}
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium"
                      >
                        <option value="Gói điện">Gói điện</option>
                        <option value="Nhắn tin Zalo/FB">Nhắn tin Zalo/FB</option>
                        <option value="Dẫn xem thực địa">Dẫn xem thực địa</option>
                        <option value="Gửi tài liệu BĐS">Gửi tài liệu BĐS</option>
                        <option value="Đàm phán giá">Đàm phán giá</option>
                        <option value="Ghi chú">Ghi chú công việc</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Thái độ / Cảm nhận</label>
                      <select
                        value={newInteractionSentiment}
                        onChange={(e) => setNewInteractionSentiment(e.target.value as any)}
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium"
                      >
                        <option value="Tích cực">🟢 Tích cực (Rất ưng)</option>
                        <option value="Trung tính">🟡 Trung tính (Phân vân)</option>
                        <option value="E ngại">🔴 E ngại (Giá cao/Pháp lý)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">BĐS liên quan (nếu có)</label>
                      <select
                        value={newInteractionPropertyId}
                        onChange={(e) => setNewInteractionPropertyId(e.target.value)}
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium truncate"
                      >
                        <option value="">-- Chọn BĐS --</option>
                        {properties.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.code} - {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <textarea
                      rows={2}
                      required
                      placeholder="Mô tả chi tiết nội dung đã tư vấn, phản hồi của khách, thỏa thuận đạt được..."
                      value={newInteractionNotes}
                      onChange={(e) => setNewInteractionNotes(e.target.value)}
                      className="w-full text-xs p-3 border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" /> Lưu Nhật Ký Làm Việc
                    </button>
                  </div>
                </form>
              </div>

              {/* Historical Timeline */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-sm flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-600" /> Lịch Sử Đã Làm Việc Với Khách ({interactions.length})
                  </span>
                </h4>

                {interactions.length > 0 ? (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {interactions.map((inter) => (
                      <div key={inter.id} className="p-3.5 bg-white border border-slate-200/80 rounded-2xl text-xs space-y-1.5 relative group shadow-2xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded text-[10px]">
                              {inter.type}
                            </span>
                            {inter.sentiment && (
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                inter.sentiment === 'Tích cực' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                inter.sentiment === 'Trung tính' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}>
                                {inter.sentiment}
                              </span>
                            )}
                            {inter.propertyTitle && (
                              <span className="text-[11px] font-bold text-slate-700 truncate max-w-[200px]">
                                • {inter.propertyTitle}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-400">
                              {new Date(inter.date).toLocaleString('vi-VN')}
                            </span>
                            <button
                              onClick={() => handleDeleteInteraction(inter.id)}
                              className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition"
                              title="Xóa nhật ký"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-slate-800 text-xs whitespace-pre-line font-medium leading-relaxed">
                          {inter.notes}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs">
                    Chưa có nhật ký làm việc nào. Hãy ghi nhận lượt tương tác đầu tiên ở form trên!
                  </div>
                )}
              </div>

              {/* AI Lead Scoring Reason */}
              {activeCustomer.aiReason && (
                <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-1">
                  <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" /> Đánh giá lý do từ AI:
                  </div>
                  <p className="text-xs text-slate-700 font-medium">{activeCustomer.aiReason}</p>
                </div>
              )}

              {/* AI Property Matching Results */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" /> Ghép Nguồn BĐS Phù Hợp Từ AI
                  </h4>
                  {matchedProperties.length > 0 && (
                    <button
                      onClick={() => handleMatchProperties(activeCustomer)}
                      disabled={isMatching}
                      className="text-xs font-semibold text-emerald-600 hover:underline flex items-center gap-1"
                    >
                      {isMatching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Chạy lại ghép AI'}
                    </button>
                  )}
                </div>

                {isMatching ? (
                  <div className="text-center py-6 text-slate-400 text-xs flex items-center justify-center gap-2 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                    <span>AI đang phân tích và đối chiếu nguồn hàng...</span>
                  </div>
                ) : matchedProperties.length > 0 ? (
                  <div className="space-y-2">
                    {matchedProperties.slice(0, 3).map((match, idx) => {
                      const prop = properties.find(p => p.id === match.propertyId);
                      if (!prop) return null;

                      return (
                        <div key={idx} className="p-4 border border-slate-200/80 hover:border-emerald-300 rounded-2xl bg-white space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="text-xs font-mono font-bold px-1.5 py-0.5 bg-indigo-50 text-indigo-700 rounded mr-2">{prop.code}</span>
                              <span className="font-bold text-slate-800 text-sm">{prop.title}</span>
                            </div>
                            <span className="text-xs font-bold px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                              🎯 Khớp {match.matchPercentage}%
                            </span>
                          </div>

                          <div className="text-xs text-slate-600">{match.reason}</div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                            <span className="font-bold text-emerald-600">
                              {(prop.price / 1000000000).toFixed(2)} Tỷ
                            </span>
                            <button
                              onClick={(e) => {
                                const btn = e.currentTarget;
                                btn.textContent = 'Đã gửi!';
                                setTimeout(() => { btn.textContent = 'Gửi cho khách'; }, 2000);
                              }}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg"
                            >
                              Gửi cho khách
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-slate-50 p-5 rounded-2xl border border-dashed border-slate-200 text-center space-y-2">
                    <p className="text-xs text-slate-500">
                      Nhấn nút bên dưới để AI tự động phân tích nhu cầu, ngân sách & đối chiếu kho hàng để tìm các BĐS phù hợp nhất cho khách này.
                    </p>
                    <button
                      onClick={() => handleMatchProperties(activeCustomer)}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition inline-flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" /> 🚀 Khởi Chạy AI Ghép Nguồn BĐS Phù Hợp
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Customer Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in duration-150">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">
                {editingCustomer?.id ? 'Sửa Thông Tin Khách Hàng' : 'Thêm Khách Hàng CRM Mới'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveForm} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Họ tên khách *</label>
                  <input
                    type="text"
                    required
                    value={editingCustomer?.name || ''}
                    onChange={(e) => setEditingCustomer({ ...editingCustomer, name: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Số điện thoại *</label>
                  <input
                    type="tel"
                    required
                    value={editingCustomer?.phone || ''}
                    onChange={(e) => setEditingCustomer({ ...editingCustomer, phone: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Loại BĐS quan tâm</label>
                  <select
                    value={editingCustomer?.propertyType || 'Đất nền'}
                    onChange={(e) => setEditingCustomer({ ...editingCustomer, propertyType: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white"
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
                    value={editingCustomer?.budgetMax || 2000000000}
                    onChange={(e) => setEditingCustomer({ ...editingCustomer, budgetMax: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Khu vực quan tâm</label>
                <input
                  type="text"
                  value={editingCustomer?.locationPreference || ''}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, locationPreference: e.target.value })}
                  placeholder="Long Xuyên, Mỹ Phước, An Giang..."
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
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
                  Lưu Khách Hàng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteModal}
        title="Xóa Khách Hàng"
        message={`Bạn có chắc chắn muốn xóa khách hàng "${deleteModal?.name}" khỏi hệ thống CRM không? Dữ liệu đã xóa sẽ không thể khôi phục.`}
        onConfirm={confirmDeleteCustomer}
        onCancel={() => setDeleteModal(null)}
      />
    </div>
  );
};
