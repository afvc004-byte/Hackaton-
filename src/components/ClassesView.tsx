import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  RotateCcw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { TutoringSession } from '../types/swap';

interface ClassesViewProps {
  sessions: TutoringSession[];
  onConfirmSide: (sessionId: string, side: 'student' | 'tutor') => void;
  onRefundSession: (sessionId: string) => void;
  onGoToExplore: () => void;
  onGoToAvalanche: () => void;
}

export function ClassesView({
  sessions,
  onConfirmSide,
  onRefundSession,
  onGoToExplore,
  onGoToAvalanche,
}: ClassesViewProps) {
  const [filter, setFilter] = useState<'active' | 'history'>('active');

  const activeSessions = sessions.filter(
    (s) => s.status !== 'released' && s.status !== 'refunded',
  );
  const historySessions = sessions.filter(
    (s) => s.status === 'released' || s.status === 'refunded',
  );

  const visibleSessions =
    filter === 'active' ? activeSessions : historySessions;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Mis clases y Escrow 2-de-2
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Los tokens quedan bloqueados en el smart contract de Avalanche hasta que estudiante y tutor confirman que la tutoría ocurrió.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrar estado de clases"
          className="inline-flex p-1 bg-slate-200/70 rounded-xl self-start"
        >
          <button
            type="button"
            onClick={() => setFilter('active')}
            className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'active'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Activas ({activeSessions.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('history')}
            className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'history'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Historial ({historySessions.length})
          </button>
        </div>
      </div>

      {visibleSessions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">
            {filter === 'active'
              ? 'No tienes tutorías en custodia en este momento'
              : 'Aún no hay tutorías liquidadas en tu historial'}
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {filter === 'active'
              ? 'Reserva una clase en el catálogo para ver cómo el smart contract bloquea y libera tus BCH.'
              : 'Cuando completes una confirmación doble (2/2) aparecerá aquí con su hash de Avalanche.'}
          </p>
          <button
            type="button"
            onClick={onGoToExplore}
            className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#E84142] rounded-lg hover:bg-[#D13233] transition-colors cursor-pointer"
          >
            Explorar tutorías
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleSessions.map((session) => {
            const myRole = session.role;
            const otherRole: 'student' | 'tutor' =
              myRole === 'student' ? 'tutor' : 'student';
            const myConfirmed =
              myRole === 'student'
                ? session.studentConfirmed
                : session.tutorConfirmed;
            const otherConfirmed =
              otherRole === 'student'
                ? session.studentConfirmed
                : session.tutorConfirmed;
            const confirmationsCount =
              (session.studentConfirmed ? 1 : 0) +
              (session.tutorConfirmed ? 1 : 0);

            const isClosed =
              session.status === 'released' || session.status === 'refunded';

            return (
              <article
                key={session.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">
                        {session.courseCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Tu rol: {myRole === 'student' ? 'Estudiante' : 'Tutora'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{session.id}</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                      {session.courseName}
                    </h2>
                    <p className="text-sm text-slate-600">
                      Con {session.counterpartyName} ({session.counterpartyMajor})
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p className="text-xl font-bold font-mono tabular-nums text-slate-900">
                      {session.amountBch.toFixed(1)} BCH
                    </p>
                    <p
                      className={`text-xs font-semibold inline-flex items-center gap-1 mt-0.5 ${
                        session.status === 'released'
                          ? 'text-emerald-700'
                          : session.status === 'refunded'
                            ? 'text-slate-600'
                            : 'text-amber-700'
                      }`}
                    >
                      {session.status === 'released' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Liberado (2/2 firmas)</span>
                        </>
                      ) : session.status === 'refunded' ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reembolsado al estudiante</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            En custodia ({confirmationsCount}/2 confirmaciones)
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {/* Metadata & Schedule */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    {session.scheduledSlot}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {session.modality} ({session.locationDetail})
                  </span>
                </div>

                {/* 2-of-2 Smart Contract Signature Progress */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">
                      Contrato {session.contractAddress}
                    </span>
                    <button
                      type="button"
                      onClick={onGoToAvalanche}
                      className="font-mono text-slate-700 hover:text-[#E84142] underline underline-offset-2 cursor-pointer"
                    >
                      tx {session.txHash}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 bg-slate-50/80 rounded-xl px-4 py-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-700">
                        1. Firma Estudiante
                        {myRole === 'student' ? ' (Tú)' : ''}
                      </span>
                      <span
                        className={`text-xs font-semibold inline-flex items-center gap-1 ${
                          session.studentConfirmed
                            ? 'text-emerald-700'
                            : 'text-slate-500'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        {session.studentConfirmed ? 'Confirmada' : 'Pendiente'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm sm:border-l sm:border-slate-200 sm:pl-6">
                      <span className="text-slate-700">
                        2. Firma Tutor
                        {myRole === 'tutor' ? ' (Tú)' : ''}
                      </span>
                      <span
                        className={`text-xs font-semibold inline-flex items-center gap-1 ${
                          session.tutorConfirmed
                            ? 'text-emerald-700'
                            : 'text-slate-500'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        {session.tutorConfirmed ? 'Confirmada' : 'Pendiente'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                {!isClosed ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={myConfirmed}
                        onClick={() => onConfirmSide(session.id, myRole)}
                        className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-[#E84142] rounded-lg hover:bg-[#D13233] disabled:bg-emerald-700 disabled:opacity-90 transition-colors inline-flex items-center gap-2 cursor-pointer disabled:cursor-default"
                      >
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {myConfirmed
                            ? 'Tu confirmación registrada'
                            : 'Confirmar que la clase ocurrió'}
                        </span>
                      </button>

                      {!otherConfirmed ? (
                        <button
                          type="button"
                          onClick={() => onConfirmSide(session.id, otherRole)}
                          className="min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                        >
                          Simular firma de {session.counterpartyName.split(' ')[0]}
                        </button>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => onRefundSession(session.id)}
                      className="min-h-[44px] px-3 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-red-700 transition-colors cursor-pointer"
                    >
                      Cancelar y reembolsar
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
