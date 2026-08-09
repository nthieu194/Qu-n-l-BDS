import React, { useState } from 'react';
import { Settings as SettingsIcon, User, RefreshCw, ShieldCheck, Sparkles, Check, Database, LogIn, LogOut, CheckCircle2 } from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';
import { useAuth } from '../../context/AuthContext';

export const SettingsView: React.FC = () => {
  const { user, signInWithGoogle, logout, authError } = useAuth();
  const [displayName, setDisplayName] = useState('Trần Văn An');
  const [phone, setPhone] = useState('0913842109');
  const [location, setLocation] = useState('Long Xuyên, An Giang');
  const [targetIncome, setTargetIncome] = useState('100000000');
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const handleResetData = () => {
    setIsResetConfirmOpen(true);
  };

  const confirmResetData = () => {
    CRMService.resetToDemoData();
    setIsResetConfirmOpen(false);
    window.location.reload();
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6 font-sans">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900">Cài Đặt Cấu Hình Hệ Thống</h2>
        <p className="text-xs text-slate-500">Xác thực Google, lưu trữ Firestore & quản lý hồ sơ môi giới</p>
      </div>

      {/* Google Auth & Firestore Database Status Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-600" /> Xác Thực Google & Lưu Trữ Firestore
        </h3>

        {authError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl">
            {authError}
          </div>
        )}

        {user ? (
          <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || ''} className="w-12 h-12 rounded-full border-2 border-emerald-500" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-lg">
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-slate-900 text-sm">{user.displayName || 'Tài khoản Google'}</h4>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Đã xác thực
                  </span>
                </div>
                <p className="text-xs text-slate-600">{user.email}</p>
                <p className="text-[11px] text-emerald-700 font-mono">
                  Database: ai-studio-realestateos-f919d0f6-27f2-46cb-970c-b22897519ebe
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              className="px-4 py-2 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 font-semibold text-xs rounded-xl transition flex items-center gap-1.5 shadow-xs"
            >
              <LogOut className="w-3.5 h-3.5" /> Đăng xuất
            </button>
          </div>
        ) : (
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 text-sm">Chưa đăng nhập tài khoản Google</h4>
              <p className="text-xs text-slate-500">
                Đăng nhập bằng Google để đồng bộ kho hàng BĐS, danh sách khách hàng và lịch hẹn trực tiếp lên Google Cloud Firestore.
              </p>
            </div>

            <button
              onClick={signInWithGoogle}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 shrink-0"
            >
              <LogIn className="w-4 h-4 text-emerald-400" /> Đăng Nhập Google
            </button>
          </div>
        )}
      </div>

      {/* SaaS Status */}
      <div className="bg-gradient-to-r from-slate-900 to-teal-950 text-white p-6 rounded-2xl shadow-lg flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" /> Gói RealEstateOS PRO Active
          </div>
          <div className="text-lg font-extrabold mt-2">Dành cho Môi giới Cá nhân Chuyên nghiệp</div>
          <div className="text-xs text-slate-300 mt-0.5">Không giới hạn khách hàng, kho BĐS & trợ lý Bán Hàng AI</div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <User className="w-4 h-4 text-emerald-600" /> Hồ Sơ Môi Giới
        </h3>

        {savedMsg && (
          <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" /> Đã lưu cài đặt cá nhân!
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Họ tên hiển thị</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Số điện thoại hotline</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Khu vực hoạt động chính</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Mục tiêu hoa hồng/tháng (VNĐ)</label>
              <input
                type="number"
                step="10000000"
                value={targetIncome}
                onChange={(e) => setTargetIncome(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
            >
              Lưu Thông Tin
            </button>
          </div>
        </form>
      </div>

      {/* Data Management */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <h3 className="font-bold text-slate-900 text-sm">Quản Lý Dữ Liệu Demo</h3>
        <p className="text-xs text-slate-500">
          Nếu bạn muốn đưa toàn bộ dữ liệu mẫu (Khách hàng, BĐS, Giao dịch) về trạng thái chuẩn ban đầu của An Giang / Long Xuyên.
        </p>

        <button
          onClick={handleResetData}
          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl border border-slate-300 transition flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" /> Reset Về Dữ Liệu Demo Chuẩn
        </button>
      </div>

      <ConfirmDeleteModal
        isOpen={isResetConfirmOpen}
        title="Khôi Phục Dữ Liệu Mẫu"
        message="Bạn có chắc chắn muốn khôi phục lại toàn bộ dữ liệu demo mẫu ban đầu của RealEstateOS không? Tất cả các chỉnh sửa hiện tại sẽ được thay thế bằng dữ liệu mẫu ban đầu."
        confirmText="Khôi phục ngay"
        onConfirm={confirmResetData}
        onCancel={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
};
