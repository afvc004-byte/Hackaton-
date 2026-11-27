import { useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, Repeat, ShieldCheck } from 'lucide-react';
import type { ChainEvent, ChainEventName } from '../types/swap';
import { ESCROW_CONTRACT_FULL } from '../utils/escrowEngine';

interface AvalancheViewProps {
  events: ChainEvent[];
  onGoToClasses: () => void;
}

const EVENT_FILTERS: (ChainEventName | 'Todos')[] = [
  'Todos',
  'SessionBooked',
  'TokensReleased',
  'StudentConfirmed',
  'TutorConfirmed',
  'OfferPublished',
  'EscrowRefunded',
];

const EVENT_LABELS: Record<ChainEventName, string> = {
  SessionBooked: 'Reserva en Escrow',
  StudentConfirmed: 'Firma Estudiante',
  TutorConfirmed: 'Firma Tutor',
  TokensReleased: 'Tokens Liberados (2/2)',
  EscrowRefunded: 'Reembolso Escrow',
  OfferPublished: 'Oferta Publicada',
};

export function AvalancheView({ events, onGoToClasses }: AvalancheViewProps) {
  const [eventFilter, setEventFilter] = useState<ChainEventName | 'Todos'>(
    'Todos',
  );

  const filteredEvents =
    eventFilter === 'Todos'
      ? events
      : events.filter((e) => e.eventName === eventFilter);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#E84142]">
              Track 4 · Web3 for Real Impact
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Por qué usamos Avalanche en Beauchef Swap
            </h1>
          </div>
          <button
            type="button"
            onClick={onGoToClasses}
            className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-[#E84142] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <span>Probar confirmación 2-de-2</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
          La blockchain no es un adorno: resuelve dos fallas reales de coordinación en el campus — la <strong className="font-semibold text-slate-900">doble coincidencia de necesidades</strong> y la <strong className="font-semibold text-slate-900">custodia confiable</strong> entre pares que no se conocen — con finalidad en menos de 2 segundos y trazabilidad pública.
        </p>

        {/* 3 Concrete Value Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3">
          <div className="bg-slate-50 rounded-xl p-5 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-900">
              <Repeat className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              01. Doble coincidencia resuelta
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Si Camila enseña Cálculo a Benjamín, no necesita que Benjamín sepa Algoritmos: gana <span className="font-mono font-medium text-slate-900">1.0 BCH</span> y lo canjea con Mateo en el otro extremo del campus.
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-5 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-amber-700">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              02. Escrow 2-de-2 sin intermediarios
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              El contrato <span className="font-mono text-slate-900">BeauchefEscrow.sol</span> retiene los BCH al reservar. Solo libera el pago cuando estudiante y tutor firman asistencia.
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-5 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#E84142]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              03. Subnet Campus en Avalanche
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Avalanche permite crear una Subnet universitaria compatible con EVM, con costos de gas marginales (~0.0004 AVAX) y auditoría transparente de horas comunitarias.
            </p>
          </div>
        </div>
      </div>

      {/* Smart Contract Flow + Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Ciclo de vida del Smart Contract
          </h2>
          <p className="text-xs font-mono text-slate-500 break-all">
            Contrato simulado: {ESCROW_CONTRACT_FULL}
          </p>

          <ol className="space-y-3 text-sm">
            <li className="flex items-start gap-3 pb-3 border-b border-slate-100">
              <span className="font-mono font-bold text-xs px-2 py-1 bg-slate-100 text-slate-900 rounded">
                1
              </span>
              <div>
                <p className="font-semibold text-slate-900">
                  bookSession() — Bloqueo en custodia
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  El estudiante reserva horario y sus tokens BCH pasan de su wallet al contrato. Emite <span className="font-mono">SessionBooked</span>.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 pb-3 border-b border-slate-100">
              <span className="font-mono font-bold text-xs px-2 py-1 bg-amber-50 text-amber-800 rounded">
                2
              </span>
              <div>
                <p className="font-semibold text-slate-900">
                  confirmAttendance() — Doble confirmación
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Al terminar la tutoría, tanto estudiante como tutor firman desde su celular. Con 1/2 firmas los tokens siguen retenidos.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono font-bold text-xs px-2 py-1 bg-emerald-50 text-emerald-800 rounded">
                3
              </span>
              <div>
                <p className="font-semibold text-slate-900">
                  releaseEscrow() — Liquidación automática
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Al detectar 2/2 firmas válidas, Avalanche ejecuta la transferencia atómica al tutor (o reembolsa si se cancela antes de la clase).
                </p>
              </div>
            </li>
          </ol>
        </section>

        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Asignación de recursos: Antes vs. Con Avalanche
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-3 font-medium">Problema</th>
                  <th className="py-2.5 px-3 font-medium">Sin Web3</th>
                  <th className="py-2.5 pl-3 font-medium text-slate-900">
                    Beauchef Swap
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 pr-3 font-medium text-slate-900">
                    Trueque directo
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    Requiere coincidencia mutua exacta
                  </td>
                  <td className="py-3 pl-3 text-emerald-800 font-medium">
                    Token BCH multilateral
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3 font-medium text-slate-900">
                    Incumplimiento
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    Sin garantía si uno no asiste
                  </td>
                  <td className="py-3 pl-3 text-emerald-800 font-medium">
                    Escrow 2-de-2 verificable
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3 font-medium text-slate-900">
                    Impacto social
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    Horas informales sin registro
                  </td>
                  <td className="py-3 pl-3 text-emerald-800 font-medium">
                    Trazabilidad auditable on-chain
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Live On-Chain Traceability Ledger */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Registro de trazabilidad en Avalanche ({filteredEvents.length})
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Cada reserva, confirmación y liberación que ejecutes en este prototipo queda auditada en tiempo real aquí.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl overflow-x-auto">
            {EVENT_FILTERS.slice(0, 4).map((ev) => {
              const active = eventFilter === ev;
              return (
                <button
                  key={ev}
                  type="button"
                  onClick={() => setEventFilter(ev)}
                  className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {ev === 'Todos' ? 'Todos' : EVENT_LABELS[ev]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-medium whitespace-nowrap">
                  Bloque
                </th>
                <th className="py-2.5 pr-4 font-medium whitespace-nowrap">
                  Evento
                </th>
                <th className="py-2.5 pr-4 font-medium">Detalle</th>
                <th className="py-2.5 pr-4 font-medium whitespace-nowrap">
                  Hash Tx
                </th>
                <th className="py-2.5 text-right font-medium whitespace-nowrap">
                  Monto / Gas
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                    #{ev.blockNumber}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        ev.eventName === 'TokensReleased'
                          ? 'text-emerald-700'
                          : ev.eventName === 'SessionBooked'
                            ? 'text-amber-700'
                            : 'text-slate-900'
                      }`}
                    >
                      {ev.eventName === 'TokensReleased' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : null}
                      {EVENT_LABELS[ev.eventName]}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-700 min-w-[220px]">
                    <p>{ev.summary}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {ev.actor} · {ev.timestamp}
                    </p>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {ev.txHash}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums whitespace-nowrap">
                    {ev.amountBch ? (
                      <span className="font-semibold text-slate-900 block">
                        {ev.amountBch.toFixed(1)} BCH
                      </span>
                    ) : null}
                    <span className="text-[11px] text-slate-500">
                      {ev.gasAvax}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
