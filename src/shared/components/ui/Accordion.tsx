/**
 * Simple accordion using <details>
 */

import React from 'react';
import clsx from 'clsx';

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({ items, className }) => {
  return (
    <div className={clsx('space-y-2', className)}>
      {items.map((item) => (
        <details key={item.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <summary className="cursor-pointer select-none px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50">
            {item.title}
          </summary>
          <div className="border-t border-slate-200 px-4 py-3 text-sm text-slate-700">{item.content}</div>
        </details>
      ))}
    </div>
  );
};

export default Accordion;
