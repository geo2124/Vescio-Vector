export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export type UserRole = string;

export interface RolePermissions {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export interface Role {
  id: string;
  name: string;
  permissions: Record<string, RolePermissions>;
  scope?: 'global' | 'branch' | 'team';
}

export interface UserData {
  uid: string;
  email: string;
  role: UserRole;
  branchId?: string;
  teamIds?: string[];
  name: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  isActive?: boolean;
  customerId?: string;
  photoURL?: string;
  loyaltyPoints?: number;
  currency?: string;
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  gender?: string;
  dob: string;
  ageCategory: string;
  teamId: string;
  height: string;
  weight: string;
  address: string;
  primaryPhone: string;
  secondaryPhone: string;
  school: string;
  branchId: string;
  email: string;
  uid: string;
  isArchived?: boolean;
  accountBalance?: number;
  monthlyFeeEnabled?: boolean;
  monthlyFeeAmount?: number;
}

export interface WhatsAppGroup {
  id: string;
  name: string;
  link: string;
  description: string;
  createdAt: string;
  linkedBranches?: string[];
  linkedTeams?: string[];
  uid: string;
}

export interface AcademyTransaction {
  id: string;
  playerId: string;
  type: 'payment' | 'monthly_fee' | 'adjustment' | 'merch_purchase' | 'walk_in' | 'refund';
  amount: number;
  month?: number;
  year?: number;
  date: string;
  referenceId?: string;
  description: string;
  uid: string;
  timestamp: any;
}

export const COUNTRIES = [
  { name: 'Lebanon', flag: '🇱🇧', code: 'LB' },
  { name: 'United States', flag: '🇺🇸', code: 'US' },
  { name: 'United Kingdom', flag: '🇬🇧', code: 'GB' },
  { name: 'France', flag: '🇫🇷', code: 'FR' },
  { name: 'Germany', flag: '🇩🇪', code: 'DE' },
  { name: 'Italy', flag: '🇮🇹', code: 'IT' },
  { name: 'Spain', flag: '🇪🇸', code: 'ES' },
  { name: 'Canada', flag: '🇨🇦', code: 'CA' },
  { name: 'Australia', flag: '🇦🇺', code: 'AU' },
  { name: 'Brazil', flag: '🇧🇷', code: 'BR' },
  { name: 'Japan', flag: '🇯🇵', code: 'JP' },
  { name: 'China', flag: '🇨🇳', code: 'CN' },
  { name: 'India', flag: '🇮🇳', code: 'IN' },
  { name: 'Russia', flag: '🇷🇺', code: 'RU' },
  { name: 'South Africa', flag: '🇿🇦', code: 'ZA' },
  { name: 'United Arab Emirates', flag: '🇦🇪', code: 'AE' },
  { name: 'Saudi Arabia', flag: '🇸🇦', code: 'SA' },
  { name: 'Jordan', flag: '🇯🇴', code: 'JO' },
  { name: 'Egypt', flag: '🇪🇬', code: 'EG' },
  { name: 'Turkey', flag: '🇹🇷', code: 'TR' },
  { name: 'Greece', flag: '🇬🇷', code: 'GR' },
  { name: 'Cyprus', flag: '🇨🇾', code: 'CY' },
  { name: 'Syria', flag: '🇸🇾', code: 'SY' },
  { name: 'Iraq', flag: '🇮🇶', code: 'IQ' },
  { name: 'Kuwait', flag: '🇰🇼', code: 'KW' },
  { name: 'Qatar', flag: '🇶🇦', code: 'QA' },
  { name: 'Oman', flag: '🇴🇲', code: 'OM' },
];

export interface PracticePlanSection {
  title: string;
  content: string;
  drawings?: any[];
}

export interface PracticePlanFeedback {
  id: string;
  reviewerId: string;
  comment: string;
  linkedFiles?: string[];
  createdAt: string;
  statusChangedTo: 'approved' | 'returned' | 'rejected' | 'under_review';
}

export interface AcademyPracticePlan {
  id: string;
  coachId: string;
  teamId: string;
  sessionDate: string;
  objective: string;
  duration: number;
  sections: PracticePlanSection[];
  notes: string;
  attachments?: string[];
  tags?: string[];
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'returned' | 'rejected';
  feedback: PracticePlanFeedback[];
  createdAt: string;
  updatedAt: string;
  uid: string;
  customerId?: string;
}

export interface Coach {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  type: string;
  feePerSession: number;
  branchId?: string;
  address?: string;
  uid: string;
}
