export type Language = 'bn' | 'en';

export interface MediaItem {
  id: number;
  activityId?: number;
  mediaType: 'image' | 'video';
  url: string;
  captionBn: string | null;
  captionEn: string | null;
  sortOrder?: number;
  createdAt?: string;
}

export interface Activity {
  id: number;
  titleBn: string;
  titleEn: string;
  slug: string;
  category: string;
  summaryBn: string;
  descriptionBn: string;
  summaryEn: string;
  descriptionEn: string;
  activityDate: string;
  location: string;
  videoUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
  media: MediaItem[];
}

export interface Member {
  id: number;
  name: string;
  designation: string;
  location: string;
  bio: string | null;
  photoUrl: string | null;
  phone: string | null;
}

export interface BloodDonor {
  id: number;
  name: string;
  bloodGroup: string;
  phone: string;
  location: string;
  photoUrl: string | null;
  lastDonationDate: string | null;
  donationCount: number;
  status?: 'approved' | 'pending';
}

export interface Transaction {
  id: number;
  type: 'income' | 'expense';
  category: string;
  descriptionBn: string;
  descriptionEn: string;
  contributorLabel: string | null;
  amount: number;
  transactionDate: string;
  receiptUrl: string | null;
}

export interface MemberLedgerRow {
  id: number;
  name: string;
  monthlyPledge: number;
  months: Record<string, number>;
  total: number;
}

export interface Announcement {
  id: number;
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
  priority: 'urgent' | 'normal';
  publishedAt: string;
  isPublished: boolean;
}

export interface OrgSettings {
  org_info?: {
    nameBn?: string;
    nameEn?: string;
    typeBn?: string;
    typeEn?: string;
    primaryObjectiveBn?: string;
    primaryObjectiveEn?: string;
    foundingStoryBn?: string;
    foundingStoryEn?: string;
    visionBn?: string;
    visionEn?: string;
    missionBn?: string;
    missionEn?: string;
  };
  homepage_config?: {
    heroBadgeBn?: string;
    heroBadgeEn?: string;
    heroTitleBn?: string;
    heroTitleEn?: string;
    heroSubtitleBn?: string;
    heroSubtitleEn?: string;
    heroImageUrl?: string;
    logoUrl?: string;
    coverBannerUrl?: string;
    showBloodBanner?: boolean;
    showTransparencyPreview?: boolean;
    showAnnouncements?: boolean;
  };
  contact_info?: {
    bkashNumber?: string;
    bkashDisplayBn?: string;
    emergencyPhone?: string;
    secondaryPhone?: string;
    tertiaryPhone?: string;
    contactPhones?: string[];
    email?: string;
    addressBn?: string;
    addressEn?: string;
    facebookUrl?: string;
    youtubeUrl?: string;
    whatsappNumber?: string;
    mapEmbedQuery?: string;
  };
}

export interface OverviewStats {
  totalMembers: number;
  totalBloodDonors: number;
  totalProjectsCompleted: number;
  totalCollected: number;
  totalSpent: number;
  remainingFund: number;
}

export interface OverviewData {
  settings: OrgSettings;
  stats: OverviewStats;
  featuredActivities: Activity[];
  recentActivities: Activity[];
  announcements: Announcement[];
  bloodGroupCounts: Record<string, number>;
  expenseByCategory: Record<string, number>;
}
