import { useState } from 'react';
import {
  areaToAwg,
  awgArea,
  awgDiam,
  fmtAwg,
  fmtNumInput,
  fmtRu,
  parseAwg,
  parseNum,
  stdAtLeast,
  stdNearest,
} from '../data/wireCalculations';
import { WireCrossSectionSvg } from './WireCrossSectionSvg';

const AWG_TABLE_RANGE = Array.from({ length: 24 }, (_, idx) => idx - 3);

export function AwgConverterPanel() {
  const [src, setSrc] = useState<'awg' | 'mm'>('awg');
  const [vAwg, setVAwg] = useState('6');
  const [vMm, setVMm] = useState(() => fmtNumInput(awgArea(6)));
  const [cnt, setCnt] = useState('1');

  const count = parseInt(cnt, 10);
  const countValid = count >= 1 && count <= 20;

  const handleAwgInput = (val: string) => {
    setSrc('awg');
    setVAwg(val);
    const n = parseAwg(val);
    const c = parseInt(cnt, 10);
    if (!Number.isNaN(n) && c >= 1 && c <= 20) {
      setVMm(fmtNumInput(awgArea(n) * c));
    }
  };

  const handleMmInput = (val: string) => {
    setSrc('mm');
    setVMm(val);
    const s = parseNum(val);
    const c = parseInt(cnt, 10);
    if (s > 0 && s <= 1000 && c >= 1 && c <= 20) {
      const safe = Math.floor(areaToAwg(s / c) + 1e-9);
      if (safe >= -3 && safe <= 40) {
        setVAwg(fmtAwg(safe));
      }
    }
  };

  const handleCountInput = (val: string) => {
    setCnt(val);
    const c = parseInt(val, 10);
    if (!(c >= 1 && c <= 20)) return;
    if (src === 'awg') {
      const n = parseAwg(vAwg);
      if (!Number.isNaN(n)) setVMm(fmtNumInput(awgArea(n) * c));
    } else {
      const s = parseNum(vMm);
      if (s > 0 && s <= 1000) {
        const safe = Math.floor(areaToAwg(s / c) + 1e-9);
        if (safe >= -3 && safe <= 40) setVAwg(fmtAwg(safe));
      }
    }
  };

  const renderResult = () => {
    if (!countValid) {
      return { error: 'Число проводов должно быть от 1 до 20.' };
    }
    if (src === 'awg') {
      const n = parseAwg(vAwg);
      if (Number.isNaN(n)) {
        return { error: 'Необходимо ввести номер AWG от 1 до 40 или 1/0, 2/0, 3/0, 4/0.' };
      }
      const s = awgArea(n);
      const d = awgDiam(n);
      const tot = s * count;
      const sa = stdAtLeast(tot);
      const sn = stdNearest(tot);
      return {
        mode: 'awg' as const,
        n,
        s,
        d,
        tot,
        sa,
        sn,
      };
    } else {
      const S = parseNum(vMm);
      if (!(S > 0 && S <= 1000)) {
        return { error: 'Необходимо ввести сечение в мм² от 0,05 до 1000.' };
      }
      const per = S / count;
      const nf = areaToAwg(per);
      const safe = Math.floor(nf + 1e-9);
      const near = Math.round(nf);
      if (safe < -3) {
        return { error: 'Для такого сечения нужно больше проводов или калибр крупнее 4/0 AWG.' };
      }
      if (safe > 40) {
        return { error: 'Слишком тонкий провод (тоньше 40 AWG).' };
      }
      const as = awgArea(safe);
      const an = awgArea(near);
      const pct = (a: number) => {
        const p = (a / per - 1) * 100;
        return `${p >= 0 ? '+' : '−'}${fmtRu(Math.abs(p), 1)}%`;
      };
      return {
        mode: 'mm' as const,
        per,
        nf,
        safe,
        near,
        as,
        an,
        safePct: pct(as),
        nearPct: pct(an),
        d: awgDiam(safe),
      };
    }
  };

  const res = renderResult();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-6">
        <section className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="v-awg" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
                Номер AWG
              </label>
              <input
                id="v-awg"
                type="text"
                value={vAwg}
                onChange={(e) => handleAwgInput(e.target.value)}
                className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              />
            </div>

            <div>
              <label htmlFor="v-mm" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
                Сечение, мм²
              </label>
              <input
                id="v-mm"
                type="text"
                inputMode="decimal"
                value={vMm}
                onChange={(e) => handleMmInput(e.target.value)}
                className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              />
            </div>

            <div>
              <label htmlFor="cnt" className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">
                Проводов
              </label>
              <input
                id="cnt"
                type="text"
                inputMode="numeric"
                value={cnt}
                onChange={(e) => handleCountInput(e.target.value)}
                className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
            Для силовых калибров следует вводить <span className="font-mono">1/0</span>, <span className="font-mono">2/0</span>, <span className="font-mono">3/0</span> или <span className="font-mono">4/0</span>. Подбор AWG по мм² всегда округляется в сторону более толстого провода.
          </p>
        </section>

        <section className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4 mb-3">
            <h2 className="text-lg font-semibold tracking-tight">Таблица AWG</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Выбор строки подставляет значение в расчёт</span>
          </div>

          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-sm font-mono tabular-nums border-collapse">
              <thead className="sticky top-0 bg-white dark:bg-[#18242C] border-b border-slate-200 dark:border-slate-700">
                <tr className="text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 text-left font-medium">AWG</th>
                  <th className="py-2.5 text-right font-medium">Сечение, мм²</th>
                  <th className="py-2.5 text-right font-medium">Диаметр, мм</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {AWG_TABLE_RANGE.map((n) => {
                  const label = fmtAwg(n);
                  const active = vAwg.trim().toUpperCase() === label;
                  return (
                    <tr
                      key={n}
                      tabIndex={0}
                      onClick={() => handleAwgInput(label)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleAwgInput(label);
                        }
                      }}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? 'bg-amber-50 dark:bg-amber-950/30 font-bold'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="py-2.5 text-left">{label}</td>
                      <td className="py-2.5 text-right">{fmtRu(awgArea(n), 2)}</td>
                      <td className="py-2.5 text-right">{fmtRu(awgDiam(n), 2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <aside className="lg:col-span-5 bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4">
          Результат пересчёта AWG
        </div>

        {'error' in res ? (
          <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{res.error}</p>
        ) : res.mode === 'awg' ? (
          <>
            <div className="flex items-center gap-5">
              <WireCrossSectionSvg diameterMm={res.d} />
              <div>
                <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight">
                  {fmtRu(res.tot, res.tot < 10 ? 2 : 1)}
                  <span className="text-base font-medium text-slate-500 dark:text-slate-400 ml-1.5">
                    мм²
                  </span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {count > 1 ? `${count} × ${fmtAwg(res.n)} AWG` : `${fmtAwg(res.n)} AWG`}
                </div>
              </div>
            </div>

            <dl className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700/80 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Сечение одного провода</dt>
                <dd className="font-mono font-semibold">{fmtRu(res.s, 2)} мм²</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Диаметр жилы</dt>
                <dd className="font-mono font-semibold">{fmtRu(res.d, 2)} мм</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Стандарт (не меньше)</dt>
                <dd className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {res.sa
                    ? `${fmtRu(res.sa, res.sa < 10 ? (res.sa % 1 ? 2 : 0) : 0)} мм²`
                    : 'больше 240 мм²'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Ближайшее по значению</dt>
                <dd className="font-mono font-semibold">
                  {fmtRu(res.sn, res.sn < 10 ? (res.sn % 1 ? 2 : 0) : 0)} мм²
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <>
            <div className="flex items-center gap-5">
              <WireCrossSectionSvg diameterMm={res.d} />
              <div>
                <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight">
                  {fmtAwg(res.safe)}
                  <span className="text-base font-medium text-slate-500 dark:text-slate-400 ml-1.5">
                    AWG
                  </span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  не тоньше нужного{count > 1 ? `, каждый из ${count} проводов` : ''}
                </div>
              </div>
            </div>

            <dl className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700/80 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Сечение выбранного</dt>
                <dd className="font-mono font-semibold">{fmtRu(res.as, 2)} мм²</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Запас по сечению</dt>
                <dd className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {res.safePct}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Диаметр жилы</dt>
                <dd className="font-mono font-semibold">{fmtRu(res.d, 2)} мм</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Точное расчётное</dt>
                <dd className="font-mono font-semibold">{fmtRu(res.nf, 2)} AWG</dd>
              </div>
            </dl>

            <div className="mt-5 p-3.5 rounded-xl bg-[#F2F4F5] dark:bg-[#0F171C] border border-slate-200 dark:border-slate-700/80 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Ближайший по значению:{' '}
              <strong className="font-mono text-slate-900 dark:text-white">
                {fmtAwg(res.near)} AWG
              </strong>{' '}
              ({fmtRu(res.an, 2)} мм², {res.nearPct}).
              {res.an < res.per && ' Он тоньше требуемого, использовать без снижения тока нельзя.'}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
