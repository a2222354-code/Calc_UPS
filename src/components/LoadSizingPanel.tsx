import { useEffect, useState } from 'react';
import {
  LayType,
  MaterialType,
  NetworkType,
  areaToAwg,
  areaToDia,
  fmtAwg,
  fmtRu,
  loadCalc,
  parseNum,
} from '../data/wireCalculations';
import { WireCrossSectionSvg } from './WireCrossSectionSvg';

export interface LoadPresetPayload {
  known: 'P' | 'I';
  val: string;
  net: NetworkType;
  u: string;
  sourceLabel?: string;
}

interface LoadSizingPanelProps {
  preset?: LoadPresetPayload | null;
  onConsumePreset?: () => void;
}

export function LoadSizingPanel({ preset, onConsumePreset }: LoadSizingPanelProps) {
  const [known, setKnown] = useState<'P' | 'I'>('P');
  const [val, setVal] = useState('3000');
  const [unit, setUnit] = useState<'w' | 'kw'>('w');
  const [net, setNet] = useState<NetworkType>('1');
  const [u, setU] = useState('220');
  const [cos, setCos] = useState('0,95');
  const [len, setLen] = useState('2');
  const [mat, setMat] = useState<MaterialType>('cu');
  const [lay, setLay] = useState<LayType>('open');
  const [drop, setDrop] = useState('3');
  const [sourceNote, setSourceNote] = useState<string | null>(null);

  useEffect(() => {
    if (!preset) return;
    setKnown(preset.known);
    setVal(preset.val);
    setNet(preset.net);
    setU(preset.u);
    if (preset.net === 'dc') setCos('1');
    setSourceNote(preset.sourceLabel ?? null);
    onConsumePreset?.();
  }, [preset, onConsumePreset]);

  const handleNetChange = (nextNet: NetworkType) => {
    setNet(nextNet);
    setU(nextNet === 'dc' ? '24' : nextNet === '1' ? '220' : '380');
    setCos(nextNet === 'dc' ? '1' : nextNet === '1' ? '0,95' : '0,9');
    setSourceNote(null);
  };

  const parsedVal = parseNum(val);
  const parsedU = parseNum(u);
  const parsedCos = net === 'dc' ? 1 : parseNum(cos);
  const parsedLen = parseNum(len);
  const parsedDrop = parseNum(drop);

  const errMsg = !(parsedVal > 0)
    ? 'Необходимо указать мощность или ток.'
    : !(parsedU > 0)
      ? 'Необходимо указать напряжение сети.'
      : !(parsedCos >= 0.1 && parsedCos <= 1)
        ? 'cos φ должен быть от 0,1 до 1.'
        : !(parsedLen > 0 && parsedLen <= 1000)
          ? 'Длина линии должна быть от 0,1 до 1000 м.'
          : !(parsedDrop >= 0.1 && parsedDrop <= 20)
            ? 'Допустимое падение напряжения: от 0,1 до 20%.'
            : null;

  const result = errMsg
    ? null
    : loadCalc({
        known,
        val: parsedVal,
        kw: unit === 'kw',
        net,
        U: parsedU,
        cos: parsedCos,
        len: parsedLen,
        mat,
        lay,
        drop: parsedDrop,
      });

  const awgEq =
    result && result.fin
      ? (() => {
          const n = Math.floor(areaToAwg(result.fin) + 1e-9);
          return n < -3 || n > 40 ? '' : `≈ ${fmtAwg(n)} AWG (не тоньше)`;
        })()
      : '';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
        {sourceNote && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
            <span>Подставлены параметры зарядки: {sourceNote}</span>
            <button
              type="button"
              onClick={() => setSourceNote(null)}
              className="font-semibold underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Скрыть
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="d-known" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
              Что известно
            </label>
            <select
              id="d-known"
              value={known}
              onChange={(e) => setKnown(e.target.value as 'P' | 'I')}
              className="w-full text-sm font-semibold px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
            >
              <option value="P">Мощность</option>
              <option value="I">Ток</option>
            </select>
          </div>

          <div>
            <label htmlFor="d-val" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
              {known === 'P' ? 'Мощность' : 'Ток, А'}
            </label>
            <div className="flex gap-2">
              <input
                id="d-val"
                type="text"
                inputMode="decimal"
                value={val}
                onChange={(e) => setVal(e.target.value)}
                className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              />
              {known === 'P' && (
                <select
                  aria-label="Единица мощности"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as 'w' | 'kw')}
                  className="w-24 shrink-0 text-sm font-semibold px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
                >
                  <option value="w">Вт</option>
                  <option value="kw">кВт</option>
                </select>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="d-net" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
              Сеть
            </label>
            <select
              id="d-net"
              value={net}
              onChange={(e) => handleNetChange(e.target.value as NetworkType)}
              className="w-full text-sm font-semibold px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
            >
              <option value="dc">Постоянный ток (DC / АКБ)</option>
              <option value="1">Однофазная (AC 220 В)</option>
              <option value="3">Трёхфазная (AC 380 В)</option>
            </select>
          </div>

          <div>
            <label htmlFor="d-u" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
              Напряжение, В
            </label>
            <input
              id="d-u"
              type="text"
              inputMode="decimal"
              value={u}
              onChange={(e) => setU(e.target.value)}
              className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
            />
          </div>

          <div>
            <label htmlFor="d-cos" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
              cos φ
            </label>
            <input
              id="d-cos"
              type="text"
              inputMode="decimal"
              value={net === 'dc' ? '1' : cos}
              disabled={net === 'dc'}
              onChange={(e) => setCos(e.target.value)}
              className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
            />
          </div>

          <div>
            <label htmlFor="d-len" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
              Длина в одну сторону, м
            </label>
            <input
              id="d-len"
              type="text"
              inputMode="decimal"
              value={len}
              onChange={(e) => setLen(e.target.value)}
              className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
            />
          </div>

          <div>
            <label htmlFor="d-mat" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
              Материал жилы
            </label>
            <select
              id="d-mat"
              value={mat}
              onChange={(e) => setMat(e.target.value as MaterialType)}
              className="w-full text-sm font-semibold px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
            >
              <option value="cu">Медь (Cu)</option>
              <option value="al">Алюминий (Al)</option>
            </select>
          </div>

          <div>
            <label htmlFor="d-lay" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
              Прокладка
            </label>
            <select
              id="d-lay"
              value={lay}
              onChange={(e) => setLay(e.target.value as LayType)}
              className="w-full text-sm font-semibold px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
            >
              <option value="open">Открыто, одиночные провода</option>
              <option value="pipe">В трубе или гофре, одножильные</option>
              <option value="cable">Многожильный в трубе</option>
            </select>
          </div>

          <div>
            <label htmlFor="d-drop" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
              Допустимое падение, %
            </label>
            <input
              id="d-drop"
              type="text"
              inputMode="decimal"
              value={drop}
              onChange={(e) => setDrop(e.target.value)}
              className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
            />
          </div>
        </div>
      </section>

      <aside className="lg:col-span-5 bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4">
          Рекомендуемое сечение кабеля
        </div>

        {errMsg ? (
          <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{errMsg}</p>
        ) : result && result.fin === null ? (
          <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
            Ток {fmtRu(result.I, 1)} А выше табличных значений
            {result.sh === null ? ' для сечения 150 мм²' : ''}. Нужен расчёт проектировщика или несколько параллельных линий.
          </p>
        ) : result && result.fin !== null ? (
          <>
            <div className="flex items-center gap-5">
              <WireCrossSectionSvg diameterMm={areaToDia(result.fin)} material={mat} />
              <div>
                <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight">
                  {fmtRu(result.fin, result.fin % 1 ? 1 : 0)}
                  <span className="text-base font-medium text-slate-500 dark:text-slate-400 ml-1.5">
                    мм²
                  </span>
                </div>
                {awgEq && (
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{awgEq}</div>
                )}
              </div>
            </div>

            <dl className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700/80 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Ток нагрузки</dt>
                <dd className="font-mono font-semibold">{fmtRu(result.I, 1)} А</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Минимум по нагреву (ПУЭ)</dt>
                <dd className="font-mono font-semibold">
                  {result.sh !== null ? `${fmtRu(result.sh, result.sh % 1 ? 1 : 0)} мм² (${result.ah} А)` : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Минимум по падению</dt>
                <dd className="font-mono font-semibold">от {fmtRu(result.sd, 1)} мм²</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Фактическое падение ΔU</dt>
                <dd className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {result.dU !== null && result.pct !== null
                    ? `${fmtRu(result.dU, 2)} В (${fmtRu(result.pct, 1)}%)`
                    : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Потери мощности в кабеле</dt>
                <dd className="font-mono font-semibold">
                  {result.loss !== null ? `${fmtRu(result.loss, 0)} Вт` : '—'}
                </dd>
              </div>
            </dl>

            {result.aFin && (
              <div className="mt-5 p-3.5 rounded-xl bg-[#F2F4F5] dark:bg-[#0F171C] border border-slate-200 dark:border-slate-700/80 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Допустимый длительный ток выбранного сечения:{' '}
                <strong className="font-mono text-slate-900 dark:text-white">{result.aFin} А</strong>.
                Номинал автомата или предохранителя следует ставить не выше этого значения.
              </div>
            )}
          </>
        ) : null}
      </aside>
    </div>
  );
}
