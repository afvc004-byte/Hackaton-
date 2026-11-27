import { useEffect } from 'react';
import { RotateCcw, ShieldCheck, X } from 'lucide-react';
import type { WalletProfile } from '../types/swap';
import { ESCROW_CONTRACT_ADDRESS } from '../utils/escrowEngine';

interface WalletDrawerProps {
  open: boolean;
  wallet: WalletProfile;
  onClose: () => void;
  onResetDemo: () => void;
  onGoToOffer: () => void;
}

export function WalletDrawer({
  open,
  wallet,
  onClose,
  onResetDemo,
  onGoToOffer,
}: WalletDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white h-full overflow-y-auto border-l border-slate-200 p-6 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2
              id="wallet-drawer-title"
              className="text-lg font-bold text-slate-900"
            >
              Tu Billetera Beauchef
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel de billetera"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Student Identity */}
          <div className="flex items-center gap-3.5 pb-5 border-b border-slate-100">
            <img
              src={wallet.avatarUrl}
              alt={`Foto de ${wallet.studentName}`}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover bg-slate-100 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-base font-bold text-slate-900 truncate">
                {wallet.studentName}
              </p>
              <p className="text-xs text-slate-600 truncate">
                {wallet.studentEmail}
              </p>
              <p className="text-xs font-mono text-slate-500 mt-0.5">
                {wallet.address} · Avalanche Campus
              </p>
            </div>
          </div>

          {/* Token Balances */}
          <div className="space-y-3">
            <div className="bg-slate-900 text-white rounded-xl p-5 space-y-1">
              <p className="text-xs text-slate-300">Saldo disponible</p>
              <p className="text-3xl font-bold font-mono tabular-nums">
                {wallet.availableBch.toFixed(1)} BCH
              </p>
              <p className="text-xs text-slate-300 pt-1">
                Equivalente a {wallet.availableBch.toFixed(1)} horas de tutoría en el campus
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-xs text-slate-500">En custodia Escrow</p>
                <p className="text-lg font-bold font-mono tabular-nums text-amber-700 mt-1">
                  {wallet.escrowedBch.toFixed(1)} BCH
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-xs text-slate-500">Ganado enseñando</p>
                <p className="text-lg font-bold font-mono tabular-nums text-emerald-700 mt-1">
                  {wallet.totalEarnedBch.toFixed(1)} BCH
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-xs text-slate-600 leading-relaxed">
            <p className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#E84142]" aria-hidden="true" />
              Cómo funciona el respaldo en Avalanche
            </p>
            <p>
              Cada estudiante verificado con cuenta <span className="font-mono">@ug.uchile.cl</span> recibe un crédito inicial de bienvenida. Las horas retenidas viven en el smart contract <span className="font-mono">{ESCROW_CONTRACT_ADDRESS}</span> hasta obtener confirmación 2/2.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToOffer();
            }}
            className="w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-[#E84142] rounded-lg hover:bg-[#D13233] transition-colors cursor-pointer"
          >
            Ofrecer una hora para ganar BCH
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onResetDemo}
            className="w-full min-h-[44px] px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reiniciar datos del prototipo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
