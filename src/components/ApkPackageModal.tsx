import { Download, FileArchive, Image as ImageIcon, X } from 'lucide-react';

interface ApkPackageModalProps {
  open: boolean;
  onClose: () => void;
}

export function ApkPackageModal({ open, onClose }: ApkPackageModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apk-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#18242C] border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
          <div>
            <h2 id="apk-modal-title" className="text-xl font-bold tracking-tight">
              Пакет CalcWire для Android APK
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Аудит репозитория GitHub, адаптивная иконка лаунчера и обновлённый офлайн-интерфейс
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Icon Previews across Android Launcher Shapes */}
        <div className="mt-5">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
            Превью новой иконки APK (adaptive-icon + mipmap mdpi–xxxhdpi)
          </div>
          <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-[#F2F4F5] dark:bg-[#0F171C] border border-slate-200 dark:border-slate-700/80">
            <div className="flex flex-col items-center gap-2">
              <img
                src="/icon-512.png"
                alt="Квадратная скруглённая иконка CalcWire"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl shadow-sm"
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">Squircle / One UI</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <img
                src="/icon-512.png"
                alt="Круглая иконка CalcWire"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full shadow-sm"
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">Круг / Pixel</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <img
                src="/icon.svg"
                alt="Адаптивная векторная иконка CalcWire"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shadow-sm"
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">Вектор API 26+</span>
            </div>
          </div>
        </div>

        {/* Repository Audit Summary */}
        <div className="mt-5 space-y-3 text-sm">
          <div className="font-semibold">Что проанализировано и обновлено в CalcWire:</div>
          <ul className="space-y-2 text-slate-600 dark:text-slate-300 leading-relaxed">
            <li>
              <strong className="text-slate-900 dark:text-white">Архитектура:</strong> Android WebView-оболочка (
              <span className="font-mono text-xs">MainActivity.java</span>, <span className="font-mono text-xs">minSdk 21</span> /{' '}
              <span className="font-mono text-xs">targetSdk 34</span>, офлайн{' '}
              <span className="font-mono text-xs">assets/index.html</span>) с автосборкой APK через GitHub Actions.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">Добавлена иконка APK:</strong> В{' '}
              <span className="font-mono text-xs">AndroidManifest.xml</span> прописаны{' '}
              <span className="font-mono text-xs">android:icon</span> и <span className="font-mono text-xs">android:roundIcon</span>, добавлены векторные слои{' '}
              <span className="font-mono text-xs">mipmap-anydpi-v26</span> и PNG во все плотности от <span className="font-mono text-xs">mdpi</span> (48px) до{' '}
              <span className="font-mono text-xs">xxxhdpi</span> (192px).
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">Добавлено меню «Аккумуляторы и зарядка»:</strong> В офлайн{' '}
              <span className="font-mono text-xs">app/src/main/assets/index.html</span> добавлен полный справочник по 9 современным типам АКБ (LiFePO4, Li-Ion NMC, Li-Po, LTO, Na-Ion, AGM, GEL, EFB/Ca-Ca, Ni-MH/Ni-Cd) и калькулятор параметров зарядки с переходом в расчёт сечения провода.
            </li>
          </ul>
        </div>

        {/* Download Actions */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-3">
          <a
            href="/CalcWire-APK-Update.zip"
            download="CalcWire-APK-Update.zip"
            className="flex-1 px-4 py-3 rounded-xl bg-[#FFC400] hover:bg-[#e8b200] text-[#18242C] text-sm font-semibold flex items-center justify-center gap-2 transition-colors min-h-[44px]"
          >
            <FileArchive className="w-4 h-4 shrink-0" />
            <span>Скачать Android-проект (.zip)</span>
          </a>

          <a
            href="/icon-512.png"
            download="calcwire-icon-512.png"
            className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold flex items-center justify-center gap-2 transition-colors min-h-[44px]"
          >
            <ImageIcon className="w-4 h-4 shrink-0" />
            <span>Иконка 512×512 PNG</span>
            <Download className="w-4 h-4 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
}
