/**
 * Pagination component
 */

import React from 'react';
import clsx from 'clsx';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showFirstLast?: boolean;
  maxVisiblePages?: number;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  showFirstLast = true,
  maxVisiblePages = 5,
}) => {
  const { t } = useTranslation('common');

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const halfVisible = Math.floor(maxVisiblePages / 2);

    let startPage = Math.max(1, currentPage - halfVisible);
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    if (showFirstLast && startPage > 1) {
      pages.push(1);
      if (startPage > 2) pages.push('...');
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    if (showFirstLast && endPage < totalPages) {
      if (endPage < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  const handlePrevious = () => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) onPageChange(currentPage + 1);
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex items-center justify-center gap-2 flex-wrap">
      <button
        onClick={handlePrevious}
        disabled={currentPage === 1}
        aria-label={t('pagination.previousPage')}
        className={clsx(
          'p-2 rounded-lg transition-all duration-200',
          'text-foreground',
          currentPage === 1
            ? 'opacity-50 cursor-not-allowed'
            : 'hover:bg-muted hover:text-primary'
        )}
      >
        <HiChevronLeft className="text-lg" />
      </button>

      <div className="flex items-center gap-1">
        {pageNumbers.map((page, index) => (
          <React.Fragment key={index}>
            {page === '...' ? (
              <span className="px-3 py-2 text-muted-foreground">
                ...
              </span>
            ) : (
              <button
                onClick={() => onPageChange(page as number)}
                aria-label={t('pagination.goToPage', { page })}
                className={clsx(
                  'px-3 py-2 rounded-lg font-medium transition-all duration-200 text-sm',
                  currentPage === page
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-muted text-foreground hover:bg-primary hover:text-primary-foreground hover:shadow-md'
                )}
              >
                {page}
              </button>
            )}
          </React.Fragment>
        ))}
      </div>

      <button
        onClick={handleNext}
        disabled={currentPage === totalPages}
        aria-label={t('pagination.nextPage')}
        className={clsx(
          'p-2 rounded-lg transition-all duration-200',
          'text-foreground',
          currentPage === totalPages
            ? 'opacity-50 cursor-not-allowed'
            : 'hover:bg-muted hover:text-primary'
        )}
      >
        <HiChevronRight className="text-lg" />
      </button>
    </div>
  );
};

export default Pagination;
