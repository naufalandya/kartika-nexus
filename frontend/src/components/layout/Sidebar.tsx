import React from 'react';
import { Shield, X } from 'lucide-react';
import { HELP_ITEM, NAV, type NavItem } from './nav';
import { navigate } from '../../lib/router';

function Item({
  item,
  active,
  onPick,
  showPurpose = false,
}: {
  item: NavItem;
  active: boolean;
  onPick: () => void;
  showPurpose?: boolean;
}) {
  const Icon = item.icon;
  return (
    <a
      href={`#/${item.path}`}
      aria-current={active ? 'page' : undefined}
      onClick={(e) => {
        e.preventDefault();
        navigate(item.path);
        onPick();
      }}
      className={`group relative flex items-start gap-2.5 px-3 py-2 rounded-xl transition-colors duration-150 ${
        active ? 'bg-brand-50 text-brand-800' : 'text-ink-soft hover:bg-canvas hover:text-ink'
      }`}
    >
      {active && (
        <span aria-hidden className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-brand-700" />
      )}
      <Icon
        className={`w-[18px] h-[18px] mt-[1px] shrink-0 ${active ? 'text-brand-700' : 'text-ink-mute group-hover:text-ink-soft'}`}
        strokeWidth={1.75}
      />
      <span className="min-w-0">
        <span className={`block text-base truncate ${active ? 'font-semibold' : 'font-medium'}`}>
          {item.label}
        </span>
        {showPurpose && <span className="block text-xs text-ink-mute mt-0.5">{item.purpose}</span>}
      </span>
    </a>
  );
}

export function SidebarNav({
  activePath,
  onPick,
  showPurpose = false,
}: {
  activePath: string;
  onPick: () => void;
  showPurpose?: boolean;
}) {
  return (
    <nav aria-label="Menu utama" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {NAV.map((group) => (
        <div key={group.label}>
          <p className="eyebrow px-3 mb-1.5">{group.label}</p>
          <div className="space-y-0.5">
            {group.items.map((item) => (
              <Item
                key={item.path}
                item={item}
                active={activePath === item.path}
                onPick={onPick}
                showPurpose={showPurpose}
              />
            ))}
          </div>
        </div>
      ))}

      <div className="pt-4 border-t border-line">
        <Item
          item={HELP_ITEM}
          active={activePath === HELP_ITEM.path}
          onPick={onPick}
          showPurpose={showPurpose}
        />
      </div>
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-5 h-16 border-b border-line shrink-0">
      <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-700 text-white shrink-0">
        <Shield className="w-[18px] h-[18px]" strokeWidth={2} />
      </span>
      <span className="min-w-0">
        <span className="block text-base font-bold tracking-[-0.01em] leading-tight">KARTIKA NEXUS</span>
        <span className="block text-xs text-ink-mute leading-tight">Pussiberad TNI AD</span>
      </span>
    </div>
  );
}

/** Permanent rail on desktop. */
export function Sidebar({ activePath }: { activePath: string }) {
  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[244px] flex-col bg-surface border-r border-line z-30 no-print">
      <Brand />
      <SidebarNav activePath={activePath} onPick={() => {}} />
      <div className="px-5 py-3 border-t border-line text-xs text-ink-mute">v1.0 &middot; C5ISR Nusantara</div>
    </aside>
  );
}

/** Slide-over on mobile — same nav, plus the "what is this page for" line. */
export function MobileNav({
  open,
  activePath,
  onClose,
}: {
  open: boolean;
  activePath: string;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="lg:hidden fixed inset-0 z-50 flex no-print">
      <button type="button" aria-label="Tutup menu" onClick={onClose} className="absolute inset-0 bg-ink/25 animate-fadeIn" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu utama"
        className="relative w-[288px] max-w-[85vw] h-full bg-surface flex flex-col shadow-pop animate-slideIn"
      >
        <div className="flex items-center justify-between border-b border-line pr-3">
          <div className="flex-1">
            <Brand />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="p-2 rounded-lg text-ink-mute hover:text-ink hover:bg-canvas"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <SidebarNav activePath={activePath} onPick={onClose} showPurpose />
      </div>
    </div>
  );
}
