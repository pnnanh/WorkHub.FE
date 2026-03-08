/**
 * Separator component with theme colors
 */

import React from 'react';
import clsx from 'clsx';

export type SeparatorProps = React.HTMLAttributes<HTMLHRElement>;

export const Separator: React.FC<SeparatorProps> = ({ className, ...props }) => (
  <hr
    className={clsx(
      'my-4 border-0 border-t border-border transition-colors duration-300',
      className
    )}
    {...props}
  />
);

export default Separator;
