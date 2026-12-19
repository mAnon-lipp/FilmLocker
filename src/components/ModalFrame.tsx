import type { ReactNode } from 'react';

const DEFAULT_PANEL_CLASS =
  'relative my-8 w-full max-w-dialog rounded-r-2xl rounded-bl-2xl bg-paper p-6 pt-8 shadow-xl sm:p-9';

export default function ModalFrame({
  accentClassName,
  panelClassName = DEFAULT_PANEL_CLASS,
  children,
}: {
  accentClassName: string;
  panelClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink-soft p-4 text-ink">
      <div className={panelClassName}>
        <span
          aria-hidden="true"
          className={`absolute -top-7 left-0 h-7 w-28 rounded-t-xl ${accentClassName}`}
        />
        {children}
      </div>
    </div>
  );
}
