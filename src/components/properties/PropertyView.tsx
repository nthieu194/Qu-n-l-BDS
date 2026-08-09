import React, { useState, useEffect } from 'react';
import {
  Building2, Plus, Search, Filter, MapPin, Tag, Shield, Sparkles,
  Phone, User, Edit3, Trash2, Eye, Copy, Share2, Check, Loader2, BookmarkPlus,
  Upload, Image as ImageIcon, X, Download, Star, ChevronLeft, ChevronRight, Maximize2
} from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { AIService } from '../../services/aiService';
import { Property, PropertyStatus } from '../../types';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';

interface PropertyViewProps {
  selectedPropertyId?: string | null;
  onNavigate: (view: string, itemId?: string) => void;
}

export const PropertyView: React.FC<PropertyViewProps> = ({ selectedPropertyId, onNavigate }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Selected Detail Modal
  const [activeProperty, setActiveProperty] = useState<Property | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<any | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Form Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Partial<Property> | null>(null);

  // Lightbox Modal for Fullscreen Image View & Download
  const [lightbox, setLightbox] = useState<{
    isOpen: boolean;
    title: string;
    images: string[];
    currentIndex: number;
    propertyId?: string;
    isEditing?: boolean;
  } | null>(null);

  useEffect(() => {
    const props = CRMService.getProperties();
    setProperties(props);

    if (selectedPropertyId) {
      const found = props.find(p => p.id === selectedPropertyId);
      if (found) setActiveProperty(found);
    }
  }, [selectedPropertyId]);

  const handleAnalyzeProperty = async (prop: Property) => {
    setIsAnalyzing(true);
    setAiAnalysis(null);
    try {
      const res = await AIService.analyzeProperty(prop);
      setAiAnalysis(res);
    } catch (err) {
      console.error('Analyze property error', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProperty?.title || !editingProperty?.price) return;

    const saved: Property = {
      id: editingProperty.id || 'prop-' + Date.now(),
      userId: 'user',
      code: editingProperty.code || 'BĐS-' + Math.floor(100 + Math.random() * 900),
      title: editingProperty.title,
      propertyType: (editingProperty.propertyType as any) || 'Đất nền',
      address: editingProperty.address || 'Long Xuyên, An Giang',
      location: editingProperty.location || 'Long Xuyên, An Giang',
      area: Number(editingProperty.area) || 100,
      frontage: Number(editingProperty.frontage) || 5,
      direction: editingProperty.direction || 'Đông',
      price: Number(editingProperty.price),
      pricePerSqm: Number(editingProperty.price) / (Number(editingProperty.area) || 100),
      legal: editingProperty.legal || 'Sổ hồng riêng',
      status: (editingProperty.status as PropertyStatus) || 'available',
      ownerName: editingProperty.ownerName || 'Chủ nhà',
      ownerPhone: editingProperty.ownerPhone || '0901234567',
      commissionPct: Number(editingProperty.commissionPct) || 2.5,
      images: editingProperty.images || ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80'],
      description: editingProperty.description || '',
      highlights: editingProperty.highlights || [],
      createdAt: editingProperty.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    CRMService.saveProperty(saved);
    setProperties(CRMService.getProperties());
    setIsFormOpen(false);
    setEditingProperty(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const currentImages = editingProperty?.images || [];
    const newImagesList = [...currentImages];

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          const resultStr = uploadEvent.target.result as string;
          newImagesList.push(resultStr);
          setEditingProperty((prev) => ({ ...prev, images: [...newImagesList] }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (indexToRemove: number) => {
    if (!editingProperty?.images) return;
    const updated = editingProperty.images.filter((_, idx) => idx !== indexToRemove);
    setEditingProperty({ ...editingProperty, images: updated });
  };

  // Image Download Handler
  const handleDownloadImage = async (imgUrl: string, title: string, index: number) => {
    const cleanTitle = (title || 'BDS').replace(/[^a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]/g, '_').substring(0, 30);
    const fileName = `${cleanTitle}-anh-${index + 1}.jpg`;

    if (imgUrl.startsWith('data:')) {
      const link = document.createElement('a');
      link.href = imgUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Đã tải ảnh về thiết bị thành công!');
      return;
    }

    try {
      const response = await fetch(imgUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      showToast('Đã tải ảnh về máy thành công!');
    } catch (err) {
      const link = document.createElement('a');
      link.href = imgUrl;
      link.target = '_blank';
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Đã mở ảnh để lưu về thiết bị!');
    }
  };

  // Set Cover Image (Ảnh đại diện bài viết) Handler
  const handleSetCoverImage = (
    imgIndex: number,
    targetProp?: Property | null,
    isEditingForm: boolean = false
  ) => {
    if (imgIndex === 0) return;

    if (isEditingForm && editingProperty) {
      const imgs = editingProperty.images || [];
      if (imgIndex < 0 || imgIndex >= imgs.length) return;
      const selectedImg = imgs[imgIndex];
      const newImgs = [selectedImg, ...imgs.filter((_, idx) => idx !== imgIndex)];
      setEditingProperty({ ...editingProperty, images: newImgs });
      showToast('⭐ Đã chọn ảnh này làm ảnh đại diện BĐS!');
    } else if (targetProp) {
      const imgs = targetProp.images || [];
      if (imgIndex < 0 || imgIndex >= imgs.length) return;
      const selectedImg = imgs[imgIndex];
      const newImgs = [selectedImg, ...imgs.filter((_, idx) => idx !== imgIndex)];
      const updatedProp = { ...targetProp, images: newImgs };
      setActiveProperty(updatedProp);
      CRMService.saveProperty(updatedProp);
      setProperties(CRMService.getProperties());
      showToast('⭐ Đã đổi ảnh đại diện chính cho BĐS thành công!');
    }
  };

  // Handle setting cover directly inside the Lightbox viewer
  const handleLightboxSetCover = () => {
    if (!lightbox) return;
    const { currentIndex, images, propertyId, isEditing } = lightbox;
    if (currentIndex <= 0 || currentIndex >= images.length) return;

    const selectedImg = images[currentIndex];
    const newImgs = [selectedImg, ...images.filter((_, idx) => idx !== currentIndex)];

    if (isEditing && editingProperty) {
      setEditingProperty({ ...editingProperty, images: newImgs });
    } else if (activeProperty) {
      const updatedProp = { ...activeProperty, images: newImgs };
      setActiveProperty(updatedProp);
      CRMService.saveProperty(updatedProp);
      setProperties(CRMService.getProperties());
    } else if (propertyId) {
      const found = properties.find((p) => p.id === propertyId);
      if (found) {
        const updatedProp = { ...found, images: newImgs };
        CRMService.saveProperty(updatedProp);
        setProperties(CRMService.getProperties());
      }
    }

    setLightbox({
      ...lightbox,
      images: newImgs,
      currentIndex: 0,
    });

    showToast('⭐ Đã đặt ảnh này làm ảnh đại diện cho bài viết!');
  };

  const [deleteModal, setDeleteModal] = useState<{ id: string; title: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDeleteProperty = (id: string, title: string) => {
    setDeleteModal({ id, title });
  };

  const confirmDeleteProperty = () => {
    if (!deleteModal) return;
    CRMService.deleteProperty(deleteModal.id);
    setProperties(CRMService.getProperties());
    if (activeProperty?.id === deleteModal.id) {
      setActiveProperty(null);
    }
    showToast(`Đã xóa BĐS "${deleteModal.title}" thành công!`);
    setDeleteModal(null);
  };

  const handleSaveAIPostToRepository = (title: string, postContent: string) => {
    CRMService.saveAIContent({
      id: 'ai-prop-' + Date.now(),
      userId: 'user',
      title: `Bài đăng BĐS AI: ${title}`,
      type: 'caption',
      content: postContent,
      sourceModule: 'Kho BĐS AI',
      tags: ['BĐS AI', 'FB/Zalo Post'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    showToast('Đã lưu bài viết AI vào Kho Nội Dung AI!');
  };

  // Filter
  const filteredProperties = properties.filter(p => {
    const matchesQuery =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.ownerName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === 'all' || p.propertyType === typeFilter;
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;

    return matchesQuery && matchesType && matchesStatus;
  });

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Kho Bất Động Sản (Nguồn Hàng)</h2>
          <p className="text-xs text-slate-500">Quản lý kho hàng, thông tin chủ nhà, hoa hồng & phân tích AI</p>
        </div>

        <button
          onClick={() => {
            setEditingProperty({
              propertyType: 'Đất nền',
              commissionPct: 2.5,
              legal: 'Sổ hồng riêng',
              direction: 'Đông',
              area: 100,
              frontage: 5,
              price: 2500000000,
              address: 'Long Xuyên, An Giang',
              description: '',
            });
            setIsFormOpen(true);
          }}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> + Nhập BĐS Mới
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Tìm theo mã BĐS, địa chỉ, tên chủ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl bg-white text-slate-700"
          >
            <option value="all">Tất cả loại BĐS</option>
            <option value="Đất nền">Đất nền</option>
            <option value="Nhà phố">Nhà phố</option>
            <option value="Căn hộ">Căn hộ</option>
            <option value="Biệt thự">Biệt thự</option>
            <option value="Đất nông nghiệp">Đất nông nghiệp</option>
            <option value="Kho xưởng">Kho xưởng</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl bg-white text-slate-700"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="available">🟢 Đang bán</option>
            <option value="reserved">🟡 Đã giữ chỗ</option>
            <option value="deposited">🔴 Đã đặt cọc</option>
            <option value="sold">⚪ Đã bán</option>
          </select>
        </div>
      </div>

      {/* Property Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProperties.map((prop) => (
          <div
            key={prop.id}
            onClick={() => {
              setActiveProperty(prop);
              setAiAnalysis(null);
            }}
            className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md hover:border-emerald-300 transition cursor-pointer flex flex-col justify-between group"
          >
            <div>
              {/* Image Banner */}
              <div
                className="relative h-44 bg-slate-100 overflow-hidden cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox({
                    isOpen: true,
                    title: prop.title,
                    images: prop.images || [],
                    currentIndex: 0,
                    propertyId: prop.id,
                  });
                }}
              >
                <img
                  src={prop.images[0] || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80'}
                  alt={prop.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg">
                  {prop.code}
                </div>
                <div className="absolute top-3 right-3 bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-sm">
                  Hoa hồng {prop.commissionPct}%
                </div>
                <div className="absolute bottom-2 left-2 bg-amber-500/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-xs">
                  <Star className="w-3 h-3 fill-current" /> Ảnh đại diện
                </div>
                {prop.images && prop.images.length > 1 && (
                  <div className="absolute bottom-2 right-2 bg-slate-900/70 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1 hover:bg-slate-900 transition">
                    <ImageIcon className="w-3 h-3" /> {prop.images.length} ảnh (Nhấn để xem)
                  </div>
                )}
              </div>

              {/* Body */}
              <div className="p-5 space-y-2">
                <h3 className="font-bold text-slate-900 text-base line-clamp-1 group-hover:text-emerald-600 transition">
                  {prop.title}
                </h3>

                <div className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{prop.address}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 py-2.5 px-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-600">
                  <div>
                    <span className="block text-slate-400 font-medium">Diện tích:</span>
                    <strong className="text-slate-900 font-bold">{prop.area} m²</strong>
                    {prop.area > 0 && (
                      <span className="block text-[9px] text-slate-400 font-medium">
                        ~{(prop.price / prop.area / 1000000).toFixed(1)} Tr/m²
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="block text-slate-400 font-medium">Mặt tiền:</span>
                    <strong className="text-slate-900 font-semibold">{prop.frontage ? `${prop.frontage} m` : 'Chưa nhập'}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400 font-medium">Hướng:</span>
                    <strong className="text-slate-900 font-semibold">{prop.direction || '—'}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400 font-medium">Pháp lý:</span>
                    <strong className="text-slate-900 font-semibold truncate block">{prop.legal}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400 font-medium">Hoa hồng:</span>
                    <strong className="text-emerald-600 font-bold">{prop.commissionPct}%</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400 font-medium">Loại BĐS:</span>
                    <strong className="text-slate-900 font-semibold">{prop.propertyType}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Chủ BĐS: <span className="font-semibold text-slate-800">{prop.ownerName}</span> ({prop.ownerPhone})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Price Footer */}
            <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Giá chào bán</span>
                <span className="text-base font-extrabold text-emerald-600">
                  {(prop.price / 1000000000).toFixed(2)} Tỷ
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingProperty(prop);
                    setIsFormOpen(true);
                  }}
                  className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-white border border-transparent hover:border-slate-200 rounded-xl transition"
                  title="Sửa BĐS"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteProperty(prop.id, prop.title);
                  }}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white border border-transparent hover:border-slate-200 rounded-xl transition"
                  title="Xóa BĐS"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-xs rounded-xl border border-emerald-200 transition">
                  Phân tích ➔
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Property Detail & AI Analysis Modal */}
      {activeProperty && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-in fade-in duration-150">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded">
                    {activeProperty.code}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{activeProperty.title}</h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{activeProperty.address}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setEditingProperty(activeProperty);
                    setIsFormOpen(true);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Sửa
                </button>
                <button
                  onClick={() => handleDeleteProperty(activeProperty.id, activeProperty.title)}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-xl flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Xóa
                </button>
                <button onClick={() => setActiveProperty(null)} className="p-1.5 text-slate-400 hover:text-slate-600">
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Quick Specs - Full Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Giá chào bán:</span>
                  <span className="font-extrabold text-emerald-600 text-base">{(activeProperty.price / 1000000000).toFixed(2)} Tỷ</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Diện tích:</span>
                  <span className="font-extrabold text-slate-900 text-sm">{activeProperty.area} m²</span>
                  {activeProperty.area > 0 && (
                    <span className="block text-[10px] text-slate-500 font-medium">
                      (~{(activeProperty.price / activeProperty.area / 1000000).toFixed(1)} Tr/m²)
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Mặt tiền:</span>
                  <span className="font-bold text-slate-800">{activeProperty.frontage ? `${activeProperty.frontage} m` : 'Chưa có'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Hướng BĐS:</span>
                  <span className="font-bold text-slate-800">{activeProperty.direction || 'Chưa xác định'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Hoa hồng:</span>
                  <span className="font-bold text-slate-800">{activeProperty.commissionPct}% ({(activeProperty.price * activeProperty.commissionPct / 100 / 1000000).toFixed(0)} Tr)</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Pháp lý:</span>
                  <span className="font-bold text-slate-800">{activeProperty.legal}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Loại BĐS:</span>
                  <span className="font-bold text-slate-800">{activeProperty.propertyType}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Chủ BĐS:</span>
                  <span className="font-bold text-slate-800">{activeProperty.ownerName}</span>
                  <a href={`tel:${activeProperty.ownerPhone}`} className="block text-[10px] text-emerald-600 font-semibold hover:underline">
                    📞 {activeProperty.ownerPhone}
                  </a>
                </div>
              </div>

              {/* Image Gallery */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs">
                    Hình Ảnh BĐS ({activeProperty.images?.length || 0}):
                  </span>
                  <label className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-[11px] rounded-lg border border-emerald-200 cursor-pointer transition flex items-center gap-1">
                    <Upload className="w-3 h-3" /> + Thêm ảnh từ Điện thoại
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = e.target.files;
                        if (!files || files.length === 0) return;
                        const newImgs = [...(activeProperty.images || [])];
                        Array.from(files).forEach((f) => {
                          const reader = new FileReader();
                          reader.onload = (uploadEvt) => {
                            if (uploadEvt.target?.result) {
                              newImgs.push(uploadEvt.target.result as string);
                              const updatedProp = { ...activeProperty, images: [...newImgs] };
                              setActiveProperty(updatedProp);
                              CRMService.saveProperty(updatedProp);
                              setProperties(CRMService.getProperties());
                            }
                          };
                          reader.readAsDataURL(f);
                        });
                        showToast('Đã tải ảnh mới từ điện thoại lên BĐS!');
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {activeProperty.images && activeProperty.images.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {activeProperty.images.map((img, idx) => (
                      <div
                        key={idx}
                        onClick={() =>
                          setLightbox({
                            isOpen: true,
                            title: activeProperty.title,
                            images: activeProperty.images,
                            currentIndex: idx,
                            propertyId: activeProperty.id,
                          })
                        }
                        className={`relative h-32 rounded-2xl overflow-hidden border transition cursor-pointer group shadow-xs hover:shadow-md ${
                          idx === 0 ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-slate-200'
                        }`}
                      >
                        <img
                          src={img}
                          alt={`BĐS ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />

                        {/* Top-Left Cover Badge or Set-Cover Button */}
                        <div className="absolute top-1.5 left-1.5 z-10">
                          {idx === 0 ? (
                            <span className="bg-amber-500 text-white font-bold text-[10px] px-2 py-0.5 rounded-lg flex items-center gap-1 shadow-md">
                              <Star className="w-3 h-3 fill-current" /> Ảnh đại diện
                            </span>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSetCoverImage(idx, activeProperty);
                              }}
                              className="bg-slate-900/80 hover:bg-amber-500 text-white font-semibold text-[10px] px-2 py-0.5 rounded-lg flex items-center gap-1 backdrop-blur-xs transition shadow-md opacity-90 group-hover:opacity-100"
                              title="Đặt ảnh này làm ảnh đại diện chính cho bài viết"
                            >
                              <Star className="w-3 h-3" /> Đặt đại diện
                            </button>
                          )}
                        </div>

                        {/* Hover Overlay Action Bar */}
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownloadImage(img, activeProperty.title, idx);
                            }}
                            className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition shadow-md"
                            title="Tải ảnh này về thiết bị"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setLightbox({
                                isOpen: true,
                                title: activeProperty.title,
                                images: activeProperty.images,
                                currentIndex: idx,
                                propertyId: activeProperty.id,
                              });
                            }}
                            className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition shadow-md"
                            title="Xem phóng to"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const filtered = activeProperty.images.filter((_, i) => i !== idx);
                              const updatedProp = { ...activeProperty, images: filtered };
                              setActiveProperty(updatedProp);
                              CRMService.saveProperty(updatedProp);
                              setProperties(CRMService.getProperties());
                            }}
                            className="p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition shadow-md"
                            title="Xóa ảnh"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 bg-slate-50 rounded-xl text-slate-400 text-xs border border-dashed border-slate-200 space-y-1">
                    <p>Chưa có hình ảnh nào được tải lên cho BĐS này.</p>
                    <label className="inline-block text-emerald-600 font-bold hover:underline cursor-pointer">
                      Nhấn vào đây để chọn ảnh từ điện thoại / máy tính
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          const files = e.target.files;
                          if (!files || files.length === 0) return;
                          const newImgs: string[] = [];
                          Array.from(files).forEach((f) => {
                            const reader = new FileReader();
                            reader.onload = (uploadEvt) => {
                              if (uploadEvt.target?.result) {
                                newImgs.push(uploadEvt.target.result as string);
                                const updatedProp = { ...activeProperty, images: [...newImgs] };
                                setActiveProperty(updatedProp);
                                CRMService.saveProperty(updatedProp);
                                setProperties(CRMService.getProperties());
                              }
                            };
                            reader.readAsDataURL(f);
                          });
                          showToast('Đã tải ảnh lên thành công!');
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="text-xs text-slate-700 space-y-1">
                <span className="font-bold text-slate-900 block">Mô tả BĐS:</span>
                <p className="bg-slate-50 p-3 rounded-xl border border-slate-100">{activeProperty.description}</p>
              </div>

              {/* AI Analysis Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" /> Phân Tích Góc Bán Hàng & Tạo Bài Đăng AI
                  </h4>
                  {aiAnalysis && (
                    <button
                      onClick={() => handleAnalyzeProperty(activeProperty)}
                      disabled={isAnalyzing}
                      className="text-xs font-semibold text-emerald-600 hover:underline flex items-center gap-1"
                    >
                      {isAnalyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Tạo lại bằng AI'}
                    </button>
                  )}
                </div>

                {isAnalyzing ? (
                  <div className="text-center py-6 text-slate-400 text-xs flex items-center justify-center gap-2 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                    <span>AI đang phân tích góc bán hàng & bài viết...</span>
                  </div>
                ) : aiAnalysis ? (
                  <div className="space-y-3 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200 text-xs text-slate-800">
                    <div>
                      <strong className="text-emerald-900 block mb-1">🎯 Điểm Bán Hàng Độc Nhất (USP):</strong>
                      <div className="bg-white p-2.5 rounded-xl border border-emerald-100 font-medium">{aiAnalysis.usp}</div>
                    </div>

                    <div>
                      <strong className="text-emerald-900 block mb-1">🗣️ Kịch Bản Giới Thiệu BĐS:</strong>
                      <div className="bg-white p-2.5 rounded-xl border border-emerald-100">{aiAnalysis.pitchAngle}</div>
                    </div>

                    <div>
                      <strong className="text-emerald-900 block mb-1">📝 Mẫu Bài Đăng Facebook / Zalo:</strong>
                      <div className="bg-white p-3 rounded-xl border border-emerald-100 whitespace-pre-wrap font-mono text-[11px] leading-relaxed">
                        {aiAnalysis.samplePost}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(aiAnalysis.samplePost);
                            showToast('Đã sao chép bài đăng vào khay nhớ tạm!');
                          }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] rounded-lg shadow-xs flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" /> Sao chép bài viết
                        </button>
                        <button
                          onClick={() => handleSaveAIPostToRepository(activeProperty.title, aiAnalysis.samplePost)}
                          className="px-3 py-1.5 bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200 font-semibold text-[11px] rounded-lg shadow-xs flex items-center gap-1"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5 text-teal-600" /> Lưu vào Kho AI
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-50 p-5 rounded-2xl border border-dashed border-slate-200 text-center space-y-2">
                    <p className="text-xs text-slate-500">
                      Nhấn nút bên dưới để khởi chạy AI phân tích điểm bán hàng độc nhất (USP), góc tư vấn & tạo bài đăng Facebook/Zalo cho BĐS này.
                    </p>
                    <button
                      onClick={() => handleAnalyzeProperty(activeProperty)}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition inline-flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" /> 🚀 Khởi Chạy AI Phân Tích BĐS & Tạo Bài Đăng
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Property Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in duration-150">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">
                {editingProperty?.id ? 'Cập Nhật Thông Tin BĐS' : 'Nhập BĐS Mới Vào Kho Hàng'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveProperty} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tên / Tiêu đề BĐS *</label>
                <input
                  type="text"
                  required
                  placeholder="Nền thổ cư KDC Tây Sông Hậu..."
                  value={editingProperty?.title || ''}
                  onChange={(e) => setEditingProperty({ ...editingProperty, title: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Loại BĐS</label>
                  <select
                    value={editingProperty?.propertyType || 'Đất nền'}
                    onChange={(e) => setEditingProperty({ ...editingProperty, propertyType: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none focus:border-emerald-500"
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Giá chào bán (VNĐ) *</label>
                  <input
                    type="number"
                    required
                    step="10000000"
                    value={editingProperty?.price ?? 2500000000}
                    onChange={(e) => setEditingProperty({ ...editingProperty, price: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tỷ lệ Hoa Hồng (%) *</label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    min="0"
                    max="100"
                    placeholder="2.5"
                    value={editingProperty?.commissionPct ?? 2.5}
                    onChange={(e) => setEditingProperty({ ...editingProperty, commissionPct: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pháp Lý BĐS *</label>
                  <select
                    value={editingProperty?.legal || 'Sổ hồng riêng'}
                    onChange={(e) => setEditingProperty({ ...editingProperty, legal: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none focus:border-emerald-500"
                  >
                    <option value="Sổ hồng riêng">Sổ hồng riêng</option>
                    <option value="Sổ đỏ chung">Sổ đỏ chung</option>
                    <option value="Hợp đồng mua bán">Hợp đồng mua bán</option>
                    <option value="Đang chờ cấp sổ">Đang chờ cấp sổ</option>
                    <option value="Giấy tay / Vi bằng">Giấy tay / Vi bằng</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Địa Chỉ / Vị Trí BĐS</label>
                <input
                  type="text"
                  placeholder="Đường Số 8, KDC Tây Sông Hậu, P. Mỹ Phước, Long Xuyên"
                  value={editingProperty?.address || ''}
                  onChange={(e) => setEditingProperty({ ...editingProperty, address: e.target.value, location: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Diện Tích (m²)</label>
                  <input
                    type="number"
                    value={editingProperty?.area ?? 100}
                    onChange={(e) => setEditingProperty({ ...editingProperty, area: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mặt Tiền (m)</label>
                  <input
                    type="number"
                    value={editingProperty?.frontage ?? 5}
                    onChange={(e) => setEditingProperty({ ...editingProperty, frontage: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hướng BĐS</label>
                  <select
                    value={editingProperty?.direction || 'Đông'}
                    onChange={(e) => setEditingProperty({ ...editingProperty, direction: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none focus:border-emerald-500"
                  >
                    <option value="Đông">Đông</option>
                    <option value="Tây">Tây</option>
                    <option value="Nam">Nam</option>
                    <option value="Bắc">Bắc</option>
                    <option value="Đông Nam">Đông Nam</option>
                    <option value="Tây Nam">Tây Nam</option>
                    <option value="Đông Bắc">Đông Bắc</option>
                    <option value="Tây Bắc">Tây Bắc</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tên chủ nhà *</label>
                  <input
                    type="text"
                    required
                    value={editingProperty?.ownerName || ''}
                    onChange={(e) => setEditingProperty({ ...editingProperty, ownerName: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">SĐT chủ nhà *</label>
                  <input
                    type="tel"
                    required
                    value={editingProperty?.ownerPhone || ''}
                    onChange={(e) => setEditingProperty({ ...editingProperty, ownerPhone: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mô tả Bất Động Sản</label>
                <textarea
                  rows={3}
                  placeholder="Vị trí đắc địa gần công viên bờ sông, đường nhựa 8m lề đường 3m. Thích hợp xây nhà ở kết hợp văn phòng..."
                  value={editingProperty?.description || ''}
                  onChange={(e) => setEditingProperty({ ...editingProperty, description: e.target.value })}
                  className="w-full text-xs p-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Image Upload Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700">
                    Hình Ảnh BĐS (Tải từ Điện thoại / Máy tính)
                  </label>
                  <span className="text-[10px] text-slate-400">Ảnh đầu tiên ⭐ là Ảnh Đại Diện</span>
                </div>
                
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 items-center">
                  {editingProperty?.images?.map((img, idx) => (
                    <div
                      key={idx}
                      onClick={() =>
                        setLightbox({
                          isOpen: true,
                          title: editingProperty?.title || 'Hình ảnh BĐS',
                          images: editingProperty?.images || [],
                          currentIndex: idx,
                          isEditing: true,
                        })
                      }
                      className={`relative h-24 rounded-2xl overflow-hidden border cursor-pointer group transition shadow-xs ${
                        idx === 0 ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-slate-200'
                      }`}
                    >
                      <img src={img} alt={`Preview ${idx}`} className="w-full h-full object-cover group-hover:scale-105 transition" />

                      {/* Cover Badge / Button */}
                      <div className="absolute top-1 left-1 z-10">
                        {idx === 0 ? (
                          <span className="bg-amber-500 text-white font-bold text-[9px] px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shadow-xs">
                            <Star className="w-2.5 h-2.5 fill-current" /> Đại diện
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSetCoverImage(idx, null, true);
                            }}
                            className="bg-slate-900/80 hover:bg-amber-500 text-white font-medium text-[9px] px-1.5 py-0.5 rounded-md flex items-center gap-0.5 transition shadow-xs"
                            title="Đặt làm đại diện"
                          >
                            <Star className="w-2.5 h-2.5" /> Đặt đại diện
                          </button>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="absolute bottom-1 right-1 flex items-center gap-1 opacity-90 group-hover:opacity-100 transition">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadImage(img, editingProperty?.title || 'BDS', idx);
                          }}
                          className="p-1 bg-slate-900/80 hover:bg-emerald-600 text-white rounded-md transition"
                          title="Tải ảnh về"
                        >
                          <Download className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage(idx);
                          }}
                          className="p-1 bg-rose-600 hover:bg-rose-700 text-white rounded-md transition"
                          title="Xóa ảnh này"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <label className="h-24 flex flex-col items-center justify-center bg-slate-50 border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl cursor-pointer text-slate-500 hover:text-emerald-600 transition p-2 text-center">
                    <Upload className="w-5 h-5 mb-1" />
                    <span className="text-[10px] font-semibold leading-tight">+ Thêm ảnh</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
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
                  Lưu BĐS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Fullscreen Viewer & Image Downloader Modal */}
      {lightbox && lightbox.isOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200">
          {/* Top Bar */}
          <div className="flex items-center justify-between text-white border-b border-white/10 pb-3 gap-3">
            <div>
              <h3 className="font-bold text-sm sm:text-base line-clamp-1">{lightbox.title}</h3>
              <p className="text-xs text-slate-400">
                Ảnh {lightbox.currentIndex + 1} / {lightbox.images.length}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {lightbox.currentIndex === 0 ? (
                <span className="px-3 py-1.5 bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md">
                  <Star className="w-4 h-4 fill-current" /> Ảnh đại diện bài viết
                </span>
              ) : (
                <button
                  onClick={handleLightboxSetCover}
                  className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-white border border-amber-500/40 font-semibold text-xs rounded-xl flex items-center gap-1.5 transition shadow-sm"
                >
                  <Star className="w-4 h-4" /> Đặt làm ảnh đại diện
                </button>
              )}

              <button
                onClick={() =>
                  handleDownloadImage(
                    lightbox.images[lightbox.currentIndex],
                    lightbox.title,
                    lightbox.currentIndex
                  )
                }
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-md transition"
              >
                <Download className="w-4 h-4" /> Tải ảnh về
              </button>

              <button
                onClick={() => setLightbox(null)}
                className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Main Image Stage */}
          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            {lightbox.currentIndex > 0 && (
              <button
                onClick={() => setLightbox({ ...lightbox, currentIndex: lightbox.currentIndex - 1 })}
                className="absolute left-2 sm:left-4 z-20 p-3 bg-slate-900/80 hover:bg-emerald-600 text-white rounded-2xl border border-white/10 transition shadow-xl"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <img
              src={lightbox.images[lightbox.currentIndex]}
              alt={`Xem ảnh ${lightbox.currentIndex + 1}`}
              className="max-h-[72vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl border border-white/10"
            />

            {lightbox.currentIndex < lightbox.images.length - 1 && (
              <button
                onClick={() => setLightbox({ ...lightbox, currentIndex: lightbox.currentIndex + 1 })}
                className="absolute right-2 sm:right-4 z-20 p-3 bg-slate-900/80 hover:bg-emerald-600 text-white rounded-2xl border border-white/10 transition shadow-xl"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnails Strip */}
          {lightbox.images.length > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2 border-t border-white/10 overflow-x-auto max-w-xl mx-auto py-1">
              {lightbox.images.map((thumb, tIdx) => (
                <button
                  key={tIdx}
                  onClick={() => setLightbox({ ...lightbox, currentIndex: tIdx })}
                  className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition shrink-0 ${
                    tIdx === lightbox.currentIndex ? 'border-emerald-400 scale-105 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={thumb} alt={`Thumb ${tIdx}`} className="w-full h-full object-cover" />
                  {tIdx === 0 && (
                    <div className="absolute top-0.5 left-0.5 bg-amber-500 text-white p-0.5 rounded-full shadow-xs">
                      <Star className="w-2.5 h-2.5 fill-current" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200 flex items-center gap-2 border border-slate-700">
          <Check className="w-4 h-4 text-emerald-400" />
          {toastMessage}
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteModal}
        title="Xóa Bất Động Sản"
        message={`Bạn có chắc chắn muốn xóa BĐS "${deleteModal?.title}" khỏi kho hàng CRM không? Dữ liệu đã xóa sẽ không thể khôi phục.`}
        onConfirm={confirmDeleteProperty}
        onCancel={() => setDeleteModal(null)}
      />
    </div>
  );
};
