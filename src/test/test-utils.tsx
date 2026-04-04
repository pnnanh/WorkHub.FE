import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import i18n from '../config/i18n.config';
import {
  render as rtlRender,
  renderHook as rtlRenderHook,
  type RenderOptions,
  type RenderHookOptions,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PropsWithChildren, ReactElement } from 'react';

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
      },
    },
  });

const createWrapper = () => {
  const queryClient = createTestQueryClient();

  const TestWrapper = ({ children }: PropsWithChildren) => (
    <I18nextProvider i18n={i18n}>
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </MemoryRouter>
    </I18nextProvider>
  );

  return TestWrapper;
};

export const render = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) => {
  const Wrapper = createWrapper();
  return rtlRender(ui, { wrapper: Wrapper, ...options });
};

export const renderHook = <Result, Props>(
  callback: (initialProps: Props) => Result,
  options?: RenderHookOptions<Props>
) => {
  const Wrapper = createWrapper();
  return rtlRenderHook(callback, { wrapper: Wrapper, ...options });
};

// Re-export everything except components to avoid react-refresh/only-export-components
export { screen, waitFor, within, fireEvent } from '@testing-library/dom';
export { cleanup } from '@testing-library/react';
export { userEvent };
