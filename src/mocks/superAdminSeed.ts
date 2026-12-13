import type {
  PendingVendorApplication,
  PlatformCustomer,
  PlatformOrderRecord,
} from '@/types/domain';

export const platformCustomersSeed: PlatformCustomer[] = [
  {
    id: 'cust-1',
    initials: 'SV',
    fullName: 'Sahil Verma',
    maskedPhone: '+91 98450 ••345 • Joined Mar 2026',
    joinedMonth: 'Mar 2026',
    ordersCount: 42,
    totalSpentText: '42 orders • ₹28,450 spent',
    zone: 'Indiranagar',
    status: 'active',
    isNewToday: true,
  },
  {
    id: 'cust-2',
    initials: 'PN',
    fullName: 'Priya Nair',
    maskedPhone: '+91 98801 ••912 • Joined May 2026',
    joinedMonth: 'May 2026',
    ordersCount: 19,
    totalSpentText: '19 orders • ₹11,280 spent',
    zone: 'Green Park',
    status: 'active',
  },
  {
    id: 'cust-3',
    initials: 'AK',
    fullName: 'Arjun Kulkarni',
    maskedPhone: '+91 97412 ••508 • Joined Jan 2026',
    joinedMonth: 'Jan 2026',
    ordersCount: 6,
    totalSpentText: '6 orders • Repeated COD abuse',
    zone: 'Domlur',
    status: 'blocked',
  },
];

export const pendingVendorApplicationsSeed: PendingVendorApplication[] = [
  {
    id: 'app-vnd-0942',
    applicationCode: 'APP-VND-0942',
    shopName: 'Anand Super Mart',
    ownerName: 'Rakesh Anand',
    submittedDate: '08 Dec 2026',
    address: '80 Feet Rd, Koramangala 4th Block',
    maskedPhone: '+91 99001 ••421',
    categories: 'Grains, Dairy, Household',
    imageKey: 'sharmaGrocery',
    status: 'pending',
    documents: [
      {
        id: 'doc-1',
        title: 'FSSAI Food Licence',
        referenceNumber: '1122633••00418',
        icon: 'description',
      },
      {
        id: 'doc-2',
        title: 'GST Registration Certificate',
        referenceNumber: '29AABCA••92F1Z5',
        icon: 'receipt',
      },
      {
        id: 'doc-3',
        title: 'Owner Identity (PAN Card)',
        referenceNumber: 'ABCPS••12K',
        icon: 'badge',
      },
    ],
  },
];

export const platformOrdersSeed: PlatformOrderRecord[] = [
  {
    id: 'po-8492',
    orderNumber: '#AB-8492',
    customerName: 'Sahil Verma',
    shopSummary: 'Sharma Grocery • Group Deal',
    amount: 352,
    paymentLabel: 'Paid (UPI)',
    status: 'Out for Delivery',
    metaLine: '09 Dec, 10:14 AM • Partner: Vikram S.',
  },
  {
    id: 'po-8498',
    orderNumber: '#AB-8498',
    customerName: 'Meera Krishnan',
    shopSummary: 'Lakshmi Kirana + Fresh Mart',
    amount: 1140,
    paymentLabel: 'Paid (Card)',
    status: 'Preparing',
    metaLine: '09 Dec, 10:08 AM • Multi-Shop',
  },
  {
    id: 'po-8481',
    orderNumber: '#AB-8481',
    customerName: 'Rohit Deshmukh',
    shopSummary: 'Nandini Dairy Booth',
    amount: 280,
    paymentLabel: 'Refunded',
    status: 'Cancelled',
    metaLine: '09 Dec, 09:22 AM • Out of stock',
  },
];

export const platformGmvBarsSeed = [
  { label: '8AM', heightPercent: 45, color: '#176B45' },
  { label: '10AM', heightPercent: 62, color: '#176B45' },
  { label: '12PM', heightPercent: 78, color: '#2E9D63' },
  { label: '2PM', heightPercent: 58, color: '#176B45' },
  { label: '4PM', heightPercent: 88, color: '#FF9F43' },
  { label: '6PM', heightPercent: 95, color: '#176B45' },
];

export const topPerformingShopsSeed = [
  {
    id: 'top-1',
    rankTitle: '1. Sharma Grocery',
    meta: 'Indiranagar • 842 orders • 4.8 ★',
    revenueText: '₹4,12,800',
  },
  {
    id: 'top-2',
    rankTitle: '2. Lakshmi Kirana',
    meta: 'Domlur • 690 orders • 4.7 ★',
    revenueText: '₹3,48,200',
  },
  {
    id: 'top-3',
    rankTitle: '3. Fresh Mart Organics',
    meta: 'Koramangala • 540 orders • 4.9 ★',
    revenueText: '₹2,95,600',
  },
];
