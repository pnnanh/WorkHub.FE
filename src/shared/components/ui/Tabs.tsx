/**
 * Tabs component (controlled) with smooth animations and theme colors
 */

import React from 'react';
import clsx from 'clsx';

export interface TabItem {
  value: string;
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  variant?: 'default' | 'pills' | 'underline';
}

export const Tabs: React.FC<TabsProps> = ({ tabs, value, onChange, className, variant = 'default' }) => {
  const activeTab = tabs.find((t) => t.value === value) || tabs[0];
  const activeIndex = Math.max(0, tabs.findIndex((tab) => tab.value === value));

  return (
    <div className={clsx('w-full', className)}>
      {variant === 'pills' ? (
        <div className="flex items-center gap-2 p-1 bg-muted rounded-full relative">
          <div
            className={clsx(
              'absolute h-[85%] w-auto transition-all duration-500 ease-out rounded-full',
              'bg-primary z-0'
            )}
            style={{
              left: `calc(${activeIndex * (100 / tabs.length)}% + 0.25rem)`,
              width: `calc(${100 / tabs.length}% - 0.5rem)`
            }}
          />
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => onChange(tab.value)}
              className={clsx(
                'relative px-4 py-2 text-sm font-medium transition-all duration-300 z-10 rounded-full',
                value === tab.value
                  ? 'text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 border-b border-border">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => onChange(tab.value)}
              className={clsx(
                'relative px-3 py-2 text-sm font-medium transition-all duration-300',
                'after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-primary',
                value === tab.value
                  ? 'text-primary after:w-full'
                  : 'text-muted-foreground after:w-0 hover:text-foreground',
                'after:transition-all after:duration-300'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}
      <div className="py-4 animate-in fade-in-0 duration-300">
        {activeTab?.content}
      </div>
    </div>
  );
};

export default Tabs;
