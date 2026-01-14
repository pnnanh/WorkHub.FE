/**
 * Separator component
 */

import React from 'react';
import clsx from 'clsx';

export type SeparatorProps = React.HTMLAttributes<HTMLHRElement>;

export const Separator: React.FC<SeparatorProps> = ({ className, ...props }) => (
  <hr className={clsx('my-4 border-slate-200', className)} {...props} />
);

export default Separator;
