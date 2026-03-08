/**
 * Accordion component with smooth animations and theme colors
 */

import React from 'react';
import clsx from 'clsx';
import { FaChevronDown } from 'react-icons/fa6';

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  className?: string;
  defaultOpenId?: string | null;
}

export const Accordion: React.FC<AccordionProps> = ({ items, className, defaultOpenId = null }) => {
  const [openId, setOpenId] = React.useState<string | null>(defaultOpenId);

  return (
    <div className={clsx('space-y-3', className)}>
      {items.map((item) => (
        <div
          key={item.id}
          className="overflow-hidden rounded-lg border border-border bg-card hover:border-primary transition-all duration-300"
        >
          <button
            onClick={() => setOpenId(openId === item.id ? null : item.id)}
            className={clsx('w-full cursor-pointer select-none px-4 py-3 text-sm font-semibold flex items-center justify-between text-foreground hover:bg-muted transition-colors duration-200')}
            aria-expanded={openId === item.id}
            aria-controls={`accordion-panel-${item.id}`}
          >
            <span>{item.title}</span>
            <FaChevronDown
              className={clsx(
                'text-[1rem] text-muted-foreground transition-all duration-300',
                openId === item.id && 'rotate-180 text-primary'
              )}
            />
          </button>
          <div
            id={`accordion-panel-${item.id}`}
            className={clsx(
              'overflow-hidden transition-all duration-300 ease-in-out',
              openId === item.id ? 'max-h-96' : 'max-h-0'
            )}
          >
            <div className="border-t border-border px-4 py-3 text-sm text-foreground">
              {item.content}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Accordion;
