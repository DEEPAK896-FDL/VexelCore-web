export interface SampleMessage {
  id: string;
  label: string;
  text: string;
}

export const SAMPLE_MESSAGES: SampleMessage[] = [
  {
    id: 'kyc',
    label: 'KYC lure',
    text: 'Dear customer, your bank KYC is pending and your account will be suspended today. Update PAN immediately at https://bit.ly/sbi-kyc-verify-now to avoid freeze.',
  },
  {
    id: 'challan',
    label: 'e-Challan APK',
    text: 'Traffic Police Notice: Pending e-Challan of Rs 1,500 on your vehicle. Download the official mParivahan_challan.apk from http://103.42.88.14/mParivahan_challan.apk and pay within 2 hours.',
  },
  {
    id: 'electricity',
    label: 'Electricity cut-off',
    text: 'URGENT: Your electricity meter will be disconnected tonight at 9:30 PM due to unpaid bill. Call officer immediately and share OTP to confirm Rs 12 verification.',
  },
  {
    id: 'ussd',
    label: 'Delivery USSD *21*',
    text: 'IndiaPost: Your parcel could not be delivered due to incomplete address. To reschedule delivery, dial *21*9876543210# from your registered number.',
  },
  {
    id: 'benign',
    label: 'Genuine bank alert',
    text: 'HDFC Bank: Rs 1,450.00 debited from A/c **4821 on 15-Dec via UPI to Swiggy. Avl Bal: Rs 34,210.50. Do not share OTP with anyone. If not done by you, call 18002586161.',
  },
];

export const SAMPLE_URLS = [
  { label: 'APK payload', url: 'http://103.42.88.14/mParivahan_challan.apk' },
  { label: 'URL shortener', url: 'https://bit.ly/hdfc-kyc-update' },
  { label: 'Punycode lookalike', url: 'https://xn--sbi-kyc-verify-7k1a.com/login' },
  { label: 'Official bank site', url: 'https://www.hdfcbank.com/' },
];
