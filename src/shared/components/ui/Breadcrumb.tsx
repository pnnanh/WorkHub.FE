/**
 * Breadcrumb component
 */

import React from 'react';
import clsx from 'clsx';
import { Link } from 'react-router-dom';
import { MdChevronRight } from 'react-icons/md';
import { IoChevronBack } from 'react-icons/io5';
import { useTranslation } from 'react-i18next';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  title?: string;
  showBackButton?: boolean;
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  title,
  showBackButton = true,
  className,
}) => {
  const { t } = useTranslation('common');

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <div className={clsx('flex items-center justify-between py-4', className)}>
      <div className="flex items-center gap-3">
        {showBackButton && (
          <button
            type="button"
            onClick={handleGoBack}
            className={clsx(
              'p-2 rounded-full transition-all duration-200',
              'bg-(--muted) text-(--foreground)',
              'hover:bg-(--primary) hover:text-(--primary-foreground)'
            )}
            aria-label={t('a11y.goBack')}
          >
            <IoChevronBack className="w-5 h-5" />
          </button>
        )}

        <div>
          {title && (
            <h1 className="text-xl font-bold text-(--foreground) dark:text-white mb-2">
              {title}
            </h1>
          )}

          <nav aria-label={t('a11y.breadcrumb')} className="flex items-center gap-1 text-sm">
            {items.map((item, index) => (
              <React.Fragment key={index}>
                {item.href ? (
                  <Link
                    to={item.href}
                    className={clsx(
                      'transition-colors duration-200 px-2 py-1 rounded',
                      'text-(--muted-foreground)',
                      'hover:text-(--primary) hover:underline'
                    )}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-(--foreground) dark:text-slate-200 font-semibold px-2 py-1">
                    {item.label}
                  </span>
                )}

                {index < items.length - 1 && (
                  <MdChevronRight className="w-4 h-4 text-(--muted-foreground) mx-1" />
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Breadcrumb;
