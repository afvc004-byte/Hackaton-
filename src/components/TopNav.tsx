import { BookOpen, Compass, PlusCircle, ShieldCheck, Wallet } from 'lucide-react';
import type { NavTab } from '../types/swap';

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  availableBch: number;
  pendingCount: number;
  onOpenWallet: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; mobileLabel: string }[] = [
  { id: 'explorar', label: 'Explorar', mobileLabel: 'Explorar' },
  { id: 'clases', label: 'Mis clases', mobileLabel: 'Clases' },
  { id: 'ofrecer', label: 'Ofrecer hora', mobileLabel: 'Ofrecer' },
  { id: 'avalanche', label: 'Rol Avalanche', mobileLabel: 'Avalanche' },
];

export function TopNav({
  activeTab,
  onSelectTab,
  availableBch,
  pendingCount,
  onOpenWallet,
}: TopNavProps) {
  return (
    <>
      {/* Desktop Header: 3-zone Top Bar Contract */}
      <header className="hidden md:block sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('explorar')}
            className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E84142]"
          >
            Beauchef Swap
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84142] ${
                    isActive
                      ? 'text-slate-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'clases' && pendingCount > 0 ? (
                    <span className="ml-1.5 font-mono tabular-nums text-xs text-[#E84142]">
                      ({pendingCount})
                    </span>
                  ) : null}
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E84142]"
                    />
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onOpenWallet}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <Wallet className="w-4 h-4 text-[#E84142]" aria-hidden="true" />
              <span className="font-mono tabular-nums">
                {availableBch.toFixed(1)} BCH
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Top Bar (52px) */}
      <header className="md:hidden sticky top-0 z-30 h-[52px] bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onSelectTab('explorar')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 min-h-[44px] flex items-center"
        >
          Beauchef Swap
        </button>

        <button
          type="button"
          onClick={onOpenWallet}
          aria-label={`Abrir billetera, saldo disponible ${availableBch.toFixed(1)} BCH`}
          className="inline-flex items-center gap-1.5 px-3 min-h-[40px] text-xs font-semibold text-white bg-slate-900 rounded-lg whitespace-nowrap shrink-0"
        >
          <Wallet className="w-3.5 h-3.5 text-[#E84142]" aria-hidden="true" />
          <span className="font-mono tabular-nums">
            {availableBch.toFixed(1)} BCH
          </span>
        </button>
      </header>

      {/* Mobile Bottom Tab Bar (64px) — total mobile sticky = 116px (< 14% of 844px) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center px-1"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const Icon =
            item.id === 'explorar'
              ? Compass
              : item.id === 'clases'
                ? BookOpen
                : item.id === 'ofrecer'
                  ? PlusCircle
                  : ShieldCheck;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors whitespace-nowrap ${
                isActive ? 'text-[#E84142] font-semibold' : 'text-slate-600'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" aria-hidden="true" />
                {item.id === 'clases' && pendingCount > 0 ? (
                  <span className="absolute -top-1.5 -right-2.5 text-[10px] font-mono font-bold text-[#E84142]">
                    {pendingCount}
                  </span>
                ) : null}
              </div>
              <span className="text-[11px] leading-tight">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
