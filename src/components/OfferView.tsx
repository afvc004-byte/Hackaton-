import { useState } from 'react';
import { CheckCircle2, Clock, Plus } from 'lucide-react';
import type {
  Department,
  Modality,
  PublishOfferInput,
  TutorOffer,
} from '../types/swap';

interface OfferViewProps {
  ownOffers: TutorOffer[];
  onPublishOffer: (input: PublishOfferInput) => string | null;
}

const DEPARTMENTS: Department[] = [
  'Matemáticas',
  'Computación',
  'Física',
  'Química e Ing.',
];

const MODALITIES: Modality[] = [
  'Presencial Beauchef',
  'Biblioteca Central',
  'Remoto',
];

const PRESET_SLOTS = [
  'Lunes · 16:00 - 17:00',
  'Martes · 13:30 - 14:30',
  'Miércoles · 18:00 - 19:00',
  'Jueves · 15:00 - 16:00',
  'Viernes · 11:00 - 12:00',
  'Sábado · 10:30 - 11:30',
];

export function OfferView({ ownOffers, onPublishOffer }: OfferViewProps) {
  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [department, setDepartment] = useState<Department>('Matemáticas');
  const [modality, setModality] = useState<Modality>('Presencial Beauchef');
  const [locationDetail, setLocationDetail] = useState('');
  const [rateBch, setRateBch] = useState<number>(1.0);
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [summary, setSummary] = useState('');
  const [selectedSlots, setSelectedSlots] = useState<string[]>([
    'Jueves · 15:00 - 16:00',
  ]);
  const [error, setError] = useState<string | null>(null);
  const [publishedBanner, setPublishedBanner] = useState<string | null>(null);

  const toggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPublishedBanner(null);

    const err = onPublishOffer({
      courseCode,
      courseName,
      department,
      rateBch,
      durationMinutes,
      modality,
      locationDetail,
      availableSlots: selectedSlots,
      summary,
    });

    if (err) {
      setError(err);
      return;
    }

    setPublishedBanner(
      `Oferta ${courseCode.trim().toUpperCase()} publicada y registrada en Avalanche.`,
    );
    setCourseCode('');
    setCourseName('');
    setLocationDetail('');
    setSummary('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Ofrecer horas de tutoría
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Convierte tu dominio en ramos ya aprobados en tokens <span className="font-mono font-medium text-slate-900">BCH</span>. Cada tutoría completada con doble confirmación suma saldo para canjear apoyo en otros ramos.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Nueva oferta de tutoría
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="offer-code"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Sigla del ramo
              </label>
              <input
                id="offer-code"
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="Ej. MA2601"
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-slate-200 rounded-lg text-sm font-mono uppercase text-slate-900 placeholder:normal-case placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="offer-name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Nombre del ramo
              </label>
              <input
                id="offer-name"
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="Ej. Ecuaciones Diferenciales Ordinarias"
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="offer-dept"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Área académica
              </label>
              <select
                id="offer-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value as Department)}
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-slate-900"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-modality"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Modalidad
              </label>
              <select
                id="offer-modality"
                value={modality}
                onChange={(e) => setModality(e.target.value as Modality)}
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-slate-900"
              >
                {MODALITIES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="offer-rate"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Tarifa (BCH)
              </label>
              <select
                id="offer-rate"
                value={rateBch}
                onChange={(e) => setRateBch(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-slate-200 rounded-lg text-sm font-mono text-slate-900 focus:outline-none focus:border-slate-900"
              >
                <option value={0.5}>0.5 BCH</option>
                <option value={1.0}>1.0 BCH</option>
                <option value={1.5}>1.5 BCH</option>
                <option value={2.0}>2.0 BCH</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-duration"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Duración
              </label>
              <select
                id="offer-duration"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-slate-200 rounded-lg text-sm font-mono text-slate-900 focus:outline-none focus:border-slate-900"
              >
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
                <option value={75}>75 min</option>
                <option value={90}>90 min</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-location"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Punto de encuentro
              </label>
              <input
                id="offer-location"
                type="text"
                value={locationDetail}
                onChange={(e) => setLocationDetail(e.target.value)}
                placeholder="Ej. Torre Central Piso 2"
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="offer-summary"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Temas o controles que preparas
            </label>
            <textarea
              id="offer-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Ej. Resolución de guías de EDO, transformada de Laplace y repaso para control 2."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-slate-700">
              Bloques horarios disponibles
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PRESET_SLOTS.map((slot) => {
                const checked = selectedSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleSlot(slot)}
                    className={`min-h-[44px] px-3.5 py-2 text-xs sm:text-sm rounded-lg border text-left transition-colors cursor-pointer ${
                      checked
                        ? 'border-slate-900 bg-slate-900 text-white font-medium'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {error ? (
            <p
              role="alert"
              className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
            >
              {error}
            </p>
          ) : null}

          {publishedBanner ? (
            <p
              role="status"
              className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5 inline-flex items-center gap-2 w-full"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{publishedBanner}</span>
            </p>
          ) : null}

          <button
            type="submit"
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#E84142] rounded-lg hover:bg-[#D13233] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Publicar oferta de tutoría</span>
          </button>
        </form>

        {/* Right column: Active own offers */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Tus ofertas activas ({ownOffers.length})
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Cuando un compañero reserve uno de tus bloques, sus tokens quedarán bloqueados en custodia hasta que ambos confirmen la clase.
            </p>

            <div className="divide-y divide-slate-100">
              {ownOffers.map((offer) => (
                <div key={offer.id} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-900">
                      {offer.courseCode} · {offer.department}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {offer.rateBch.toFixed(1)} BCH
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {offer.courseName}
                  </p>
                  <p className="text-xs text-slate-600">{offer.summary}</p>
                  <p className="text-xs text-slate-500 inline-flex items-center gap-1 pt-0.5">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {offer.durationMinutes} min · {offer.availableSlots.length}{' '}
                    {offer.availableSlots.length === 1 ? 'horario' : 'horarios'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
