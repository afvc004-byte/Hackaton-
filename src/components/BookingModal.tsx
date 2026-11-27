import { useEffect, useState } from 'react';
import { Calendar, MapPin, ShieldCheck, X } from 'lucide-react';
import type { TutorOffer, WalletProfile } from '../types/swap';
import { ESCROW_CONTRACT_ADDRESS } from '../utils/escrowEngine';

interface BookingModalProps {
  offer: TutorOffer | null;
  wallet: WalletProfile;
  onClose: () => void;
  onConfirmBooking: (offer: TutorOffer, selectedSlot: string) => string | null;
}

export function BookingModal({
  offer,
  wallet,
  onClose,
  onConfirmBooking,
}: BookingModalProps) {
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (offer) {
      setSelectedSlot(offer.availableSlots[0] ?? '');
      setError(null);
    }
  }, [offer]);

  useEffect(() => {
    if (!offer) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [offer, onClose]);

  if (!offer) return null;

  const hasBalance = wallet.availableBch >= offer.rateBch;
  const remainingAfter = Math.max(0, wallet.availableBch - offer.rateBch);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onConfirmBooking(offer, selectedSlot);
    if (err) {
      setError(err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3" />

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-semibold text-[#E84142]">
                {offer.courseCode} · {offer.department}
              </p>
              <h2
                id="booking-modal-title"
                className="text-xl font-bold text-slate-900 mt-0.5"
              >
                Reservar con Smart Contract
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                {offer.courseName} con {offer.tutorName}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana de reserva"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-start gap-2 text-xs text-slate-600 pb-4 border-b border-slate-100">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {offer.modality} · {offer.locationDetail} ({offer.durationMinutes} min)
            </span>
          </div>

          {/* Slot Picker */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Elige un horario disponible</span>
            </legend>
            <div className="grid grid-cols-1 gap-2">
              {offer.availableSlots.map((slot) => {
                const isSelected = selectedSlot === slot;
                return (
                  <label
                    key={slot}
                    className={`flex items-center justify-between px-4 py-3 min-h-[44px] rounded-xl border text-sm cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50 font-semibold text-slate-900'
                        : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span>{slot}</span>
                    <input
                      type="radio"
                      name="slot"
                      value={slot}
                      checked={isSelected}
                      onChange={() => setSelectedSlot(slot)}
                      className="accent-[#E84142] w-4 h-4"
                    />
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Escrow Breakdown */}
          <div className="bg-slate-50 rounded-xl p-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Saldo actual disponible</span>
              <span className="font-mono tabular-nums text-slate-900">
                {wallet.availableBch.toFixed(1)} BCH
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">
                Bloqueo en custodia ({ESCROW_CONTRACT_ADDRESS})
              </span>
              <span className="font-mono tabular-nums font-semibold text-amber-700">
                -{offer.rateBch.toFixed(1)} BCH
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-semibold">
              <span className="text-slate-900">Saldo restante tras reserva</span>
              <span className="font-mono tabular-nums text-slate-900">
                {remainingAfter.toFixed(1)} BCH
              </span>
            </div>
            <p className="text-xs text-slate-600 pt-1 leading-relaxed">
              Los tokens quedan retenidos en Avalanche. Solo se transfieren a {offer.tutorName} cuando ambas partes confirman asistencia.
            </p>
          </div>

          {error || !hasBalance ? (
            <p
              role="alert"
              className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
            >
              {error ??
                `Saldo insuficiente: necesitas ${offer.rateBch.toFixed(1)} BCH y tienes ${wallet.availableBch.toFixed(1)} BCH. Ofrece una tutoría para ganar tokens.`}
            </p>
          ) : null}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!hasBalance || !selectedSlot}
              className="min-h-[44px] px-5 py-2 text-sm font-semibold text-white bg-[#E84142] rounded-lg hover:bg-[#D13233] disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Bloquear {offer.rateBch.toFixed(1)} BCH en Escrow</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
