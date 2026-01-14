/**
 * Footer component
 */

import React from 'react';
import { APP_CONFIG } from '../../../config/app.config';

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-white px-6 py-3 text-sm text-slate-500">
      © {new Date().getFullYear()} {APP_CONFIG.APP_NAME}. All rights reserved.
    </footer>
  );
};

export default Footer;
