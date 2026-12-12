import { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { CABLES_CATALOG, CableGroup } from '../data/wireCalculations';

const GROUP_LABELS: { id: 'all' | CableGroup; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'p', label: 'Силовые' },
  { id: 'm', label: 'Установочные' },
  { id: 'f', label: 'Гибкие и шнуры' },
  { id: 'v', label: 'Воздушные' },
];

export function CablesReferencePanel() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<'all' | CableGroup>('all');
  const [openKey, setOpenKey] = useState<string | null>(CABLES_CATALOG[0].n);

  const q = query.trim().toLowerCase();
  const filtered = CABLES_CATALOG.filter((c) => {
    if (group !== 'all' && c.g !== group) return false;
    if (!q) return true;
    return `${c.n} ${c.s}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск марки кабеля (например, ВВГ)"
              aria-label="Поиск марки кабеля"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F2F4F5] dark:bg-[#0F171C] text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC400]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F4F5] dark:bg-[#0F171C] border border-slate-200 dark:border-slate-700/80 rounded-xl">
            {GROUP_LABELS.map((item) => (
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

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
          Типовые характеристики приведены по ГОСТ и техническим описаниям производителей. Для конкретного изделия необходимо сверять маркировку и ТУ.
        </p>
      </section>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          По вашему запросу кабели не найдены.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((c) => {
            const isOpen = openKey === c.n;
            return (
              <div
                key={c.n}
                className="bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700/80 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenKey(isOpen ? null : c.n)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer min-h-[56px]"
                >
                  <div className="min-w-0">
                    <div className="text-base font-bold tracking-tight">{c.n}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {c.s}
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-slate-400 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <dl className="px-5 pb-5 pt-3 border-t border-slate-200 dark:border-slate-700/80 space-y-2.5 text-sm">
                    {c.r.map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-xs text-slate-500 dark:text-slate-400">{k}</dt>
                        <dd className="text-slate-800 dark:text-slate-100 mt-0.5 leading-relaxed">
                          {v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
