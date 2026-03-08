/**
 * Table components
 */

import React from 'react';
import clsx from 'clsx';

export type TableProps = React.TableHTMLAttributes<HTMLTableElement>;
export type TableSectionProps = React.HTMLAttributes<HTMLTableSectionElement>;
export type TableRowProps = React.HTMLAttributes<HTMLTableRowElement>;
export type TableCellProps = React.TdHTMLAttributes<HTMLTableCellElement>;
export type TableHeadCellProps = React.ThHTMLAttributes<HTMLTableHeaderCellElement>;

export const Table: React.FC<TableProps> = ({ className, ...props }) => (
  <div className="w-full overflow-x-auto">
    <table className={clsx('min-w-full border-collapse text-left text-sm text-(--foreground)', className)} {...props} />
  </div>
);

export const TableHeader: React.FC<TableSectionProps> = ({ className, ...props }) => (
  <thead className={clsx('bg-(--muted)', className)} {...props} />
);

export const TableBody: React.FC<TableSectionProps> = ({ className, ...props }) => (
  <tbody className={clsx('divide-y divide-(--border)', className)} {...props} />
);

export const TableRow: React.FC<TableRowProps> = ({ className, ...props }) => (
  <tr className={clsx('hover:bg-(--muted)', className)} {...props} />
);

export const TableHead: React.FC<TableHeadCellProps> = ({ className, ...props }) => (
  <th className={clsx('px-4 py-3 text-xs font-semibold uppercase tracking-wide text-(--muted-foreground)', className)} {...props} />
);

export const TableCell: React.FC<TableCellProps> = ({ className, ...props }) => (
  <td className={clsx('px-4 py-3 text-sm text-(--foreground)', className)} {...props} />
);

export default Table;
