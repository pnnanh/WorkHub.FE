/**
 * Spinner component
 */

import React from 'react';
import clsx from 'clsx';

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: number;
  thickness?: number;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 20, thickness = 2, className, ...props }) => {
  const style = {
    width: size,
    height: size,
    borderWidth: thickness,
  } as React.CSSProperties;

  return (
    <div
      className={clsx('inline-block animate-spin rounded-full border-solid border-slate-300 border-t-slate-900', className)}
      style={style}
      {...props}
    />
  );
};

export default Spinner;
