import React, { useState } from 'react';
import { X, Mic, Sparkles, Check, Loader2 } from 'lucide-react';
import { AIService } from '../../services/aiService';
import { CRMService } from '../../services/crmService';
import { Customer, Property, Task } from '../../types';

interface NaturalCRMModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const NaturalCRMModal: React.FC<NaturalCRMModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [inputNote, setInputNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedData, setParsedData] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleProcess = async () => {
    if (!inputNote.trim()) return;
    setIsProcessing(true);
    setParsedData(null);
    setErrorMsg(null);

    try {
      const customers = CRMService.getCustomers();
      const properties = CRMService.getProperties();
      const result = await AIService.processNaturalCRM(inputNote, customers, properties);
      setParsedData(result);
    } catch (err) {
      console.error('Natural CRM Error', err);
      setErrorMsg('Không thể phân tích bằng AI. Vui lòng kiểm tra lại câu lệnh.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmSave = () => {
    if (!parsedData) return;

    // Create or Update Task
    if (parsedData.suggestedTaskTitle) {
      const newTask: Task = {
        id: 'task-' + Date.now(),
        userId: 'user',
        title: parsedData.suggestedTaskTitle,
        type: 'call',
        customerName: parsedData.customerName,
        dueDate: parsedData.dueDate || new Date().toISOString().split('T')[0],
        priority: 'high',
        status: 'pending',
        description: parsedData.notesSummary,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      CRMService.saveTask(newTask);
    }

    // Save Customer if new
    if (parsedData.customerName && !parsedData.matchedCustomerId) {
      const newCust: Customer = {
        id: 'cust-' + Date.now(),
        userId: 'user',
        name: parsedData.customerName,
        phone: parsedData.phone || '090' + Math.floor(1000000 + Math.random() * 9000000),
        source: 'Nhập bằng AI giọng nói/ghi chú',
        locationPreference: parsedData.location || 'Long Xuyên',
        propertyType: 'Đất nền',
        budgetMin: parsedData.budget ? parsedData.budget * 0.8 : 2000000000,
        budgetMax: parsedData.budget || 2500000000,
        purpose: 'Ở thực',
        timeframe: 'Trong 1 tháng',
        interestLevel: 'Cao',
        status: 'consulting',
        notes: parsedData.notesSummary,
        nextBestAction: parsedData.nextAction,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      CRMService.saveCustomer(newCust);
    }

    onSuccess('AI đã phân tích và tự động tạo thông tin CRM & công việc nhắc nhở!');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-150">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-600 to-teal-700 text-white">
          <div className="flex items-center gap-2 font-bold text-base">
            <Sparkles className="w-5 h-5 text-emerald-200" />
            Nhập Ghi Chú Tự Nhiên / Giọng Nói (Natural CRM)
          </div>
          <button onClick={onClose} className="p-1 text-emerald-100 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
              {errorMsg}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Gõ hoặc nói tự nhiên bất kỳ ghi chú tương tác nào:
            </label>
            <textarea
              rows={3}
              placeholder='Ví dụ: "Khách anh Nam vừa xem căn nhà đường Tôn Đức Thắng Mỹ Bình, thích nội thất nhưng thấy giá 4.2 tỷ hơi cao, nhờ hỏi bớt 100 triệu, tuần sau gọi lại hẹn thương lượng."'
              value={inputNote}
              onChange={(e) => setInputNote(e.target.value)}
              className="w-full text-sm p-3.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setInputNote('Khách chị Hoa SĐT 0918889900 cần tìm đất nền mặt tiền đường Mỹ Phước Long Xuyên tầm 2.5 tỷ đầu tư, sáng mai gọi tư vấn.');
              }}
              className="text-xs text-emerald-600 hover:underline font-medium flex items-center gap-1"
            >
              <Mic className="w-3.5 h-3.5" /> Thử câu ví dụ mẫu
            </button>

            <button
              onClick={handleProcess}
              disabled={isProcessing || !inputNote.trim()}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-sm transition disabled:opacity-50 flex items-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> AI đang phân tích...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Phân Tích Bằng AI
                </>
              )}
            </button>
          </div>

          {/* AI Output preview & Confirmation */}
          {parsedData && (
            <div className="mt-4 p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-3 text-xs text-slate-700">
              <div className="font-bold text-emerald-900 text-sm flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" /> Kết Quả Phân Tích Cấu Trúc CRM
              </div>

              <div className="grid grid-cols-2 gap-2 bg-white p-3 rounded-xl border border-emerald-100">
                <div><span className="font-semibold text-slate-500">Khách hàng:</span> <span className="font-bold text-slate-900">{parsedData.customerName || 'N/A'}</span></div>
                <div><span className="font-semibold text-slate-500">Loại tương tác:</span> {parsedData.interactionType}</div>
                <div><span className="font-semibold text-slate-500">Thái độ:</span> <span className="font-medium text-amber-700">{parsedData.sentiment || 'Trung tính'}</span></div>
                <div><span className="font-semibold text-slate-500">Trở ngại:</span> {parsedData.objection || 'Không'}</div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-emerald-100 space-y-1">
                <div className="font-semibold text-emerald-800">Công việc đề xuất tự động:</div>
                <div className="font-medium text-slate-900">📌 {parsedData.suggestedTaskTitle}</div>
                <div className="text-slate-500 text-[11px]">Hạn chót: {parsedData.dueDate || 'Hôm nay'}</div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  onClick={() => setParsedData(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  onClick={handleConfirmSave}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
                >
                  Xác Nhận & Lưu Vào CRM
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
