import React, { useState, useEffect } from 'react';
import { Bot, Sparkles, Send, Loader2, ArrowRight, Target, CheckCircle2, Bookmark, Copy, Trash2, Edit3, Folder } from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { AIService } from '../../services/aiService';
import { AISalesPlan, SavedAIContent } from '../../types';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';

export const AIAssistantView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'sales_plan' | 'ai_library'>('chat');

  // AI Library State
  const [savedContents, setSavedContents] = useState<SavedAIContent[]>([]);
  const [libraryFilter, setLibraryFilter] = useState<'all' | 'sales_post' | 'marketing' | 'advice'>('all');
  const [editingLibraryItem, setEditingLibraryItem] = useState<SavedAIContent | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Chatbot State
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string; action?: any }[]>([
    {
      role: 'assistant',
      text: 'Xin chào anh An! Tôi là Trợ Lý Bán Hàng AI RealEstateOS. Tôi đã đọc toàn bộ dữ liệu 20 khách hàng, 20 BĐS và 5 giao dịch trong CRM của bạn. Hôm nay tôi có thể giúp gì cho bạn?',
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Sales Plan Generator State
  const [targetIncome, setTargetIncome] = useState(100000000); // 100 triệu
  const [timeframeMonths, setTimeframeMonths] = useState(1);
  const [location, setLocation] = useState('Long Xuyên / An Giang');
  const [propertyType, setPropertyType] = useState('Đất nền & Nhà phố');
  const [hoursPerDay, setHoursPerDay] = useState(8);

  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [salesPlan, setSalesPlan] = useState<AISalesPlan | null>(CRMService.getSalesPlan());

  useEffect(() => {
    setSavedContents(CRMService.getSavedAIContents());
  }, [activeTab]);

  const [deleteModal, setDeleteModal] = useState<{ id: string; title: string } | null>(null);

  const handleDeleteLibraryItem = (id: string, title: string) => {
    setDeleteModal({ id, title });
  };

  const confirmDeleteLibraryItem = () => {
    if (!deleteModal) return;
    CRMService.deleteAIContent(deleteModal.id);
    setSavedContents(CRMService.getSavedAIContents());
    setDeleteModal(null);
  };

  const handleSaveLibraryEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLibraryItem) return;
    CRMService.saveAIContent(editingLibraryItem);
    setSavedContents(CRMService.getSavedAIContents());
    setEditingLibraryItem(null);
  };

  const quickPrompts = [
    '🔥 Phân tích Top 3 khách hàng nóng nhất hôm nay cần chốt cọc',
    '📊 Tổng hợp doanh thu & hoa hồng đã nhận trong tháng',
    '📌 Danh sách các task gọi điện quá hạn cần làm gấp',
    '🎯 Tư vấn cách đàm phán giảm 50tr lô KDC Tây Sông Hậu',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const msg = textToSend || inputMessage;
    if (!msg.trim() || isSending) return;

    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    if (!textToSend) setInputMessage('');
    setIsSending(true);

    try {
      const crmData = {
        customers: CRMService.getCustomers(),
        properties: CRMService.getProperties(),
        opportunities: CRMService.getOpportunities(),
        tasks: CRMService.getTasks(),
        transactions: CRMService.getTransactions(),
      };

      const res = await AIService.assistantChat(msg, crmData);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.reply, action: res.suggestedAction },
      ]);
    } catch (err) {
      console.error('Chat Assistant error', err);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Rất tiếc, đã có lỗi khi kết nối với AI Assistant. Vui lòng thử lại.' },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleGenerateSalesPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingPlan(true);

    try {
      const res = await AIService.generateSalesPlan({
        targetIncome,
        timeframeMonths,
        location,
        propertyType,
        hoursPerDay,
      });

      const plan: AISalesPlan = {
        ...res,
        targetIncome,
        timeframeMonths,
      };

      setSalesPlan(plan);
      CRMService.saveSalesPlan(plan);
    } catch (err) {
      console.error('Sales plan error', err);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
      {/* Top Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Bot className="w-7 h-7 text-teal-600 animate-bounce" /> Trợ Lý Bán Hàng AI RealEstateOS
          </h2>
          <p className="text-xs text-slate-500">Trợ lý điều hành môi giới BĐS nắm toàn bộ dữ liệu CRM của bạn</p>
        </div>

        <div className="flex border border-slate-200 bg-slate-100 p-1 rounded-xl text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3.5 py-2 rounded-lg transition shrink-0 ${
              activeTab === 'chat' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
            }`}
          >
            💬 AI Chat
          </button>
          <button
            onClick={() => setActiveTab('sales_plan')}
            className={`px-3.5 py-2 rounded-lg transition shrink-0 ${
              activeTab === 'sales_plan' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
            }`}
          >
            🎯 KPI Mục Tiêu
          </button>
          <button
            onClick={() => setActiveTab('ai_library')}
            className={`px-3.5 py-2 rounded-lg transition shrink-0 flex items-center gap-1.5 ${
              activeTab === 'ai_library' ? 'bg-white text-emerald-700 shadow-xs font-bold' : 'text-slate-600'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" /> Kho Nội Dung AI ({savedContents.length})
          </button>
        </div>
      </div>

      {activeTab === 'chat' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[70vh] overflow-hidden">
          {/* Quick Prompt Chips */}
          <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2 overflow-x-auto text-xs">
            <span className="font-bold text-slate-500 shrink-0 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" /> Gợi ý hỏi:
            </span>
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="px-3 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-full shrink-0 font-medium transition"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-none font-medium'
                      : 'bg-slate-100 text-slate-800 border border-slate-200/80 rounded-bl-none whitespace-pre-wrap'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {isSending && (
              <div className="flex justify-start">
                <div className="bg-slate-100 text-slate-500 p-3.5 rounded-2xl text-xs flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-teal-600" /> AI đang đọc dữ liệu CRM & suy nghĩ...
                </div>
              </div>
            )}
          </div>

          {/* Input Box */}
          <div className="p-3 border-t border-slate-100 bg-white flex items-center gap-2">
            <input
              type="text"
              placeholder="Hỏi AI bất kỳ điều gì về khách hàng, BĐS, doanh thu..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 text-xs px-4 py-3 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={isSending || !inputMessage.trim()}
              className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {activeTab === 'sales_plan' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
            <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-600" /> Đặt Mục Tiêu Thu Nhập & Lập KPI Ngược (Phân Tích Phễu)
            </h3>

            <form onSubmit={handleGenerateSalesPlan} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mục tiêu thu nhập hoa hồng (VNĐ)</label>
                <input
                  type="number"
                  step="10000000"
                  value={targetIncome}
                  onChange={(e) => setTargetIncome(Number(e.target.value))}
                  className="w-full p-2.5 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Thời gian thực hiện (tháng)</label>
                <input
                  type="number"
                  value={timeframeMonths}
                  onChange={(e) => setTimeframeMonths(Number(e.target.value))}
                  className="w-full p-2.5 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Khu vực trọng tâm</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="md:col-span-3 pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isGeneratingPlan}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2"
                >
                  {isGeneratingPlan ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Lập Kế Hoạch KPI Ngược
                </button>
              </div>
            </form>
          </div>

          {salesPlan && (
            <div className="bg-emerald-950 text-white p-6 rounded-3xl shadow-xl space-y-6">
              <div className="border-b border-emerald-800/80 pb-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-emerald-400">MỤC TIÊU KPI ĐƯỢC TÍNH TOÁN</div>
                  <div className="text-2xl font-black text-white mt-0.5">
                    Thu nhập {(salesPlan.targetIncome / 1000000).toFixed(0)} Triệu / {salesPlan.timeframeMonths} tháng
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center">
                <div className="bg-emerald-900/60 p-3 rounded-2xl border border-emerald-800">
                  <div className="text-[10px] text-emerald-300">Doanh số cần bán</div>
                  <div className="text-lg font-bold text-white mt-1">{(salesPlan.targetRevenue / 1000000000).toFixed(1)} Tỷ</div>
                </div>
                <div className="bg-emerald-900/60 p-3 rounded-2xl border border-emerald-800">
                  <div className="text-[10px] text-emerald-300">Giao dịch chốt</div>
                  <div className="text-lg font-bold text-white mt-1">{salesPlan.dealsNeeded} căn</div>
                </div>
                <div className="bg-emerald-900/60 p-3 rounded-2xl border border-emerald-800">
                  <div className="text-[10px] text-emerald-300">Lượt dẫn xem nhà</div>
                  <div className="text-lg font-bold text-white mt-1">{salesPlan.viewingsNeeded} lượt</div>
                </div>
                <div className="bg-emerald-900/60 p-3 rounded-2xl border border-emerald-800">
                  <div className="text-[10px] text-emerald-300">Khách mới cần tìm</div>
                  <div className="text-lg font-bold text-white mt-1">{salesPlan.leadsNeeded} khách</div>
                </div>
                <div className="bg-emerald-900/60 p-3 rounded-2xl border border-emerald-800">
                  <div className="text-[10px] text-emerald-300">Cuộc gọi/ngày</div>
                  <div className="text-lg font-bold text-white mt-1">{salesPlan.dailyCallsCount} cuộc</div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="font-bold text-emerald-300">📌 Cột mốc từng tuần:</div>
                {salesPlan.weeklyMilestones?.map((m, idx) => (
                  <div key={idx} className="bg-emerald-900/40 p-2.5 rounded-xl border border-emerald-800/60 text-slate-200">
                    {m}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'ai_library' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-emerald-600" /> Kho Mẫu Nội Dung AI Tái Sử Dụng
              </h3>
              <p className="text-xs text-slate-500">
                Tất cả các bài đăng bán nhà, kịch bản marketing & phân tích đã lưu để nhân bản nhanh
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <button
                onClick={() => setLibraryFilter('all')}
                className={`px-3 py-1.5 rounded-lg border transition ${
                  libraryFilter === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                Tất cả ({savedContents.length})
              </button>
              <button
                onClick={() => setLibraryFilter('sales_post')}
                className={`px-3 py-1.5 rounded-lg border transition ${
                  libraryFilter === 'sales_post' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                Bài Đăng Bán
              </button>
              <button
                onClick={() => setLibraryFilter('marketing')}
                className={`px-3 py-1.5 rounded-lg border transition ${
                  libraryFilter === 'marketing' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                Marketing Video
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedContents
              .filter((item) => libraryFilter === 'all' || item.category === libraryFilter)
              .map((item) => (
                <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        item.category === 'sales_post' ? 'bg-emerald-50 text-emerald-800' : 'bg-indigo-50 text-indigo-800'
                      }`}>
                        {item.category === 'sales_post' ? 'Bài Đăng Bán BĐS' : 'Kịch Bản Marketing'}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mt-2">{item.title}</h4>
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 font-mono text-xs whitespace-pre-wrap leading-relaxed mt-2 text-slate-800 max-h-48 overflow-y-auto">
                      {item.content}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(item.content);
                        setCopiedId(item.id);
                        setTimeout(() => setCopiedId(null), 2000);
                      }}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs rounded-lg transition flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedId === item.id ? 'Đã Sao Chép!' : 'Sao Chép'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingLibraryItem(item)}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg transition"
                        title="Chỉnh sửa mẫu"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteLibraryItem(item.id, item.title)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition"
                        title="Xóa mẫu"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

            {savedContents.length === 0 && (
              <div className="md:col-span-2 text-center py-16 bg-white rounded-2xl border border-slate-200/80 text-slate-400 text-xs">
                Chưa có mẫu nội dung AI nào được lưu. Bạn có thể nhấn "Lưu Vào Kho Mẫu AI" ở các mục BĐS hoặc Marketing!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit AI Item Modal */}
      {editingLibraryItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in duration-150">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">Chỉnh Sửa Mẫu Nội Dung AI</h3>
              <button onClick={() => setEditingLibraryItem(null)} className="p-1 text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveLibraryEdit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề mẫu *</label>
                <input
                  type="text"
                  required
                  value={editingLibraryItem.title}
                  onChange={(e) => setEditingLibraryItem({ ...editingLibraryItem, title: e.target.value })}
                  className="w-full text-xs px-3.5 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nội dung văn bản *</label>
                <textarea
                  required
                  rows={8}
                  value={editingLibraryItem.content}
                  onChange={(e) => setEditingLibraryItem({ ...editingLibraryItem, content: e.target.value })}
                  className="w-full text-xs p-3.5 border border-slate-300 rounded-xl font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingLibraryItem(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
                >
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteModal}
        title="Xóa Mẫu Nội Dung AI"
        message={`Bạn có chắc chắn muốn xóa mẫu nội dung "${deleteModal?.title}" khỏi Kho Mẫu AI không?`}
        onConfirm={confirmDeleteLibraryItem}
        onCancel={() => setDeleteModal(null)}
      />
    </div>
  );
};
