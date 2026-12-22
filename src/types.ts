export type UserRole = 'profissional' | 'indicado' | 'avulso';

export type ProfessionalStatus = 'nenhum' | 'pendente' | 'aprovado' | 'recusado' | null;

export type OrderStatus =
  | 'pagamento_pendente'
  | 'pago'
  | 'em_separacao'
  | 'enviado'
  | 'entregue'
  | 'cancelado'
  | 'devolvido';

export interface NotificationPrefs {
  pedidos: boolean;
  comissoes: boolean;
  conteudos: boolean;
  promocoes: boolean;
}

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  birth_date: string | null;
  country: string | null;
  city: string | null;
  role: UserRole;
  professional_status: ProfessionalStatus;
  referral_code: string | null;
  referred_by: string | null;
  is_admin: boolean;
  account_status: string | null;
  notification_prefs?: Partial<NotificationPrefs> | null;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

export interface CatalogProduct {
  id: string;
  sku: string | null;
  name: string;
  slug: string;
  description: string | null;
  ingredients: string | null;
  usage_info: string | null;
  category_id: string | null;
  category_name: string | null;
  images: string[] | null;
  badge: string | null;
  is_featured: boolean;
  is_new: boolean;
  stock: number;
  public_price: number;
  effective_price: number;
  is_professional_price: boolean;
}

export interface CartItem {
  product_id: string;
  qty: number;
}

export interface Address {
  id: string;
  user_id: string;
  label: string | null;
  cep: string;
  street: string;
  number: string;
  complement: string | null;
  district: string;
  city: string;
  state: string;
  is_default: boolean;
}

export interface OrderItem {
  order_id: string;
  product_name: string;
  qty: number;
  unit_price: number;
  line_total: number;
}

export interface OrderStatusHistory {
  order_id: string;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  changed_at: string;
}

export interface Order {
  id: string;
  number: string | number;
  user_id: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  price_tier: string | null;
  address: Partial<Address> | null;
  tracking_code: string | null;
  created_at: string;
  order_items?: OrderItem[];
  order_status_history?: OrderStatusHistory[];
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

export type CommissionStatus =
  | 'pendente'
  | 'aprovada'
  | 'disponivel'
  | 'paga'
  | 'estornada';

export type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'telefone' | 'aleatoria';

export interface ReferralSummary {
  total_referrals: number;
  buyers: number;
  commission_pending: number;
  commission_available: number;
  commission_paid: number;
}

export interface DirectReferral {
  first_name: string | null;
  joined_at: string | null;
  has_purchased: boolean;
  orders_count: number;
}

export interface CommissionEntry {
  id?: string;
  created_at: string;
  amount: number;
  percent: number;
  base_amount: number;
  status: CommissionStatus;
  available_at: string | null;
}

export interface CommissionPayout {
  id?: string;
  amount?: number | null;
  status?: string | null;
  pix_key_type?: string | null;
  pix_key?: string | null;
  created_at?: string | null;
  requested_at?: string | null;
  paid_at?: string | null;
}

export type RewardsTier = 'bronze' | 'prata' | 'ouro' | 'diamante';

export type RewardsPillarKey = 'compras' | 'indicacoes' | 'recompras';

export interface RewardsPillar {
  key: RewardsPillarKey;
  label: string;
  value: number;
  target: number;
  percent: number;
}

export interface RewardsProgress {
  campaign_name: string | null;
  period_start: string | null;
  period_end: string | null;
  current_tier: string | null;
  next_tier: string | null;
  overall_percent: number;
  pillars: RewardsPillar[];
}

export interface Achievement {
  id: string;
  name?: string | null;
  title?: string | null;
  description?: string | null;
  criteria?: string | Record<string, unknown> | null;
  criteria_text?: string | null;
  criteria_label?: string | null;
  criterion?: string | null;
  requirement?: string | null;
  metric?: string | null;
  target?: number | null;
  threshold?: number | null;
  icon?: string | null;
  badge_color?: string | null;
  tier?: string | null;
  sort_order?: number | null;
}

export interface UserAchievement {
  id?: string;
  achievement_id: string;
  user_id?: string;
  earned_at?: string | null;
  unlocked_at?: string | null;
  created_at?: string | null;
}

export type RewardDeliveryMode = 'resgate' | 'campanha';

export interface RewardItem {
  id: string;
  name?: string | null;
  title?: string | null;
  description?: string | null;
  image_url?: string | null;
  image?: string | null;
  images?: string[] | null;
  min_tier?: string | null;
  delivery_mode?: RewardDeliveryMode | string | null;
  kind?: string | null;
  stock?: number | null;
  is_active?: boolean | null;
  active?: boolean | null;
}

export interface RewardRedemption {
  id?: string;
  reward_id?: string | null;
  reward_name?: string | null;
  status?: string | null;
  created_at?: string | null;
  requested_at?: string | null;
  updated_at?: string | null;
  rewards?: { name?: string | null; title?: string | null } | null;
}

export interface PublicCampaign {
  id?: string;
  name?: string | null;
  title?: string | null;
  description?: string | null;
  subtitle?: string | null;
  banner_url?: string | null;
  banner?: string | null;
  image_url?: string | null;
  period_start?: string | null;
  period_end?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  start_date?: string | null;
  end_date?: string | null;
}

export interface CampaignHistoryEntry {
  id?: string;
  campaign_id?: string | null;
  campaign_name?: string | null;
  name?: string | null;
  title?: string | null;
  period_start?: string | null;
  period_end?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  final_tier?: string | null;
  tier?: string | null;
  level?: string | null;
  ranking?: number | null;
  rank?: number | null;
  position?: number | null;
  overall_percent?: number | null;
  purchases_total?: number | null;
  total_compras?: number | null;
  compras?: number | null;
  referrals_count?: number | null;
  new_buyers?: number | null;
  buyers?: number | null;
  indicacoes?: number | null;
  repurchases_count?: number | null;
  recompras?: number | null;
  metrics?: Record<string, number> | null;
}

export type CourseLockReason = 'nivel' | 'compra' | 'nivel_ou_compra' | string | null;

export interface CourseSummary {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  cover_url: string | null;
  instructor_name: string | null;
  category: string | null;
  unlocked: boolean;
  lock_reason: CourseLockReason;
  min_tier_name: string | null;
  price: number | null;
  product_id: string | null;
  lessons_total: number;
  lessons_done: number;
}

export interface CourseLesson {
  id: string;
  title: string;
  description?: string | null;
  duration_minutes?: number | null;
  duration_seconds?: number | null;
  duration?: string | number | null;
  video_url: string | null;
  material_url: string | null;
  is_preview: boolean;
  completed?: boolean;
  is_completed?: boolean;
  done?: boolean;
  sort_order?: number | null;
}

export interface CourseModule {
  id: string;
  title: string;
  description?: string | null;
  sort_order?: number | null;
  lessons: CourseLesson[];
}

export interface CourseDetail {
  id: string;
  title: string;
  slug?: string | null;
  subtitle?: string | null;
  description?: string | null;
  cover_url?: string | null;
  instructor_name?: string | null;
  category?: string | null;
  unlocked?: boolean;
  lock_reason?: CourseLockReason;
  min_tier_name?: string | null;
  price?: number | null;
  product_id?: string | null;
  lessons_total?: number;
  lessons_done?: number;
  modules: CourseModule[];
}




