export type Department =
  | 'Matemáticas'
  | 'Física'
  | 'Computación'
  | 'Química e Ing.';

export type Modality =
  | 'Presencial Beauchef'
  | 'Biblioteca Central'
  | 'Remoto';

export type NavTab = 'explorar' | 'clases' | 'ofrecer' | 'avalanche';

export type EscrowStatus =
  | 'locked'
  | 'student_confirmed'
  | 'tutor_confirmed'
  | 'released'
  | 'refunded';

export type ChainEventName =
  | 'SessionBooked'
  | 'StudentConfirmed'
  | 'TutorConfirmed'
  | 'TokensReleased'
  | 'EscrowRefunded'
  | 'OfferPublished';

export interface TutorOffer {
  id: string;
  courseCode: string;
  courseName: string;
  department: Department;
  tutorName: string;
  tutorMajor: string;
  tutorAvatar?: string;
  tutorInitials: string;
  rating: number;
  completedSessions: number;
  rateBch: number;
  durationMinutes: number;
  modality: Modality;
  locationDetail: string;
  availableSlots: string[];
  summary: string;
  isOwnOffer?: boolean;
}

export interface TutoringSession {
  id: string;
  offerId: string;
  courseCode: string;
  courseName: string;
  department: Department;
  counterpartyName: string;
  counterpartyMajor: string;
  role: 'student' | 'tutor';
  scheduledSlot: string;
  modality: Modality;
  locationDetail: string;
  amountBch: number;
  studentConfirmed: boolean;
  tutorConfirmed: boolean;
  status: EscrowStatus;
  contractAddress: string;
  txHash: string;
  createdAt: string;
  releasedAt?: string;
}

export interface ChainEvent {
  id: string;
  txHash: string;
  blockNumber: number;
  timestamp: string;
  eventName: ChainEventName;
  actor: string;
  summary: string;
  amountBch?: number;
  gasAvax: string;
  sessionId?: string;
}

export interface WalletProfile {
  studentName: string;
  studentEmail: string;
  studentMajor: string;
  avatarUrl: string;
  address: string;
  availableBch: number;
  escrowedBch: number;
  totalEarnedBch: number;
  totalHoursSwapped: number;
}

export interface AppState {
  wallet: WalletProfile;
  offers: TutorOffer[];
  sessions: TutoringSession[];
  events: ChainEvent[];
  nextBlockNumber: number;
}

export interface PublishOfferInput {
  courseCode: string;
  courseName: string;
  department: Department;
  rateBch: number;
  durationMinutes: number;
  modality: Modality;
  locationDetail: string;
  availableSlots: string[];
  summary: string;
}
