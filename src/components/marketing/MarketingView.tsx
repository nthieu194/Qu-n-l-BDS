import React, { useState, useEffect } from 'react';
import { Megaphone, Sparkles, Copy, Video, FileText, Hash, Check, Loader2, Calendar, BookmarkPlus, Trash2 } from 'lucide-react';
import { IDEA_PRESETS_PREPOPULATED } from '../../data/demoData';
import { AIService } from '../../services/aiService';
import { CRMService } from '../../services/crmService';
import { MarketingContent } from '../../types';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';

export const MarketingView: React.FC = () => {
  const [selectedContext, setSelectedContext] = useState(IDEA_PRESETS_PREPOPULATED.contexts[0]);
  const [selectedCharacter, setSelectedCharacter] = useState(IDEA_PRESETS_PREPOPULATED.characters[0]);
  const [selectedAction, setSelectedAction] = useState(IDEA_PRESETS_PREPOPULATED.actions[0]);
  const [selectedResult, setSelectedResult] = useState(IDEA_PRESETS_PREPOPULATED.results[0]);
  const [platform, setPlatform] = useState('TikTok / FB Reels');
  const [customInstructions, setCustomInstructions] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<any | null>(null);
  const [marketingContents, setMarketingContents] = useState<MarketingContent[]>([]);
  const [deleteModal, setDeleteModal] = useState<{ id: string; title: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setMarketingContents(CRMService.getMarketingContents());
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGeneratedResult(null);

    try {
      const res = await AIService.generateContent({
        context: selectedContext,
        character: selectedCharacter,
        action: selectedAction,
        result: selectedResult,
        platform,
        customInstructions,
      });
      setGeneratedResult(res);
    } catch (err) {
      console.error('Content generate error', err);
      showToast('Tạo nội dung thất bại. Vui lòng thử lại.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToPlanner = (scriptTitle: string, content: string) => {
    const newContent: MarketingContent = {
      id: 'content-' + Date.now(),
      userId: 'user',
      title: scriptTitle,
      platform: 'TikTok',
      scheduledDate: new Date().toISOString().split('T')[0],
      status: 'Scheduled',
      caption: content,
      createdAt: new Date().toISOString(),
    };

    CRMService.saveMarketingContent(newContent);
    setMarketingContents(CRMService.getMarketingContents());
    showToast('Đã lưu kịch bản vào Content Planner!');
  };

  const handleSaveToAILibrary = (title: string, category: 'marketing' | 'sales_post' | 'advice', contentText: string) => {
    CRMService.saveAIContent({
      id: 'ai-content-' + Date.now(),
      userId: 'user',
      title,
      type: 'script',
      category,
      content: contentText,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    showToast('Đã lưu nội dung vào Kho Mẫu AI để tái sử dụng!');
  };

  const handleDeletePlannerItem = (id: string, title: string) => {
    setDeleteModal({ id, title });
  };

  const confirmDeletePlannerItem = () => {
    if (!deleteModal) return;
    CRMService.deleteMarketingContent(deleteModal.id);
    setMarketingContents(CRMService.getMarketingContents());
    showToast(`Đã xóa bài viết Content Planner!`);
    setDeleteModal(null);
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Trung Tâm Marketing & Kho Ý Tưởng BĐS</h2>
          <p className="text-xs text-slate-500">
            Tạo tự động 10 Hooks, 5 Ý tưởng video ngắn, 3 Kịch bản TikTok/Reels & Caption Facebook/Zalo
          </p>
        </div>
      </div>

      {/* Preset Selector Grid */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600" /> Kho Ý Tưởng Bán Hàng
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {/* Context */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">1. Bối cảnh</label>
            <select
              value={selectedContext}
              onChange={(e) => setSelectedContext(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-slate-800"
            >
              {IDEA_PRESETS_PREPOPULATED.contexts.map((c, i) => (
                <option key={i} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Character */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">2. Nhân vật</label>
            <select
              value={selectedCharacter}
              onChange={(e) => setSelectedCharacter(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-slate-800"
            >
              {IDEA_PRESETS_PREPOPULATED.characters.map((c, i) => (
                <option key={i} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Action */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">3. Hành động</label>
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-slate-800"
            >
              {IDEA_PRESETS_PREPOPULATED.actions.map((a, i) => (
                <option key={i} value={a}>{a}</option>
              ))}
            </select>
          </div>

          {/* Result */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">4. Kết quả</label>
            <select
              value={selectedResult}
              onChange={(e) => setSelectedResult(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-slate-800"
            >
              {IDEA_PRESETS_PREPOPULATED.results.map((r, i) => (
                <option key={i} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1 text-xs">Yêu cầu bổ sung (Tùy chọn)</label>
          <input
            type="text"
            placeholder="Ví dụ: Giọng văn hài hước, nhấn mạnh khu vực KDC Tây Sông Hậu Mỹ Phước..."
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            className="w-full text-xs p-2.5 border border-slate-300 rounded-xl"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50 flex items-center gap-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> AI đang viết kịch bản...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Tạo Kịch Bản & Content Marketing
              </>
            )}
          </button>
        </div>
      </div>

      {/* Output Generator Results */}
      {generatedResult && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* 10 Hooks */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              🔥 10 Tiêu Đề / Hook Giật Gân Thu Hút Mắt Xem
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              {generatedResult.hooks?.map((hook: string, idx: number) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-xl font-medium text-slate-800 flex items-center justify-between group">
                  <span>{idx + 1}. {hook}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(hook);
                      showToast('Đã sao chép hook!');
                    }}
                    className="p-1 text-slate-400 hover:text-emerald-600"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 3 Detailed Scripts */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              🎬 3 Kịch Bản Chi Tiết Video Ngắn (TikTok / FB Reels 45-60s)
            </h4>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {generatedResult.scripts?.map((script: any, idx: number) => (
                <div key={idx} className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-2xl space-y-3 flex flex-col justify-between text-xs">
                  <div>
                    <div className="font-bold text-emerald-950 text-sm">{script.title}</div>
                    <div className="text-[11px] text-emerald-700 font-semibold mb-2">Thời lượng: {script.duration}</div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-100 font-mono text-[11px] whitespace-pre-wrap leading-relaxed">
                      {script.content}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSaveToPlanner(script.title, script.content)}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-[11px] transition"
                    >
                      + Planner
                    </button>
                    <button
                      onClick={() => handleSaveToAILibrary(script.title, 'marketing', script.content)}
                      className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-xl text-[11px] transition flex items-center gap-1"
                      title="Lưu vào Kho Mẫu AI"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" /> Kho AI
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Caption & Hashtags */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-sm">📝 Bài Đăng Caption Facebook / Zalo</h4>
              <button
                onClick={() => handleSaveToAILibrary(`Caption: ${selectedContext}`, 'marketing', generatedResult.caption)}
                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-xl text-xs transition flex items-center gap-1.5"
              >
                <BookmarkPlus className="w-3.5 h-3.5" /> Lưu Vào Kho Mẫu AI
              </button>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 font-mono text-xs whitespace-pre-wrap leading-relaxed">
              {generatedResult.caption}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {generatedResult.hashtags?.map((tag: string, idx: number) => (
                <span key={idx} className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-mono font-semibold rounded-lg">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Content Planner List */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-600" /> Danh Sách Bài Viết Đã Lưu trong Lịch Nội Dung ({marketingContents.length})
            </h3>
            <p className="text-xs text-slate-500">Các kịch bản & bài đăng đã lên lịch chuẩn bị đăng trên TikTok, Reels, Facebook</p>
          </div>
        </div>

        {marketingContents.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
            Chưa có bài viết nào trong Lịch Nội Dung. Bạn có thể nhấn nút "+ Planner" ở khung tạo kịch bản phía trên để lưu!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {marketingContents.map((item) => (
              <div key={item.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-mono uppercase">{item.platform}</span>
                    <span>Lên lịch: {item.scheduledDate}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-2">{item.title}</h4>
                  <p className="text-xs text-slate-600 line-clamp-4 mt-1 font-mono whitespace-pre-wrap bg-white p-2.5 rounded-xl border border-slate-100">
                    {item.caption}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(item.caption);
                      showToast('Đã sao chép nội dung bài viết!');
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl transition flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" /> Sao Chép
                  </button>

                  <button
                    onClick={() => handleDeletePlannerItem(item.id, item.title)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="Xóa bài viết"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200 flex items-center gap-2 border border-slate-700">
          <Check className="w-4 h-4 text-emerald-400" />
          {toastMessage}
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteModal}
        title="Xóa Bài Viết Planner"
        message={`Bạn có chắc chắn muốn xóa bài viết "${deleteModal?.title}" khỏi Lịch Nội Dung không?`}
        onConfirm={confirmDeletePlannerItem}
        onCancel={() => setDeleteModal(null)}
      />
    </div>
  );
};
