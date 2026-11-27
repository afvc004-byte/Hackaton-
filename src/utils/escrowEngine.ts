import type {
  AppState,
  ChainEvent,
  Department,
  PublishOfferInput,
  TutorOffer,
  TutoringSession,
} from '../types/swap';

export const ESCROW_CONTRACT_ADDRESS = '0x94B2...F81A';
export const ESCROW_CONTRACT_FULL = '0x94B2e8a0C3D7119bF0481e90A2c15d82714EF81A';

function roundBch(value: number): number {
  return Math.round(value * 100) / 100;
}

export function generateMockTxHash(seed: string, blockNumber: number): string {
  let hash = 2166136261;
  const input = `${seed}:${blockNumber}`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const partA = (hash >>> 0).toString(16).padStart(8, '0');
  const partB = (Math.imul(hash ^ 0x9e3779b9, 2654435761) >>> 0)
    .toString(16)
    .padStart(8, '0');
  return `0x${partA}${partB}...${partA.slice(0, 4)}`;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  state: AppState;
  createdSession?: TutoringSession;
}

export function filterOffers(
  offers: TutorOffer[],
  department: Department | 'Todos',
  searchQuery: string,
): TutorOffer[] {
  const query = searchQuery.trim().toLowerCase();
  return offers.filter((offer) => {
    const matchesDepartment =
      department === 'Todos' || offer.department === department;
    if (!matchesDepartment) return false;
    if (!query) return true;
    const haystack = [
      offer.courseCode,
      offer.courseName,
      offer.tutorName,
      offer.department,
      offer.summary,
      offer.modality,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
}

export function bookSession(
  state: AppState,
  offer: TutorOffer,
  selectedSlot: string,
  timestampLabel = 'Hace un momento',
): ActionResult {
  if (!selectedSlot.trim()) {
    return {
      ok: false,
      error: 'Selecciona un horario disponible antes de reservar.',
      state,
    };
  }

  if (offer.isOwnOffer) {
    return {
      ok: false,
      error: 'No puedes reservar tu propia oferta de tutoría.',
      state,
    };
  }

  if (state.wallet.availableBch < offer.rateBch) {
    return {
      ok: false,
      error: `Saldo insuficiente. Necesitas ${offer.rateBch.toFixed(1)} BCH y tienes ${state.wallet.availableBch.toFixed(1)} BCH disponibles.`,
      state,
    };
  }

  const blockNumber = state.nextBlockNumber;
  const sessionId = `SES-${String(state.sessions.length + 101)}`;
  const txHash = generateMockTxHash(sessionId, blockNumber);

  const newSession: TutoringSession = {
    id: sessionId,
    offerId: offer.id,
    courseCode: offer.courseCode,
    courseName: offer.courseName,
    department: offer.department,
    counterpartyName: offer.tutorName,
    counterpartyMajor: offer.tutorMajor,
    role: 'student',
    scheduledSlot: selectedSlot,
    modality: offer.modality,
    locationDetail: offer.locationDetail,
    amountBch: offer.rateBch,
    studentConfirmed: false,
    tutorConfirmed: false,
    status: 'locked',
    contractAddress: ESCROW_CONTRACT_ADDRESS,
    txHash,
    createdAt: timestampLabel,
  };

  const bookedEvent: ChainEvent = {
    id: `EVT-${blockNumber}`,
    txHash,
    blockNumber,
    timestamp: timestampLabel,
    eventName: 'SessionBooked',
    actor: state.wallet.studentName,
    summary: `Bloquea ${offer.rateBch.toFixed(1)} BCH en escrow para ${offer.courseCode} con ${offer.tutorName}`,
    amountBch: offer.rateBch,
    gasAvax: '0.00042 AVAX',
    sessionId,
  };

  const nextState: AppState = {
    ...state,
    wallet: {
      ...state.wallet,
      availableBch: roundBch(state.wallet.availableBch - offer.rateBch),
      escrowedBch: roundBch(state.wallet.escrowedBch + offer.rateBch),
    },
    sessions: [newSession, ...state.sessions],
    events: [bookedEvent, ...state.events],
    nextBlockNumber: blockNumber + 1,
  };

  return {
    ok: true,
    state: nextState,
    createdSession: newSession,
  };
}

export function confirmSession(
  state: AppState,
  sessionId: string,
  side: 'student' | 'tutor',
  timestampLabel = 'Hace un momento',
): ActionResult {
  const target = state.sessions.find((s) => s.id === sessionId);
  if (!target) {
    return { ok: false, error: 'Sesión no encontrada.', state };
  }

  if (target.status === 'released' || target.status === 'refunded') {
    return {
      ok: false,
      error: 'Esta sesión ya fue liquidada en el smart contract.',
      state,
    };
  }

  if (side === 'student' && target.studentConfirmed) {
    return { ok: false, error: 'La parte estudiante ya confirmó.', state };
  }
  if (side === 'tutor' && target.tutorConfirmed) {
    return { ok: false, error: 'La parte tutora ya confirmó.', state };
  }

  const nextStudentConfirmed =
    side === 'student' ? true : target.studentConfirmed;
  const nextTutorConfirmed = side === 'tutor' ? true : target.tutorConfirmed;
  const bothConfirmed = nextStudentConfirmed && nextTutorConfirmed;

  const blockConfirm = state.nextBlockNumber;
  const confirmTxHash = generateMockTxHash(`${sessionId}:${side}`, blockConfirm);

  const actorName =
    side === 'student'
      ? target.role === 'student'
        ? state.wallet.studentName
        : target.counterpartyName
      : target.role === 'tutor'
        ? state.wallet.studentName
        : target.counterpartyName;

  const confirmEvent: ChainEvent = {
    id: `EVT-${blockConfirm}`,
    txHash: confirmTxHash,
    blockNumber: blockConfirm,
    timestamp: timestampLabel,
    eventName: side === 'student' ? 'StudentConfirmed' : 'TutorConfirmed',
    actor: actorName,
    summary:
      side === 'student'
        ? `Estudiante confirma asistencia en ${target.courseCode}`
        : `Tutor confirma realización de ${target.courseCode}`,
    gasAvax: '0.00031 AVAX',
    sessionId,
  };

  const newEvents: ChainEvent[] = [confirmEvent];
  let nextBlock = blockConfirm + 1;
  let nextWallet = { ...state.wallet };

  if (bothConfirmed) {
    const releaseTxHash = generateMockTxHash(`${sessionId}:release`, nextBlock);
    const releaseEvent: ChainEvent = {
      id: `EVT-${nextBlock}`,
      txHash: releaseTxHash,
      blockNumber: nextBlock,
      timestamp: timestampLabel,
      eventName: 'TokensReleased',
      actor: 'BeauchefEscrow.sol',
      summary: `Doble firma (2/2) verificada: libera ${target.amountBch.toFixed(1)} BCH al tutor`,
      amountBch: target.amountBch,
      gasAvax: '0.00038 AVAX',
      sessionId,
    };
    newEvents.unshift(releaseEvent);
    nextBlock += 1;

    if (target.role === 'student') {
      // User was the student: tokens leave campus escrow and go to the counterparty tutor
      nextWallet = {
        ...nextWallet,
        escrowedBch: roundBch(
          Math.max(0, nextWallet.escrowedBch - target.amountBch),
        ),
        totalHoursSwapped: roundBch(
          nextWallet.totalHoursSwapped + target.amountBch,
        ),
      };
    } else {
      // User was the tutor: user receives the unlocked BCH into availableBch
      nextWallet = {
        ...nextWallet,
        availableBch: roundBch(nextWallet.availableBch + target.amountBch),
        totalEarnedBch: roundBch(nextWallet.totalEarnedBch + target.amountBch),
        totalHoursSwapped: roundBch(
          nextWallet.totalHoursSwapped + target.amountBch,
        ),
      };
    }
  }

  const nextStatus = bothConfirmed
    ? 'released'
    : nextStudentConfirmed
      ? 'student_confirmed'
      : 'tutor_confirmed';

  const updatedSession: TutoringSession = {
    ...target,
    studentConfirmed: nextStudentConfirmed,
    tutorConfirmed: nextTutorConfirmed,
    status: nextStatus,
    releasedAt: bothConfirmed ? timestampLabel : undefined,
  };

  return {
    ok: true,
    state: {
      ...state,
      wallet: nextWallet,
      sessions: state.sessions.map((s) =>
        s.id === sessionId ? updatedSession : s,
      ),
      events: [...newEvents, ...state.events],
      nextBlockNumber: nextBlock,
    },
    createdSession: updatedSession,
  };
}

export function refundSession(
  state: AppState,
  sessionId: string,
  timestampLabel = 'Hace un momento',
): ActionResult {
  const target = state.sessions.find((s) => s.id === sessionId);
  if (!target) {
    return { ok: false, error: 'Sesión no encontrada.', state };
  }

  if (target.status === 'released' || target.status === 'refunded') {
    return {
      ok: false,
      error: 'No se puede reembolsar una sesión ya cerrada.',
      state,
    };
  }

  const blockNumber = state.nextBlockNumber;
  const txHash = generateMockTxHash(`${sessionId}:refund`, blockNumber);

  const refundEvent: ChainEvent = {
    id: `EVT-${blockNumber}`,
    txHash,
    blockNumber,
    timestamp: timestampLabel,
    eventName: 'EscrowRefunded',
    actor: 'BeauchefEscrow.sol',
    summary: `Reembolsa ${target.amountBch.toFixed(1)} BCH al estudiante por cancelación de ${target.courseCode}`,
    amountBch: target.amountBch,
    gasAvax: '0.00035 AVAX',
    sessionId,
  };

  const nextWallet =
    target.role === 'student'
      ? {
          ...state.wallet,
          availableBch: roundBch(state.wallet.availableBch + target.amountBch),
          escrowedBch: roundBch(
            Math.max(0, state.wallet.escrowedBch - target.amountBch),
          ),
        }
      : state.wallet;

  return {
    ok: true,
    state: {
      ...state,
      wallet: nextWallet,
      sessions: state.sessions.map((s) =>
        s.id === sessionId ? { ...s, status: 'refunded' } : s,
      ),
      events: [refundEvent, ...state.events],
      nextBlockNumber: blockNumber + 1,
    },
  };
}

export function publishOffer(
  state: AppState,
  input: PublishOfferInput,
  timestampLabel = 'Hace un momento',
): { ok: boolean; error?: string; state: AppState; offer?: TutorOffer } {
  const courseCode = input.courseCode.trim().toUpperCase();
  const courseName = input.courseName.trim();
  const summary = input.summary.trim();
  const locationDetail = input.locationDetail.trim() || 'Por coordinar en campus';

  if (!courseCode || courseCode.length < 3) {
    return {
      ok: false,
      error: 'Ingresa la sigla oficial del ramo (ej. MA1001).',
      state,
    };
  }
  if (!courseName || courseName.length < 4) {
    return {
      ok: false,
      error: 'Ingresa el nombre completo del ramo.',
      state,
    };
  }
  if (!summary || summary.length < 10) {
    return {
      ok: false,
      error: 'Describe brevemente los temas o controles que preparas (mínimo 10 caracteres).',
      state,
    };
  }
  if (!Number.isFinite(input.rateBch) || input.rateBch <= 0 || input.rateBch > 5) {
    return {
      ok: false,
      error: 'La tarifa debe estar entre 0.5 y 5.0 BCH por sesión.',
      state,
    };
  }
  if (input.availableSlots.length === 0) {
    return {
      ok: false,
      error: 'Selecciona al menos un bloque horario disponible.',
      state,
    };
  }

  const blockNumber = state.nextBlockNumber;
  const offerId = `OFR-${blockNumber}`;
  const txHash = generateMockTxHash(offerId, blockNumber);

  const initials = state.wallet.studentName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const newOffer: TutorOffer = {
    id: offerId,
    courseCode,
    courseName,
    department: input.department,
    tutorName: state.wallet.studentName,
    tutorMajor: state.wallet.studentMajor,
    tutorAvatar: state.wallet.avatarUrl,
    tutorInitials: initials || 'CR',
    rating: 5.0,
    completedSessions: 4,
    rateBch: roundBch(input.rateBch),
    durationMinutes: input.durationMinutes,
    modality: input.modality,
    locationDetail,
    availableSlots: input.availableSlots,
    summary,
    isOwnOffer: true,
  };

  const offerEvent: ChainEvent = {
    id: `EVT-${blockNumber}`,
    txHash,
    blockNumber,
    timestamp: timestampLabel,
    eventName: 'OfferPublished',
    actor: state.wallet.studentName,
    summary: `Publica tutoría de ${courseCode} (${courseName}) a ${roundBch(input.rateBch).toFixed(1)} BCH`,
    amountBch: roundBch(input.rateBch),
    gasAvax: '0.00029 AVAX',
  };

  return {
    ok: true,
    offer: newOffer,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
      events: [offerEvent, ...state.events],
      nextBlockNumber: blockNumber + 1,
    },
  };
}
