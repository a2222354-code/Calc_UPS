import { useState } from 'react';
import { ArrowRight, ChevronDown, Search } from 'lucide-react';
import { BATTERY_CATALOG, BatteryGroup } from '../data/batteries';
import { fmtRu, parseNum } from '../data/wireCalculations';

const GROUP_FILTERS: { id: 'all' | BatteryGroup; label: string }[] = [
  { id: 'all', label: 'Все типы' },
  { id: 'li', label: 'Литиевые и Na-Ion' },
  { id: 'pb', label: 'Свинцово-кислотные' },
  { id: 'ni', label: 'Никелевые' },
];

interface BatteriesReferencePanelProps {
  onApplyToWireCalc: (voltageV: number, currentA: number, label: string) => void;
}

export function BatteriesReferencePanel({
  onApplyToWireCalc,
}: BatteriesReferencePanelProps) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<'all' | BatteryGroup>('all');
  const [openId, setOpenId] = useState<string | null>('lfp');

  const [selectedId, setSelectedId] = useState('lfp');
  const [cellsS, setCellsS] = useState('4');
  const [capacityAh, setCapacityAh] = useState('100');
  const [rateMode, setRateMode] = useState<'std' | 'fast'>('std');

  const selectedBat =
    BATTERY_CATALOG.find((b) => b.id === selectedId) ?? BATTERY_CATALOG[0];

  const handleSelectBat = (id: string) => {
    setSelectedId(id);
    const next = BATTERY_CATALOG.find((b) => b.id === id);
    if (next) {
      setCellsS(String(next.defS));
      setOpenId(next.id);
    }
  };

  const sVal = parseInt(cellsS, 10);
  const ahVal = parseNum(capacityAh);
  const calcValid = sVal >= 1 && sVal <= 60 && ahVal > 0 && ahVal <= 5000;

  const uNom = selectedBat.uNom * sVal;
  const uChg = selectedBat.uChg * sVal;
  const uMin = selectedBat.uMin * sVal;
  const uFloat = selectedBat.uFloat > 0 ? selectedBat.uFloat * sVal : 0;
  const cRate = rateMode === 'fast' ? selectedBat.cFast : selectedBat.cStd;
  const iChg = ahVal * cRate;
  const pChg = uChg * iChg;

  const q = query.trim().toLowerCase();
  const filteredBats = BATTERY_CATALOG.filter((b) => {
    if (group !== 'all' && b.g !== group) return false;
    if (!q) return true;
    const haystack = [b.n, b.shortName, b.s, b.algorithm, ...b.r.flat()]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Interactive Battery Pack Charging Calculator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="text-lg font-semibold tracking-tight">
              Калькулятор параметров зарядки сборки
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {selectedBat.algorithm}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="b-type"
                className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Тип аккумулятора
              </label>
              <select
                id="b-type"
                value={selectedId}
                onChange={(e) => handleSelectBat(e.target.value)}
                className="w-full text-sm font-semibold px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              >
                {BATTERY_CATALOG.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="b-s"
                className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5"
              >
                {selectedBat.g === 'pb'
                  ? 'Банок по 2 В (6 = 12 В, 12 = 24 В)'
                  : 'Ячеек последовательно (S)'}
              </label>
              <input
                id="b-s"
                type="text"
                inputMode="numeric"
                value={cellsS}
                onChange={(e) => setCellsS(e.target.value)}
                className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              />
            </div>

            <div>
              <label
                htmlFor="b-ah"
                className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Ёмкость сборки, А·ч
              </label>
              <input
                id="b-ah"
                type="text"
                inputMode="decimal"
                value={capacityAh}
                onChange={(e) => setCapacityAh(e.target.value)}
                className="w-full font-mono text-xl font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
                Типовые сборки:
              </span>
              {selectedBat.presetsS.map((preset) => (
                <button
                  key={preset.s}
                  type="button"
                  onClick={() => setCellsS(String(preset.s))}
                  className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer min-h-[36px] ${
                    sVal === preset.s
                      ? 'bg-[#FFC400] text-[#18242C] border-[#FFC400]'
                      : 'bg-[#F2F4F5] dark:bg-[#0F171C] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F2F4F5] dark:bg-[#0F171C] border border-slate-200 dark:border-slate-700 rounded-xl">
              <button
                type="button"
                onClick={() => setRateMode('std')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  rateMode === 'std'
                    ? 'bg-white dark:bg-[#18242C] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Щадящий ({fmtRu(selectedBat.cStd, 2)}C)
              </button>
              <button
                type="button"
                onClick={() => setRateMode('fast')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  rateMode === 'fast'
                    ? 'bg-white dark:bg-[#18242C] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Быстрый ({fmtRu(selectedBat.cFast, 2)}C)
              </button>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
            Параметры зарядного устройства ({selectedBat.shortName})
          </div>

          {calcValid ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Напряжение заряда (CV)
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {fmtRu(uChg, 2)} В
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Ток заряда ({fmtRu(cRate, 2)}C)
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold mt-0.5">
                    {fmtRu(iChg, 1)} А
                  </div>
                </div>
              </div>

              <dl className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-700/80 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Номинал сборки</dt>
                  <dd className="font-mono font-semibold">{fmtRu(uNom, 1)} В</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Нижняя отсечка разряда</dt>
                  <dd className="font-mono font-semibold">{fmtRu(uMin, 1)} В</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Буферный режим (Float)</dt>
                  <dd className="font-mono font-semibold">
                    {uFloat > 0 ? `${fmtRu(uFloat, 2)} В` : 'Запрещён / не требуется'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Мощность зарядки</dt>
                  <dd className="font-mono font-semibold">{fmtRu(pChg, 0)} Вт</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Температура при заряде</dt>
                  <dd className="font-mono font-semibold">{selectedBat.tempCharge}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() =>
                  onApplyToWireCalc(
                    Math.round(uChg * 10) / 10,
                    Math.round(iChg * 10) / 10,
                    `${selectedBat.shortName} ${sVal}S (${fmtRu(uChg, 1)} В, ${fmtRu(iChg, 1)} А)`,
                  )
                }
                className="mt-5 w-full px-4 py-3 rounded-xl bg-[#FFC400] hover:bg-[#e8b200] text-[#18242C] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
              >
                <span>Подобрать провод под {fmtRu(iChg, 1)} А</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </>
          ) : (
            <p className="text-sm text-rose-600 dark:text-rose-400">
              Необходимо указать число ячеек от 1 до 60 и ёмкость от 0,1 до 5000 А·ч.
            </p>
          )}
        </aside>
      </section>

      {/* Search & Filter Bar for Battery Reference */}
      <section className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск типа АКБ, химии или назначения (например, LTO)"
              aria-label="Поиск аккумулятора"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F4F5] dark:bg-[#0F171C] border border-slate-200 dark:border-slate-700/80 rounded-xl">
            {GROUP_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setGroup(item.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                  group === item.id
                    ? 'bg-[#FFC400] text-[#18242C]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Battery Reference Cards */}
      {filteredBats.length === 0 ? (
        <div className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          По вашему запросу аккумуляторы не найдены.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {filteredBats.map((b) => {
            const isOpen = openId === b.id;
            return (
              <div
                key={b.id}
                className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : b.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer min-h-[60px]"
                >
                  <div className="min-w-0">
                    <div className="text-base font-bold tracking-tight">{b.n}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-mono">{fmtRu(b.uChg, 2)} В/яч</span>
                      <span aria-hidden="true">·</span>
                      <span>{b.algorithm}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{b.tempCharge}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{b.cycles} циклов</span>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-slate-400 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-3 border-t border-slate-200 dark:border-slate-700/80">
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                      Применение: {b.s}
                    </div>
                    <dl className="space-y-2.5 text-sm">
                      {b.r.map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-xs text-slate-500 dark:text-slate-400">{k}</dt>
                          <dd className="text-slate-800 dark:text-slate-100 mt-0.5 leading-relaxed">
                            {v}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(b.id);
                        setCellsS(String(b.defS));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="mt-4 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Подставить {b.shortName} в калькулятор зарядки ↑
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Summary Comparison Matrix */}
      <section className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
        <h3 className="text-base font-semibold tracking-tight mb-3">
          Сводная таблица параметров зарядки (на 1 ячейку / банку)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4 text-left font-medium">Тип АКБ</th>
                <th className="py-2.5 px-3 text-right font-medium">Номинал</th>
                <th className="py-2.5 px-3 text-right font-medium">Заряд (CV)</th>
                <th className="py-2.5 px-3 text-right font-medium">Буфер</th>
                <th className="py-2.5 px-3 text-right font-medium">Отсечка</th>
                <th className="py-2.5 px-3 text-left font-medium">Ток станд.</th>
                <th className="py-2.5 pl-3 text-left font-medium">t° заряда</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {BATTERY_CATALOG.map((b) => (
                <tr
                  key={b.id}
                  onClick={() => handleSelectBat(b.id)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-2.5 pr-4 font-semibold whitespace-nowrap">{b.shortName}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{fmtRu(b.uNom, 2)} В</td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    {fmtRu(b.uChg, 2)} В
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {b.uFloat > 0 ? `${fmtRu(b.uFloat, 2)} В` : '—'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">{fmtRu(b.uMin, 2)} В</td>
                  <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                    {fmtRu(b.cStd, 2)}C
                  </td>
                  <td className="py-2.5 pl-3 font-mono whitespace-nowrap">{b.tempCharge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
