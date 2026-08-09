export type CustomerStatus =
  | 'new'
  | 'potential'
  | 'consulting'
  | 'viewing'
  | 'negotiating'
  | 'closed'
  | 'unqualified'
  | 'uncontacted';

export type LeadCategory = 'Hot' | 'Warm' | 'Cold';

export interface Customer {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  source: string; // Facebook, Zalo, Referral, Hotline, Web, Event
  locationPreference: string; // Long Xuyên, Mỹ Xuyên, Bình Khánh, Cần Thơ, etc.
  propertyType: string; // Đất nền, Nhà phố, Căn hộ, Biệt thự, Kho xưởng
  budgetMin: number;
  budgetMax: number;
  purpose: 'Đầu tư' | 'Ở thực' | 'Kinh doanh' | 'Cho thuê';
  timeframe: 'Ngay lập tức' | 'Trong 1 tháng' | '1-3 tháng' | 'Chỉ tìm hiểu';
  interestLevel: 'Cao' | 'Trung bình' | 'Thấp';
  status: CustomerStatus;
  aiScore?: number; // 0-100
  aiCategory?: LeadCategory;
  aiReason?: string;
  nextBestAction?: string;
  assignedAgent?: string;
  notes?: string;
  viewedProperties?: string[]; // IDs
  favoriteProperties?: string[]; // IDs
  createdAt: string;
  updatedAt: string;
}

export type PropertyStatus = 'available' | 'reserved' | 'deposited' | 'sold' | 'paused';

export interface Property {
  id: string;
  userId: string;
  code: string; // BĐS-LX-001
  title: string;
  propertyType: 'Đất nền' | 'Nhà phố' | 'Căn hộ' | 'Biệt thự' | 'Đất nông nghiệp' | 'Kho xưởng';
  address: string;
  location: string; // Phường/Xã, Thành phố/Huyện
  area: number; // m²
  frontage?: number; // m
  direction?: 'Đông' | 'Tây' | 'Nam' | 'Bắc' | 'Đông Nam' | 'Đông Bắc' | 'Tây Nam' | 'Tây Bắc';
  bedrooms?: number;
  bathrooms?: number;
  price: number; // VNĐ
  pricePerSqm?: number;
  legal: 'Sổ hồng riêng' | 'Sổ đỏ' | 'Hợp đồng mua bán' | 'Đang chờ sổ';
  status: PropertyStatus;
  ownerName: string;
  ownerPhone: string;
  commissionPct: number; // %
  commissionAmount?: number;
  images: string[];
  description: string;
  highlights?: string[];
  createdAt: string;
  updatedAt: string;
}

export type PipelineStage =
  | 'lead_new'
  | 'contacted'
  | 'consulting'
  | 'property_sent'
  | 'appointment_scheduled'
  | 'viewed'
  | 'negotiating'
  | 'deposited'
  | 'won'
  | 'lost';

export interface Opportunity {
  id: string;
  userId: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  propertyId?: string;
  propertyTitle?: string;
  stage: PipelineStage;
  estimatedValue: number;
  estimatedCommission: number;
  probability: number; // %
  lastInteractionDate: string;
  nextAction?: string;
  nextActionDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskType = 'call' | 'message' | 'send_property' | 'meeting' | 'viewing' | 'followup' | 'negotiation' | 'contract' | 'post_content';
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'completed' | 'cancelled';

export interface Task {
  id: string;
  userId: string;
  title: string;
  type: TaskType;
  customerId?: string;
  customerName?: string;
  propertyId?: string;
  propertyTitle?: string;
  dueDate: string; // YYYY-MM-DD or ISO
  dueTime?: string; // HH:mm
  priority: TaskPriority;
  status: TaskStatus;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  userId: string;
  title: string;
  customerId: string;
  customerName: string;
  propertyId?: string;
  propertyTitle?: string;
  dateTime: string; // ISO
  location: string;
  type: 'Dẫn xem nhà' | 'Gặp tư vấn' | 'Thỏa thuận đàm phán' | 'Ký hợp đồng đặt cọc';
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Interaction {
  id: string;
  userId: string;
  customerId: string;
  customerName: string;
  propertyId?: string;
  propertyTitle?: string;
  type: 'Gói điện' | 'Nhắn tin Zalo/FB' | 'Dẫn xem thực địa' | 'Gửi tài liệu BĐS' | 'Đàm phán giá' | 'Ghi chú';
  notes: string;
  sentiment?: 'Tích cực' | 'Trung tính' | 'E ngại';
  date: string;
}

export type TransactionStatus = 'negotiating' | 'deposited' | 'contract_signed' | 'pending_commission' | 'received' | 'cancelled';

export interface Transaction {
  id: string;
  userId: string;
  customerId: string;
  customerName: string;
  propertyId: string;
  propertyTitle: string;
  dealValue: number;
  depositDate: string;
  contractDate: string;
  commissionPct: number;
  grossCommission: number;
  ownerFee: number; // Phí trích chủ nhà
  partnerFee: number; // Phí chia CTV
  marketingCost: number; // Chi phí ad
  netProfit: number;
  status: TransactionStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IdeaWarehouseOption {
  id: string;
  label: string;
  category: 'context' | 'character' | 'action' | 'result';
}

export interface ContentIdeaPreset {
  contexts: string[];
  characters: string[];
  actions: string[];
  results: string[];
}

export interface GeneratedContentResult {
  hooks: string[];
  videoIdeas: string[];
  scripts: { title: string; duration: string; content: string }[];
  caption: string;
  hashtags: string[];
}

export interface MarketingContent {
  id: string;
  userId: string;
  title: string;
  platform: 'TikTok' | 'Facebook' | 'YouTube Shorts' | 'Zalo' | 'Website';
  scheduledDate: string;
  status: 'Draft' | 'Scheduled' | 'Published';
  caption: string;
  hooks?: string[];
  hashtags?: string[];
  createdAt: string;
}

export interface AISalesPlan {
  id?: string;
  userId?: string;
  targetIncome: number;
  timeframeMonths: number;
  targetRevenue: number;
  expectedCommissionPct: number;
  dealsNeeded: number;
  viewingsNeeded: number;
  appointmentsNeeded: number;
  leadsNeeded: number;
  dailyCallsCount: number;
  weeklyMilestones: string[];
  advice: string[];
  createdAt?: string;
}

export interface DailyBriefing {
  todayNeedsCount: number;
  todayAppointmentsCount: number;
  overdueTasksCount: number;
  hotOpportunitiesCount: number;
  pendingTransactionsCount: number;
  prioritizedCustomers: { id: string; name: string; score: number; reason: string }[];
  topActionables: { id: string; title: string; type: string }[];
}

export interface SavedAIContent {
  id: string;
  userId: string;
  title: string;
  type: 'script' | 'caption' | 'hook' | 'pitch' | 'advice' | 'other';
  category?: 'marketing' | 'sales_post' | 'advice';
  content: string;
  sourceModule?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  location?: string;
  monthlyTargetIncome?: number;
  role?: 'owner' | 'admin' | 'agent';
  tier?: 'Free' | 'Pro' | 'Business';
  onboarded?: boolean;
}
