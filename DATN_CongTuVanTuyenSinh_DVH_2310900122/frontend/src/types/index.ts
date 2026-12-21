export type ChannelType = 'website' | 'facebook';
export type ConversationStatus = 'pending' | 'bot_active' | 'assigned' | 'resolved';
export type Priority = 'low' | 'medium' | 'high';
export type MessageSenderType = 'user' | 'bot' | 'agent';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'seen' | 'failed';

export interface ProductCard {
  id: string;
  title: string;
  price: string;
  originalPrice?: string;
  image: string;
  description: string;
  url?: string;
}

export interface QuickReply {
  id: string;
  label: string;
  payload: string;
}

export interface ChatAttachment {
  type: 'image' | 'video' | 'file';
  url: string;
  name: string;
  size?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  sender: MessageSenderType;
  senderName?: string;
  senderAvatar?: string;
  content: string;
  timestamp: string;
  status: MessageStatus;
  cards?: ProductCard[];
  quickReplies?: QuickReply[];
  attachments?: ChatAttachment[];
}

export interface OrderItem {
  id: string;
  orderCode: string;
  date: string;
  total: string;
  status: 'completed' | 'processing' | 'cancelled';
  itemsSummary: string;
}

export interface ChannelHistory {
  channel: ChannelType;
  timestamp: string;
  summary: string;
}

export interface Customer {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  email: string;
  address: string;
  tags: string[];
  notes: string[];
  totalSpent: string;
  channel: ChannelType;
  lastActive: string;
  orders: OrderItem[];
  history: ChannelHistory[];
}

export interface Conversation {
  id: string;
  customer: Customer;
  channel: ChannelType;
  status: ConversationStatus;
  priority: Priority;
  assignedAgent?: {
    id: string;
    name: string;
    avatar: string;
  };
  isBotHandling: boolean;
  unreadCount: number;
  lastMessage: Message;
  rating?: {
    score: number;
    feedback?: string;
    createdAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CannedResponse {
  id: string;
  shortcut: string;
  title: string;
  content: string;
  category: 'chao_hoi' | 'bao_gia' | 'ho_tro' | 'chinh_sach' | 'nganh_hoc' | 'hoc_phi' | 'phuong_thuc';
}

export interface BotNode {
  id: string;
  type: 'trigger' | 'message' | 'question' | 'condition' | 'agent_transfer' | 'card_carousel';
  title: string;
  content?: string;
  data?: any;
  position: { x: number; y: number };
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  updatedAt: string;
}

export interface KnowledgeDocument {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'docx' | 'txt' | 'url';
  status: 'trained' | 'processing' | 'failed';
  trainedAt: string;
  chunksCount: number;
}

export type UserRole = 'admin' | 'staff_admissions' | 'editor' | 'candidate' | 'user' | 'agent' | 'supervisor';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  companyName?: string;
  plan?: 'Starter' | 'Pro' | 'Enterprise';
  phone?: string;
  extraMessages?: number;
  dob?: string;
  gender?: 'male' | 'female' | 'other';
  identity_card?: string;
  identityCard?: string;
  province?: string;
  district?: string;
  address?: string;
  high_school?: string;
  highSchool?: string;
  graduation_year?: number;
  graduationYear?: number;
  priority_area?: string;
  priorityArea?: string;
  priority_group?: string;
  priorityGroup?: string;
}

export interface AccountUser extends UserProfile {
  createdAt?: string;
  isOnline?: boolean;
}

export interface BillingTransaction {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  invoiceCode: string;
  title: string;
  type: 'plan_subscription' | 'addon_messages' | 'renewal';
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'cancelled';
  paymentMethod: string;
  messagesAdded: number;
  notes?: string;
  createdAt: string;
}

export interface BillingPaymentConfig {
  enabled: boolean;
  bankId: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface AddonPack {
  id: string;
  name: string;
  messagesCount: number;
  price: string;
  numericPrice: number;
  popular?: boolean;
  badge?: string;
  description: string;
  features: string[];
}

export interface UserAnalyticsData {
  dailyUsage: Array<{
    day: string;
    date: string;
    total: number;
  }> | null;
  channelDistribution: {
    website: number;
    facebook: number;
  } | null;
  burnRate: {
    avgDaily: number | null;
    estimatedDaysRemaining: number | null;
    status: 'good' | 'warning' | 'critical' | 'unknown';
  };
  aiResolutionRate: string | null;
  avgResponseTime: string | null;
}

// ==========================================
// ĐẠI HỌC DATNDVH — TYPES TUYỂN SINH V1
// ==========================================

export interface Faculty {
  id: number;
  code: string;
  name: string;
  slug: string;
  description: string;
  dean_name?: string;
  contact_email?: string;
  contact_phone?: string;
}

export interface Program {
  id: number;
  code: string;
  name: string;
  slug: string;
  degree_level: string;
  duration_years: string;
  summary: string;
  faculty_id: number;
  faculty_name: string;
  faculty_code: string;
  subject_combinations?: string;
}

export interface ProgramDetail extends Program {
  full_content?: string;
  career_opportunities?: string;
  admissionMethods: Array<{
    subject_combinations: string;
    benchmark_score: number | null;
    quota: number;
    admission_criteria?: string;
    method_code: string;
    method_name: string;
    method_description?: string;
  }>;
  tuition?: {
    tuition_per_semester: number;
    tuition_per_credit?: number;
    note?: string;
  };
}

export interface AdmissionMethod {
  id: number;
  code: string;
  name: string;
  description: string;
}

export interface Scholarship {
  id: number;
  title: string;
  scholarship_value: number | null;
  percentage: string | null;
  total_slots: number;
  conditions: string;
}

export interface ConsultationRequestPayload {
  candidateName: string;
  candidatePhone: string;
  candidateEmail?: string;
  highSchool?: string;
  province?: string;
  interestedProgramId?: number;
  interestedMethodId?: number;
  notes?: string;
}

export interface NewsArticleItem {
  id: number;
  title: string;
  slug: string;
  thumbnail_url?: string;
  summary: string;
  content?: string;
  category_name: string;
  category_slug: string;
  published_at: string;
}

export interface FAQItemData {
  id: number;
  question: string;
  answer: string;
  category: string;
  display_order: number;
}
