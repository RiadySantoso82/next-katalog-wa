export interface StorePublic {
  id: number;
  name: string;
  slug: string;
  whatsappNumber: string;
  description: string;
  logoUrl: string | null;
  qrisUrl?: string | null;
  bankInfo?: string | null;
  address: string;
  openingHours: string;
  isOpen: number;
  isPro: boolean;
}

export interface ProductVariant {
  name: string;
  price: number;
}

export interface ProductPublic {
  id: number;
  name: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  variants: ProductVariant[] | null;
  image_url: string | null;
  is_available: number;
}

export interface CartItem {
  cartKey: string;
  productId: number;
  name: string;
  variantName: string | null;
  unitPrice: number;
  qty: number;
  subtotal: number;
}

export type OrderType = 'PICKUP' | 'DELIVERY';
export type PaymentMethod = 'TRANSFER' | 'QRIS' | 'COD';