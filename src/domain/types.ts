export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Data & AI'
  | 'Math & Science'
  | 'Languages'
  | 'Career Prep';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type TransactionType =
  | 'initial_grant'
  | 'booking_debit'
  | 'cancellation_refund'
  | 'mentor_earning';

export interface Member {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  headline: string;
  startingCreditGrant: number;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  difficulty: DifficultyLevel;
  durationMinutes: SessionDuration;
  creditCost: number;
  ratingAverage: number;
  ratingCount: number;
  createdAt: number;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: number;
  endTime: number;
  bookedByBookingId: string | null;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  creditAmount: number;
  status: BookingStatus;
  createdAt: number;
  cancelledAt: number | null;
  completedAt: number | null;
  refundAmount: number | null;
  rating: number | null;
  ratedAt: number | null;
}

export interface Transaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number;
  description: string;
  relatedBookingId: string | null;
  relatedOfferId: string | null;
  createdAt: number;
}

export interface AppState {
  schemaVersion: number;
  activeMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  slots: TimeSlot[];
  bookings: Booking[];
  transactions: Transaction[];
  nextSequence: number;
}

export interface EngineResult<T = AppState> {
  ok: boolean;
  state: AppState;
  message: string;
  data?: T;
}

export interface CreateOfferInput {
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  difficulty: DifficultyLevel;
  durationMinutes: SessionDuration;
  creditCost: number;
  slotStartTimes: number[];
}
