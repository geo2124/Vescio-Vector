export type Coach = { id: string; firstName: string; lastName: string; role: 'Head Coach' | 'Assistant Coach' | string; feePerSession: number; phone: string; email: string; level: string; experience: string; cvUrl?: string; idUrl?: string; previousAcademies?: { name: string; role?: string; years?: string; }[]; uid: string; isArchived?: boolean; photoUrl?: string; passwordChanged?: boolean; };
export type Team = { id: string; name: string; ageCategory: string; headCoachId: string; assistantCoachId: string; branchIds: string[]; primaryBranchId: string; branchId?: string; genderFilter?: 'boys' | 'girls' | 'mixed' | string; playerIds: string[]; managerId: string; uid: string; isArchived?: boolean; };
export type Player = { id: string; firstName: string; lastName: string; gender?: 'male' | 'female' | string; dob: string; ageCategory: string; teamId: string; height: string; weight: string; address: string; primaryPhone: string; secondaryPhone: string; school: string; branchId: string; email: string; uid: string; isArchived?: boolean; accountBalance?: number; monthlyFeeEnabled?: boolean; monthlyFeeAmount?: number; photoUrl?: string; medicalConditions?: string; emergencyContact?: string; emergencyPhone?: string; documentUrls?: string[]; };
export type ClassSession = { id: string; teamId: string; date: string; startTime: string; endTime: string; coachIds: string[]; uid: string; type: 'training' | 'game' | 'seminar' | 'meeting'; coachAttendance?: { coachId: string; checkInTime: string; status: 'on time' | 'late'; delayMinutes?: number }[]; branchId?: string; seriesId?: string; opponentTeam?: string; title?: string; location?: string; description?: string; link?: string; participants?: string[]; };
export type Attendance = { id: string; classId: string; playerId: string; status: 'present' | 'absent' | 'excused' | 'did not attend'; uid: string; isForced?: boolean; };
export type Payment = { id: string; playerId: string; type: 'monthly' | 'walk-in'; amount: number; date: string; sessionsIncluded: number; monthsToPay?: number; uid: string; status?: string; isArchived?: boolean; };
export type Supplier = { id: string; firstName: string; lastName: string; phone: string; address: string; uid: string; itemTypes?: string[]; isArchived?: boolean; };
export type Merchandise = { id: string; name: string; type: string; price: number; wholesalePrice: number; supplierId: string; uid: string; inventory?: any; imageUrl?: string; category?: string; stock?: number; trackInventory?: boolean; isArchived?: boolean; };
export type MerchOrder = { 
  id: string; 
  playerId: string; 
  items?: any[]; 
  merchandiseId?: string; 
  size?: string; 
  status: 'paid' | 'pending' | 'partially paid' | 'ordered'; 
  amountPaid?: number; 
  printing?: boolean; 
  printingFees?: number; 
  printingDetails?: string; 
  jerseyNumber?: string; 
  totalAmount?: number; 
  delivered: boolean; 
  date: string; 
  uid: string; 
  color?: string; 
  quantity?: number; 
  isArchived?: boolean; 
  createdAt?: any;
  price?: number; // legacy
};
export type AppNotification = { id: string; customerId: string; userId?: string; role?: string; title: string; message: string; read: boolean; type: 'stock' | 'plan' | 'payment' | 'general'; date: string; uid: string; link?: string; };
export type AutomationRule = {
  id: string;
  ruleId: string;
  trigger: 'on_login' | 'on_action' | 'periodic';
  condition: string;
  action: 'show_banner' | 'lock_app' | 'log_event' | 'trigger_notification' | 'flag_academy';
  active: boolean;
  message?: string;
  priority?: number;
};
export type BAMInvoice = { id: string; customerId: string; amount: number; date: string; dueDate: string; status: 'paid' | 'unpaid' | 'overdue'; uid: string; };
export type BranchCourt = { id?: string; name: string; address?: string; mapLink?: string; googleMapLink?: string; contactPerson?: string; phone?: string; managerId?: string; };
export type Branch = { id: string; name: string; city: string; address: string; contactPerson?: string; googleMapLink?: string; mapLink?: string; phone: string; managerId: string; schedule: { day: string; startTime: string; endTime: string }[]; courts?: BranchCourt[]; uid: string; isArchived?: boolean; };
export type Staff = { id: string; firstName: string; lastName: string; dob: string; phone: string; email: string; role: string; roles?: string[]; branchId?: string; branchIds?: string[]; uid: string; isArchived?: boolean; };
export type AcademyEvent = { id: string; title: string; description: string; type: string; date: string; endDate?: string; time: string; location: string; teamIds?: string[]; branchIds?: string[]; staffIds?: string[]; coachIds?: string[]; fees?: number; discountRange?: string; isPaid: boolean; attendanceEnabled: boolean; customFields?: any[]; uid: string; whatsappLink?: string; };
export type AcademyGame = { id: string; teamId: string; opponentTeam: string; date: string; time: string; location: string; result?: string; uid: string; gameType: string; tournamentName?: string; leagueName?: string; status: string; coachAttendance?: { coachId: string; checkInTime: string; status: 'on time' | 'late'; delayMinutes?: number }[]; score?: { our: number; opponent: number }; report?: string; parentsApproved?: boolean; };
export type AcademyMeeting = { id: string; title: string; date: string; time: string; link: string; participants: string[]; uid: string; };
export type AcademySeminar = { 
  id: string; 
  title: string; 
  date: string; 
  time: string; 
  location: string; 
  description: string; 
  uid: string; 
  coachIds?: string[];
  coachAttendance?: { coachId: string; checkInTime: string; status: 'on time' | 'late'; delayMinutes?: number }[];
};

export type AcademyExpense = {
  id: string;
  title: string;
  category: 'facility' | 'equipment' | 'marketing' | 'coach_payment' | 'operations' | 'other';
  amount: number;
  date: string;
  branchId: string;
  teamId?: string;
  coachId?: string;
  description?: string;
  uid: string;
  timestamp?: any;
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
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
