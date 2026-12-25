import React from 'react';

export function Card({
  children,
  className = '',
  as: Tag = 'section',
}: {
  children: React.ReactNode;
  className?: string;
  as?: 'section' | 'div' | 'article';
}) {
  return <Tag className={`card ${className}`}>{children}</Tag>;
}

/**
 * Card header: a title, one optional supporting line, and actions.
 * The supporting line is capped on purpose — if it needs a paragraph,
 * it belongs behind an <InfoDot /> or in a drawer.
 */
export function CardHead({
  title,
  hint,
  icon,
  actions,
}: {
  title: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3 px-5 sm:px-6 py-4 border-b border-line">
      <div className="flex items-start gap-2.5 min-w-0">
        {icon && <span className="text-ink-mute mt-0.5 shrink-0">{icon}</span>}
        <div className="min-w-0">
          <h2 className="truncate">{title}</h2>
          {hint && <p className="text-xs text-ink-mute mt-0.5 line-clamp-1">{hint}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}

export function CardBody({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`px-5 sm:px-6 py-5 ${className}`}>{children}</div>;
}
