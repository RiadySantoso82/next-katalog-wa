export interface StorePublic {
  id: number;
  name: string;
  slug: string;
  whatsappNumber: string;
  description: string;
  logoUrl: string | null;
  address: string;
  openingHours: string;
  isOpen: number;
}

export interface ProductPublic {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: number;
}

export interface CartItem extends ProductPublic {
  qty: number;
  subtotal: number;
}

export type OrderType = 'PICKUP' | 'DELIVERY';
export type PaymentMethod = 'TRANSFER' | 'QRIS' | 'COD';