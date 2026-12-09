const rawWhatsapp = process.env.NEXT_PUBLIC_SITE_WHATSAPP || '6281260000000';
const cleanWhatsapp = rawWhatsapp.replace(/\D/g, '').replace(/^0/, '62');

export const SITE_INFO = {
  brandName: process.env.NEXT_PUBLIC_SITE_NAME || 'KatalogWA',
  legalEntity: process.env.NEXT_PUBLIC_SITE_LEGAL_ENTITY || 'KatalogWA Digital UMKM',
  domain: process.env.NEXT_PUBLIC_APP_URL || 'https://katalog-wa.my.id',
  supportEmail: process.env.NEXT_PUBLIC_SITE_EMAIL || 'support@katalog-wa.my.id',
  phoneDisplay: process.env.NEXT_PUBLIC_SITE_PHONE_DISPLAY || '+62 812-6000-0000',
  whatsappNumber: cleanWhatsapp,
  address:
    process.env.NEXT_PUBLIC_SITE_ADDRESS ||
    'Jl. Setia Budi No. 88, Kel. Tanjung Rejo, Kec. Medan Sunggal, Kota Medan, Sumatera Utara 20122',
  operationalHours:
    process.env.NEXT_PUBLIC_SITE_OPERATIONAL_HOURS || 'Senin – Sabtu, 09.00 – 18.00 WIB',
};