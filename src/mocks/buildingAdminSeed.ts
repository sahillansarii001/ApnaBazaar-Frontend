import type {
  BuildingAnnouncement,
  BuildingFloor,
  CoordinationWindow,
  ResidentRequest,
} from '@/types/domain';

export const buildingFloorsSeed: BuildingFloor[] = [
  {
    id: 'floor-0',
    name: 'Ground Floor',
    flats: [
      {
        id: 'flat-001',
        flatNumber: 'Flat 001',
        residentName: 'Suresh Menon',
        occupancyText: 'Suresh Menon • Occupied',
        status: 'Verified',
      },
      {
        id: 'flat-002',
        flatNumber: 'Flat 002',
        residentName: 'Unassigned',
        occupancyText: 'No resident assigned',
        status: 'Vacant',
      },
    ],
  },
  {
    id: 'floor-1',
    name: 'First Floor',
    flats: [
      {
        id: 'flat-101',
        flatNumber: 'Flat 101',
        residentName: 'Sahil Verma',
        occupancyText: 'Sahil Verma • Occupied',
        status: 'Verified',
      },
      {
        id: 'flat-102',
        flatNumber: 'Flat 102',
        residentName: 'Priya Nair',
        occupancyText: 'Priya Nair • Occupied',
        status: 'Verified',
      },
    ],
  },
  {
    id: 'floor-2',
    name: 'Second Floor',
    flats: [
      {
        id: 'flat-201',
        flatNumber: 'Flat 201',
        residentName: 'Ananya Rao',
        occupancyText: 'Ananya Rao • Occupied',
        status: 'Verified',
      },
      {
        id: 'flat-203',
        flatNumber: 'Flat 203',
        residentName: 'Kavita Joshi',
        occupancyText: 'Kavita Joshi • Requested today',
        status: 'Pending',
      },
    ],
  },
];

export const residentRequestsSeed: ResidentRequest[] = [
  {
    id: 'res-1',
    initials: 'KJ',
    fullName: 'Kavita Joshi',
    flatInfo: 'Flat 203 • Second Floor',
    maskedPhone: '+91 98452 ••710',
    documentNote: 'Rental Agreement Attached',
    status: 'pending',
  },
  {
    id: 'res-2',
    initials: 'AM',
    fullName: 'Anil Malhotra',
    flatInfo: 'Flat 304 • Third Floor',
    maskedPhone: '+91 99160 ••284',
    documentNote: 'Requested 08 Dec',
    status: 'pending',
  },
  {
    id: 'res-3',
    initials: 'SV',
    fullName: 'Sahil Verma',
    flatInfo: 'Flat 101 • +91 98450 ••345',
    maskedPhone: '+91 98450 ••345',
    documentNote: 'Owner Verified',
    status: 'verified',
  },
];

export const coordinationWindowsSeed: CoordinationWindow[] = [
  {
    id: 'win-morning',
    title: 'Morning: 9 AM – 11 AM',
    bookedCount: 8,
    capacityCount: 15,
    status: 'Active',
  },
  {
    id: 'win-evening',
    title: 'Evening: 6 PM – 8 PM',
    bookedCount: 6,
    capacityCount: 15,
    status: 'Open',
  },
];

export const floorDeliveryOverviewSeed = [
  { flatNumber: 'Flat 101', status: 'Out for Delivery' as const },
  { flatNumber: 'Flat 102', status: 'Delivered' as const },
  { flatNumber: 'Flat 103', status: 'Pending' as const },
];

export const announcementsSeed: BuildingAnnouncement[] = [
  {
    id: 'ann-1',
    category: 'Delivery Schedule',
    timestampLabel: 'Today, 8:30 AM',
    title: 'Morning Grocery Window Active (9 AM – 11 AM)',
    body: 'All Apna बाजार delivery partners will enter via Gate 1 during the morning slot. Please keep intercoms reachable.',
    recipientCount: 41,
  },
  {
    id: 'ann-2',
    category: 'Maintenance',
    timestampLabel: '07 Dec 2026',
    title: 'Service Lift Maintenance (2 PM – 4 PM)',
    body: 'Bulk grocery crates will be held at the lobby desk during lift maintenance. Residents may collect from security.',
    recipientCount: 41,
  },
  {
    id: 'ann-3',
    category: 'Apna बाजार Update',
    timestampLabel: '04 Dec 2026',
    title: 'Group Deals Now Live for Green Heights',
    body: 'Combine rice, atta, and oil orders with neighbours to unlock wholesale discounts from Sharma Grocery.',
    recipientCount: 41,
  },
];
