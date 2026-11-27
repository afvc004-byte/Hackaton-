import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AvalancheView } from './components/AvalancheView';
import { BookingModal } from './components/BookingModal';
import { ClassesView } from './components/ClassesView';
import { ExploreView } from './components/ExploreView';
import { OfferView } from './components/OfferView';
import { TopNav } from './components/TopNav';
import { WalletDrawer } from './components/WalletDrawer';
import { createInitialState } from './data/seedData';
import type {
  AppState,
  NavTab,
  PublishOfferInput,
  TutorOffer,
} from './types/swap';
import {
  bookSession,
  confirmSession,
  publishOffer,
  refundSession,
} from './utils/escrowEngine';

const STORAGE_KEY = 'beauchef_swap_state_v1';

function loadInitialState(): AppState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (
      parsed &&
      parsed.wallet &&
      Array.isArray(parsed.offers) &&
      Array.isArray(parsed.sessions) &&
      Array.isArray(parsed.events)
    ) {
      return parsed;
    }
  } catch {
    // Ignore malformed local storage and restore seed state
  }
  return createInitialState();
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<NavTab>('explorar');
  const [bookingOffer, setBookingOffer] = useState<TutorOffer | null>(null);
  const [walletOpen, setWalletOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const pendingSessionsCount = state.sessions.filter(
    (s) => s.status !== 'released' && s.status !== 'refunded',
  ).length;

  const ownOffers = state.offers.filter((o) => o.isOwnOffer);

  const handleConfirmBooking = (
    offer: TutorOffer,
    selectedSlot: string,
  ): string | null => {
    const result = bookSession(state, offer, selectedSlot);
    if (!result.ok) {
      return result.error ?? 'No pudimos completar la reserva.';
    }
    setState(result.state);
    setBookingOffer(null);
    setActiveTab('clases');
    setToastMessage(
      `${offer.rateBch.toFixed(1)} BCH bloqueados en Avalanche Escrow para ${offer.courseCode}.`,
    );
    return null;
  };

  const handleConfirmSide = (sessionId: string, side: 'student' | 'tutor') => {
    const result = confirmSession(state, sessionId, side);
    if (!result.ok) {
      setToastMessage(result.error ?? 'No se pudo registrar la confirmación.');
      return;
    }
    setState(result.state);
    const updated = result.createdSession;
    if (updated?.status === 'released') {
      setToastMessage(
        `Doble confirmación completada: ${updated.amountBch.toFixed(1)} BCH liberados en Avalanche.`,
      );
    } else {
      setToastMessage(
        'Confirmación registrada. Falta la firma de la contraparte para liberar los BCH.',
      );
    }
  };

  const handleRefund = (sessionId: string) => {
    const result = refundSession(state, sessionId);
    if (!result.ok) {
      setToastMessage(result.error ?? 'No se pudo reembolsar.');
      return;
    }
    setState(result.state);
    setToastMessage('Sesión cancelada y BCH devueltos desde el smart contract.');
  };

  const handlePublishOffer = (input: PublishOfferInput): string | null => {
    const result = publishOffer(state, input);
    if (!result.ok) {
      return result.error ?? 'Revisa los campos de la oferta.';
    }
    setState(result.state);
    setToastMessage(
      `Oferta ${result.offer?.courseCode} agregada al catálogo del campus.`,
    );
    return null;
  };

  const handleResetDemo = () => {
    const fresh = createInitialState();
    setState(fresh);
    setWalletOpen(false);
    setToastMessage('Datos del prototipo reiniciados.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        availableBch={state.wallet.availableBch}
        pendingCount={pendingSessionsCount}
        onOpenWallet={() => setWalletOpen(true)}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {activeTab === 'explorar' ? (
          <ExploreView
            offers={state.offers}
            wallet={state.wallet}
            onSelectOffer={(offer) => setBookingOffer(offer)}
            onGoToOfferForm={() => setActiveTab('ofrecer')}
            onGoToAvalanche={() => setActiveTab('avalanche')}
            onGoToClasses={() => setActiveTab('clases')}
          />
        ) : null}

        {activeTab === 'clases' ? (
          <ClassesView
            sessions={state.sessions}
            onConfirmSide={handleConfirmSide}
            onRefundSession={handleRefund}
            onGoToExplore={() => setActiveTab('explorar')}
            onGoToAvalanche={() => setActiveTab('avalanche')}
          />
        ) : null}

        {activeTab === 'ofrecer' ? (
          <OfferView
            ownOffers={ownOffers}
            onPublishOffer={handlePublishOffer}
          />
        ) : null}

        {activeTab === 'avalanche' ? (
          <AvalancheView
            events={state.events}
            onGoToClasses={() => setActiveTab('clases')}
          />
        ) : null}
      </main>

      <footer className="hidden md:block border-t border-slate-200 bg-white py-5">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-slate-500">
          <span>Beauchef Swap · Prototipo navegable sin backend ni contrato desplegado</span>
          <span>Red simulada: Avalanche Campus Subnet · 1 BCH = 1 hora académica</span>
        </div>
      </footer>

      <BookingModal
        offer={bookingOffer}
        wallet={state.wallet}
        onClose={() => setBookingOffer(null)}
        onConfirmBooking={handleConfirmBooking}
      />

      <WalletDrawer
        open={walletOpen}
        wallet={state.wallet}
        onClose={() => setWalletOpen(false)}
        onResetDemo={handleResetDemo}
        onGoToOffer={() => setActiveTab('ofrecer')}
      />

      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[60px] md:top-20 right-4 left-4 sm:left-auto sm:max-w-md z-50 bg-slate-900 text-white rounded-xl px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-xs sm:text-sm"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="w-4 h-4 text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Cerrar notificación"
            className="text-slate-400 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
