import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { createElement } from 'react';
import DataState from '../DataState';

vi.mock('@/core/utils/error.utils', () => ({
  getDisplayErrorMessage: (_error: unknown, fallback: string) => fallback,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));

const ChildContent = () => createElement('div', null, 'Child Content');

describe('DataState', () => {
  describe('loading state', () => {
    it('renders loading fallback when isLoading is true', () => {
      render(createElement(DataState, { isLoading: true, children: createElement(ChildContent) }));
      expect(screen.queryByText('Child Content')).not.toBeInTheDocument();
    });

    it('renders custom loading fallback when provided', () => {
      render(
        createElement(DataState, {
          isLoading: true,
          loadingFallback: createElement('div', null, 'Custom Loader'),
          children: createElement(ChildContent),
        })
      );
      expect(screen.getByText('Custom Loader')).toBeInTheDocument();
      expect(screen.queryByText('Child Content')).not.toBeInTheDocument();
    });

    it('does not render children during loading', () => {
      render(createElement(DataState, { isLoading: true, children: createElement(ChildContent) }));
      expect(screen.queryByText('Child Content')).not.toBeInTheDocument();
    });
  });

  describe('error state', () => {
    it('renders an error alert when error is provided', () => {
      render(
        createElement(DataState, {
          error: new Error('Something failed'),
          errorMessage: 'Something failed',
          children: createElement(ChildContent),
        })
      );
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.queryByText('Child Content')).not.toBeInTheDocument();
    });

    it('renders retry button when onRetry is provided', () => {
      const onRetry = vi.fn();
      render(
        createElement(DataState, {
          error: new Error('fail'),
          onRetry,
          retryLabel: 'Retry now',
          children: createElement(ChildContent),
        })
      );
      const retryBtn = screen.getByRole('button', { name: 'Retry now' });
      expect(retryBtn).toBeInTheDocument();
      fireEvent.click(retryBtn);
      expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it('does not render a retry button when onRetry is not provided', () => {
      render(
        createElement(DataState, {
          error: new Error('fail'),
          // no onRetry → DataState renders just the Alert, no extra retry button
          children: createElement(ChildContent),
        })
      );
      // DataState renders no retry button; Alert may render its own close button
      // but no button with a "retry" role is expected from DataState itself
      expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument();
    });

    it('error state takes priority over empty state', () => {
      render(
        createElement(DataState, {
          error: new Error('fail'),
          isEmpty: true,
          emptyTitle: 'No items',
          children: createElement(ChildContent),
        })
      );
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.queryByText('No items')).not.toBeInTheDocument();
    });
  });

  describe('empty state', () => {
    it('renders empty state when isEmpty is true and emptyTitle is provided', () => {
      render(
        createElement(DataState, {
          isEmpty: true,
          emptyTitle: 'No data found',
          children: createElement(ChildContent),
        })
      );
      expect(screen.getByText('No data found')).toBeInTheDocument();
      expect(screen.queryByText('Child Content')).not.toBeInTheDocument();
    });

    it('renders children when isEmpty is true but emptyTitle is not provided', () => {
      render(
        createElement(DataState, {
          isEmpty: true,
          children: createElement(ChildContent),
        })
      );
      expect(screen.getByText('Child Content')).toBeInTheDocument();
    });

    it('renders empty action button when emptyActionLabel and onEmptyAction are provided', () => {
      const onEmptyAction = vi.fn();
      render(
        createElement(DataState, {
          isEmpty: true,
          emptyTitle: 'No items',
          emptyActionLabel: 'Add item',
          onEmptyAction,
          children: createElement(ChildContent),
        })
      );
      const actionBtn = screen.getByRole('button', { name: 'Add item' });
      fireEvent.click(actionBtn);
      expect(onEmptyAction).toHaveBeenCalledTimes(1);
    });
  });

  describe('success state', () => {
    it('renders children when not loading, no error, and not empty', () => {
      render(
        createElement(DataState, {
          isLoading: false,
          isEmpty: false,
          children: createElement(ChildContent),
        })
      );
      expect(screen.getByText('Child Content')).toBeInTheDocument();
    });

    it('renders children when all state props are at default', () => {
      render(createElement(DataState, { children: createElement(ChildContent) }));
      expect(screen.getByText('Child Content')).toBeInTheDocument();
    });
  });

  describe('priority order', () => {
    it('loading takes priority over error', () => {
      render(
        createElement(DataState, {
          isLoading: true,
          error: new Error('fail'),
          children: createElement(ChildContent),
        })
      );
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(screen.queryByText('Child Content')).not.toBeInTheDocument();
    });

    it('loading takes priority over empty', () => {
      render(
        createElement(DataState, {
          isLoading: true,
          isEmpty: true,
          emptyTitle: 'No items',
          children: createElement(ChildContent),
        })
      );
      expect(screen.queryByText('No items')).not.toBeInTheDocument();
      expect(screen.queryByText('Child Content')).not.toBeInTheDocument();
    });
  });
});
