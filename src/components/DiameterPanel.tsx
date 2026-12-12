import { useState } from 'react';
import {
  MaterialType,
  ampFor,
  areaToAwg,
  areaToDia,
  diaToArea,
  fmtAwg,
  fmtNumInput,
  fmtRu,
  parseNum,
  stdAtLeast,
} from '../data/wireCalculations';
import { WireCrossSectionSvg } from './WireCrossSectionSvg';

function formatAwgHint(s: number): string {
  const n = Math.floor(areaToAwg(s) + 1e-9);
  return n < -3 || n > 40 ? '' : `≈ ${fmtAwg(n)} AWG (не тоньше)`;
}

export function DiameterPanel() {
  const [dia, setDia] = useState('4');
  const [sec, setSec] = useState(() => fmtNumInput(diaToArea(4)));
  const [mat, setMat] = useState<MaterialType>('cu');
  const [lay, setLay] = useState('1');
  const [strandCount, setStrandCount] = useState('19');
  const [strandDia, setStrandDia] = useState('0,5');

  const handleDiaChange = (val: string) => {
    setDia(val);
    const d = parseNum(val);
    if (d > 0) setSec(fmtNumInput(diaToArea(d)));
  };

  const handleSecChange = (val: string) => {
    setSec(val);
    const s = parseNum(val);
    if (s > 0) setDia(fmtNumInput(areaToDia(s)));
  };

  const sVal = parseNum(sec);
  const dVal = parseNum(dia);
  const validSolid = sVal > 0 && dVal > 0;
  const ampSolid = validSolid ? ampFor(mat, parseInt(lay, 10), sVal) : null;
  const stdSolid = validSolid ? stdAtLeast(sVal) : null;

  const nStrands = parseInt(strandCount, 10);
  const dStrand = parseNum(strandDia);
  const validMulti = nStrands >= 1 && dStrand > 0;
  const multiArea = validMulti ? nStrands * diaToArea(dStrand) : 0;
  const multiStd = validMulti ? stdAtLeast(multiArea) : null;
  const multiAmp = validMulti ? ampFor(mat, parseInt(lay, 10), multiArea) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-6">
        <section className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="text-lg font-semibold tracking-tight">Сплошная круглая жила</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">S = π · d² / 4</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="sec"
                className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Сечение, мм²
              </label>
              <input
                id="sec"
                type="text"
                inputMode="decimal"
                value={sec}
                onChange={(e) => handleSecChange(e.target.value)}
                className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              />
            </div>

            <div>
              <label
                htmlFor="dia"
                className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Диаметр жилы, мм
              </label>
              <input
                id="dia"
                type="text"
                inputMode="decimal"
                value={dia}
                onChange={(e) => handleDiaChange(e.target.value)}
                className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
            При изменении любого поля второе пересчитывается автоматически без изоляции (чистая токопроводящая жила).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 pt-5 border-t border-slate-200 dark:border-slate-700/80">
            <div>
              <label
                htmlFor="c-mat"
                className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Материал жилы
              </label>
              <select
                id="c-mat"
                value={mat}
                onChange={(e) => setMat(e.target.value as MaterialType)}
                className="w-full text-sm font-semibold px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              >
                <option value="cu">Медь (Cu)</option>
                <option value="al">Алюминий (Al)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="c-lay"
                className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Способ прокладки (ПУЭ)
              </label>
              <select
                id="c-lay"
                value={lay}
                onChange={(e) => setLay(e.target.value)}
                className="w-full text-sm font-semibold px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              >
                <option value="1">Открыто, одиночные провода</option>
                <option value="2">В трубе, 2 одножильных</option>
                <option value="3">В трубе, 3 одножильных</option>
                <option value="4">Многожильный, 2 жилы</option>
                <option value="5">Многожильный, 3 жилы</option>
              </select>
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="text-lg font-semibold tracking-tight">Многопроволочная жила</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">ПуГВ, ПВС, КГ</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="sn"
                className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Число проволок
              </label>
              <input
                id="sn"
                type="text"
                inputMode="numeric"
                value={strandCount}
                onChange={(e) => setStrandCount(e.target.value)}
                className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              />
            </div>

            <div>
              <label
                htmlFor="sd"
                className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Диаметр одной проволоки, мм
              </label>
              <input
                id="sd"
                type="text"
                inputMode="decimal"
                value={strandDia}
                onChange={(e) => setStrandDia(e.target.value)}
                className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              />
            </div>
          </div>

          {validMulti ? (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Суммарное сечение</div>
                <div className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {fmtRu(multiArea, 2)} мм²
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {formatAwgHint(multiArea)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Допустимый ток</div>
                <div className="font-mono text-lg font-bold mt-0.5">
                  {multiAmp ? `${multiAmp.a} А` : 'Нет в ПУЭ'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {multiAmp && !multiAmp.exact ? `по ${fmtRu(multiAmp.s, multiAmp.s % 1 ? 1 : 0)} мм²` : 'таблица ПУЭ 1.3.4–1.3.5'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Эквивалент сплошной</div>
                <div className="font-mono text-lg font-bold mt-0.5">
                  {fmtRu(areaToDia(multiArea), 2)} мм
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Стандарт: {multiStd ? `${fmtRu(multiStd, multiStd < 10 ? (multiStd % 1 ? 2 : 0) : 0)} мм²` : '> 240 мм²'}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-rose-600 dark:text-rose-400 mt-4">
              Необходимо ввести корректное число и диаметр проволок.
            </p>
          )}
        </section>
      </div>

      <aside className="lg:col-span-5 bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4">
          Результат расчёта сплошной жилы
        </div>

        {validSolid ? (
          <>
            <div className="flex items-center gap-5">
              <WireCrossSectionSvg diameterMm={dVal} material={mat} />
              <div className="min-w-0">
                <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight">
                  {fmtRu(sVal, sVal < 10 ? 2 : 1)}
                  <span className="text-base font-medium text-slate-500 dark:text-slate-400 ml-1.5">
                    мм²
                  </span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Диаметр {fmtRu(dVal, 2)} мм {formatAwgHint(sVal) ? `· ${formatAwgHint(sVal)}` : ''}
                </div>
              </div>
            </div>

            <dl className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700/80 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Допустимый ток (ПУЭ)</dt>
                <dd className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {ampSolid ? `${ampSolid.a} А` : 'вне таблицы (> 150 мм²)'}
                </dd>
              </div>
              {ampSolid && !ampSolid.exact && (
                <div className="flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <dt>Ближайшее меньшее табличное</dt>
                  <dd className="font-mono">{fmtRu(ampSolid.s, ampSolid.s % 1 ? 1 : 0)} мм²</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Стандарт ГОСТ (не меньше)</dt>
                <dd className="font-mono font-semibold">
                  {stdSolid
                    ? `${fmtRu(stdSolid, stdSolid < 10 ? (stdSolid % 1 ? 2 : 0) : 0)} мм²`
                    : 'больше 240 мм²'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Точный AWG эквивалент</dt>
                <dd className="font-mono font-semibold">
                  {fmtRu(areaToAwg(sVal), 2)} AWG
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="text-sm text-rose-600 dark:text-rose-400">
            Необходимо ввести положительный диаметр или сечение жилы.
          </p>
        )}
      </aside>
    </div>
  );
}
