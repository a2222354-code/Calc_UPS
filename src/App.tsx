import { useEffect, useState } from 'react';
import {
  BatteryCharging,
  BookOpen,
  CircleDot,
  Moon,
  Ruler,
  Sun,
  Zap,
} from 'lucide-react';
import { ApkPackageModal } from './components/ApkPackageModal';
import { AwgConverterPanel } from './components/AwgConverterPanel';
import { BatteriesReferencePanel } from './components/BatteriesReferencePanel';
import { CablesReferencePanel } from './components/CablesReferencePanel';
import { DiameterPanel } from './components/DiameterPanel';
import { LoadPresetPayload, LoadSizingPanel } from './components/LoadSizingPanel';

type TabMode = 'diameter' | 'load' | 'awg' | 'cables' | 'batteries';

const TABS: {
  id: TabMode;
  navLabel: string;
  mobileLabel: string;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'diameter',
    navLabel: 'Диаметр',
    mobileLabel: 'Диаметр',
    title: 'Диаметр и сечение провода',
    subtitle: 'Взаимный пересчёт для сплошной и многопроволочной жилы с допустимым током по ПУЭ.',
  },
  {
    id: 'load',
    navLabel: 'По току',
    mobileLabel: 'По току',
    title: 'Подбор сечения по току или мощности',
    subtitle: 'Проверка по длительному нагреву (ПУЭ 1.3.4–1.3.5) и падению напряжения на линии.',
  },
  {
    id: 'awg',
    navLabel: 'AWG',
    mobileLabel: 'AWG',
    title: 'Пересчёт AWG в мм²',
    subtitle: 'Калькулятор калибров от 4/0 до 40 AWG, параллельные линии и интерактивная таблица.',
  },
  {
    id: 'cables',
    navLabel: 'Кабели',
    mobileLabel: 'Кабели',
    title: 'Справочник кабелей и проводов',
    subtitle: 'Типовые марки для стационарной прокладки, щитов, улицы и подвижных подключений.',
  },
  {
    id: 'batteries',
    navLabel: 'Аккумуляторы',
    mobileLabel: 'АКБ',
    title: 'Современные аккумуляторы и зарядка',
    subtitle: 'Параметры заряда, напряжения отсечки, токи и калькулятор для сборок LiFePO4, Li-Ion, LTO, Na-Ion, AGM и GEL.',
  },
];

export default function App() {
  const [mode, setMode] = useState<TabMode>('diameter');
  const [apkOpen, setApkOpen] = useState(false);
  const [loadPreset, setLoadPreset] = useState<LoadPresetPayload | null>(null);
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('calcwire-theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('calcwire-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('calcwire-theme', 'light');
    }
  }, [dark]);

  const activeTab = TABS.find((t) => t.id === mode) ?? TABS[0];

  const handleApplyBatteryToWire = (
    voltageV: number,
    currentA: number,
    label: string,
  ) => {
    setLoadPreset({
      known: 'I',
      val: String(currentA).replace('.', ','),
      net: 'dc',
      u: String(voltageV).replace('.', ','),
      sourceLabel: label,
    });
    setMode('load');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderMobileIcon = (id: TabMode) => {
    const cls = 'w-5 h-5 shrink-0';
    switch (id) {
      case 'diameter':
        return <CircleDot className={cls} />;
      case 'load':
        return <Zap className={cls} />;
      case 'awg':
        return <Ruler className={cls} />;
      case 'cables':
        return <BookOpen className={cls} />;
      case 'batteries':
        return <BatteryCharging className={cls} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F4F5] dark:bg-[#0F171C] text-[#18242C] dark:text-[#EAF0F3] pb-20 md:pb-0">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#18242C]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-700/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setMode('diameter');
            }}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            <img
              src="/icon.svg"
              alt="Иконка Calc UPS"
              className="w-8 h-8 rounded-lg shrink-0"
            />
            <span>Calc UPS</span>
          </a>

          <nav
            aria-label="Основные разделы"
            className="hidden md:flex items-center gap-6"
          >
            {TABS.map((t) => {
              const active = mode === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMode(t.id)}
                  className={`py-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#FFC400] text-[#18242C] dark:text-white'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.navLabel}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setApkOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#FFC400] hover:bg-[#e8b200] text-[#18242C] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            APK и иконка
          </button>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main id="top" className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              {activeTab.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1.5">
              {activeTab.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'Включить светлую тему' : 'Включить тёмную тему'}
            className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#18242C] text-xs font-semibold flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            {dark ? (
              <>
                <Sun className="w-4 h-4 text-[#FFC400]" />
                <span>Светлая тема</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" />
                <span>Тёмная тема</span>
              </>
            )}
          </button>
        </div>

        {mode === 'diameter' && <DiameterPanel />}
        {mode === 'load' && (
          <LoadSizingPanel
            preset={loadPreset}
            onConsumePreset={() => setLoadPreset(null)}
          />
        )}
        {mode === 'awg' && <AwgConverterPanel />}
        {mode === 'cables' && <CablesReferencePanel />}
        {mode === 'batteries' && (
          <BatteriesReferencePanel onApplyToWireCalc={handleApplyBatteryToWire} />
        )}

        <footer className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-4xl">
          Диаметр d = 0,127 × 92^((36 − n) / 39) мм, сечение S = π·d²/4. Допустимые токи взяты из таблиц ПУЭ 1.3.4 и 1.3.5 (жила +65 °C, воздух +25 °C) без поправок на групповую прокладку. Параметры зарядки АКБ приведены ориентировочно по типовым даташитам: для конкретной батареи необходимо сверять паспорт производителя и настройки BMS, а для ответственных линий результат следует проверять у специалиста.
        </footer>
      </main>

      {/* Mobile Bottom Thumb Navigation */}
      <nav
        aria-label="Мобильное меню"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#18242C]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-700/80 grid grid-cols-5 h-16"
      >
        {TABS.map((t) => {
          const active = mode === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setMode(t.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 cursor-pointer transition-colors ${
                active
                  ? 'text-[#18242C] dark:text-[#FFC400]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {renderMobileIcon(t.id)}
              <span className="text-[10px] font-semibold tracking-tight truncate max-w-full">
                {t.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      <ApkPackageModal open={apkOpen} onClose={() => setApkOpen(false)} />
    </div>
  );
}
