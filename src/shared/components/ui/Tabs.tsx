/**
 * Tabs component (controlled)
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
}

export const Tabs: React.FC<TabsProps> = ({ tabs, value, onChange, className }) => {
  const activeTab = tabs.find((t) => t.value === value) || tabs[0];

  return (
    <div className={clsx('w-full', className)}>
      <div className="flex items-center gap-2 border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => onChange(tab.value)}
            className={clsx(
              'px-3 py-2 text-sm font-medium transition-colors',
              value === tab.value
                ? 'border-b-2 border-slate-900 text-slate-900'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="py-4">{activeTab?.content}</div>
    </div>
  );
};

export default Tabs;
