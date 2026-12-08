import { StoreSettingsData } from '@/components/StoreSettingsModal';

export interface StoreInfo extends StoreSettingsData {
  planType: string;
  planExpiresAt: string | null;
}

export interface ProductItem {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  image_file_id: string | null;
  is_available: number;
}