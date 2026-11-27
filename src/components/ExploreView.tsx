import { useState } from 'react';
import { ArrowRight, Clock, Search, ShieldCheck, Star } from 'lucide-react';
import { CAMPUS_BANNER_IMAGE } from '../data/seedData';
import type { Department, TutorOffer, WalletProfile } from '../types/swap';
import { filterOffers } from '../utils/escrowEngine';

interface ExploreViewProps {
  offers: TutorOffer[];
  wallet: WalletProfile;
  onSelectOffer: (offer: TutorOffer) => void;
  onGoToOfferForm: () => void;
  onGoToAvalanche: () => void;
  onGoToClasses: () => void;
}

const DEPARTMENTS: (Department | 'Todos')[] = [
  'Todos',
  'Matemáticas',
  'Computación',
  'Física',
  'Química e Ing.',
];

export function ExploreView({
  offers,
  wallet,
  onSelectOffer,
  onGoToOfferForm,
  onGoToAvalanche,
  onGoToClasses,
}: ExploreViewProps) {
  const [department, setDepartment] = useState<Department | 'Todos'>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [bannerError, setBannerError] = useState(false);

  const filteredOffers = filterOffers(offers, department, searchQuery);

  return (
    <div className="space-y-8">
      {/* Hero Split + 4-Column Summary Strip */}
      <section aria-labelledby="hero-heading" className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 sm:gap-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#E84142] tracking-wide">
                Facultad de Ciencias Físicas y Matemáticas · Track Web3 for Real Impact
              </p>
              <h1
                id="hero-heading"
                className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-[1.15]"
              >
                Intercambia horas de tutoría en Beauchef sin dinero de por medio
              </h1>
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                Enseña un ramo que ya aprobaste, recibe tokens del campus (<span className="font-mono font-medium text-slate-900">1 BCH = 1 hora</span>) y úsalos para estudiar otros ramos. Un smart contract en Avalanche retiene los tokens en custodia y solo los libera cuando tú y tu par confirman que la clase ocurrió.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalogo-tutorias"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#E84142] rounded-lg hover:bg-[#D13233] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Buscar tutoría</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onGoToOfferForm}
                className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] text-sm font-semibold text-slate-900 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ofrecer hora y ganar BCH
              </button>
              <button
                type="button"
                onClick={onGoToAvalanche}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-sm font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ver rol de Avalanche
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[210px] lg:min-h-full bg-slate-100">
            {!bannerError ? (
              <img
                src={CAMPUS_BANNER_IMAGE}
                alt="Estudiantes de ingeniería colaborando en mesas de estudio en el atrio de Beauchef"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-full lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-full min-h-[210px] bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center p-6 text-center">
                <p className="text-sm font-medium text-slate-600">
                  Red de Tutorías P2P · Beauchef 850 / 851
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width 4-Column Summary Strip below Hero Split */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <p className="text-xs text-slate-500">Saldo disponible</p>
            <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900">
              {wallet.availableBch.toFixed(1)} BCH
            </p>
            <p className="mt-1 text-xs text-slate-600">Listo para reservar horas</p>
          </div>

          <button
            type="button"
            onClick={onGoToClasses}
            className="text-left bg-white border border-slate-200 rounded-xl p-4 sm:p-5 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <p className="text-xs text-slate-500">En custodia (Escrow)</p>
            <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tabular-nums text-amber-700">
              {wallet.escrowedBch.toFixed(1)} BCH
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Pendiente de confirmación 2/2
            </p>
          </button>

          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <p className="text-xs text-slate-500">Horas intercambiadas</p>
            <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900">
              {wallet.totalHoursSwapped.toFixed(1)} h
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Sin cobros en pesos ni efectivo
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToAvalanche}
            className="text-left bg-white border border-slate-200 rounded-xl p-4 sm:p-5 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <p className="text-xs text-slate-500">Liquidación on-chain</p>
            <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tabular-nums text-emerald-700">
              Avalanche
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Finalidad ~1.5 s · Subnet Campus
            </p>
          </button>
        </div>
      </section>

      {/* Catalog Section */}
      <section id="catalogo-tutorias" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Tutorías disponibles en el campus
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Elige un ramo, bloquea los BCH en el smart contract y libera el pago al terminar la clase.
            </p>
          </div>

          <div className="w-full md:w-80">
            <label htmlFor="buscar-ramo" className="sr-only">
              Buscar por sigla, ramo o tutor
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="buscar-ramo"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar sigla (MA2001), ramo o tutor..."
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Interactive Filter Tabs */}
        <div
          role="group"
          aria-label="Filtrar tutorías por departamento"
          className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl overflow-x-auto"
        >
          {DEPARTMENTS.map((dep) => {
            const active = department === dep;
            return (
              <button
                key={dep}
                type="button"
                onClick={() => setDepartment(dep)}
                className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {dep}
              </button>
            );
          })}
        </div>

        {/* Offers Grid */}
        {filteredOffers.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900">
              No encontramos tutorías con ese filtro
            </p>
            <p className="text-sm text-slate-600">
              Prueba otra sigla o publica tu propia oferta para iniciar un intercambio en ese ramo.
            </p>
            <button
              type="button"
              onClick={() => {
                setDepartment('Todos');
                setSearchQuery('');
              }}
              className="px-4 py-2 min-h-[44px] text-sm font-semibold text-slate-900 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredOffers.map((offer) => (
              <article
                key={offer.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  {/* Unboxed zero-pill metadata line */}
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="font-mono font-semibold text-slate-900">
                        {offer.courseCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{offer.department}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-700 shrink-0">
                      <Star
                        className="w-3.5 h-3.5 text-amber-500 fill-amber-500"
                        aria-hidden="true"
                      />
                      {offer.rating.toFixed(1)} ({offer.completedSessions})
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 leading-snug">
                      {offer.courseName}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {offer.summary}
                    </p>
                  </div>

                  {/* Tutor info row without nested bordered box */}
                  <div className="flex items-center gap-3 pt-1">
                    {offer.tutorAvatar ? (
                      <img
                        src={offer.tutorAvatar}
                        alt={`Foto de ${offer.tutorName}`}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover shrink-0 bg-slate-100"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="w-10 h-10 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center shrink-0"
                      >
                        {offer.tutorInitials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {offer.tutorName}
                        {offer.isOwnOffer ? ' (Tú)' : ''}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {offer.tutorMajor}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      {offer.durationMinutes} min · {offer.modality}
                    </span>
                    <span className="font-mono font-bold text-base tabular-nums text-slate-900 shrink-0">
                      {offer.rateBch.toFixed(1)} BCH
                    </span>
                  </div>

                  {offer.isOwnOffer ? (
                    <button
                      type="button"
                      onClick={onGoToOfferForm}
                      className="w-full min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      Tu oferta publicada
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectOffer(offer)}
                      className="w-full min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-[#E84142] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Reservar con Escrow</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
