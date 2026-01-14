/**
 * Full-page loading indicator
 */

import React from 'react';
import Spinner from '../ui/Spinner';

const Loading: React.FC = () => {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <Spinner size={32} thickness={3} />
    </div>
  );
};

export default Loading;
