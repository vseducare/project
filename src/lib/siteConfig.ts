export const SITE_CONFIG = {
  brandName: 'VS Educare',
  logoImage: '/images/logo.jpg',
  whatsappPhone: process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '918285568840',
  whatsappDisplay: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY || '+91 82855 68840',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'hello@vseducare.in',
  upiId: process.env.NEXT_PUBLIC_UPI_ID || '8285568840@kotakbank',
  upiMerchantName: 'VSEducare',
  paymentQrImage: '/images/payment-qr.jpg',
  liveMeetUrl: process.env.NEXT_PUBLIC_LIVE_MEET_URL || 'https://meet.google.com/new',
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappPhone}?text=${encodeURIComponent(message)}`;
}
