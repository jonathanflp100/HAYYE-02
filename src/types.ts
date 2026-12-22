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

