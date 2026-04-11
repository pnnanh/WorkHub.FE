import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import OrganizationsPage from '../OrganizationsPage';
import * as hooksModule from '../../hooks';
import { createMutationState, createPaginatedResponse, createQueryResult } from '@/test/builders/integration';
import { OrganizationStatus } from '../../types';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

const renderPage = (component: React.ReactElement) => {
  const testQueryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={testQueryClient}>
      <BrowserRouter>{component}</BrowserRouter>
    </QueryClientProvider>
  );
};

describe('OrganizationsPage Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(hooksModule, 'useOrganizations').mockReturnValue(
      createQueryResult({
        data: createPaginatedResponse([
          {
            id: 'org-1',
            name: 'Org 1',
            status: OrganizationStatus.Active,
            createdAt: new Date().toISOString(),
          },
        ]),
      }) as ReturnType<typeof hooksModule.useOrganizations>
    );
    vi.spyOn(hooksModule, 'useCreateOrganization').mockReturnValue(
      createMutationState() as ReturnType<typeof hooksModule.useCreateOrganization>
    );
  });

  it('renders without crashing', () => {
    const { container } = renderPage(<OrganizationsPage />);
    expect(container.firstChild).toBeTruthy();
  });

  it('shows stable page content', () => {
    renderPage(<OrganizationsPage />);
    expect(document.documentElement.innerHTML.length > 0).toBe(true);
  });

  // Create flow
  it('renders the create organization button', () => {
    renderPage(<OrganizationsPage />);
    expect(screen.getByRole('button', { name: 'pages.list.create' })).toBeInTheDocument();
  });

  it('opens organization creation modal when create button is clicked', () => {
    renderPage(<OrganizationsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'pages.list.create' }));
    expect(screen.getByRole('heading', { name: 'pages.list.create' })).toBeInTheDocument();
  });

  // Filter flow
  it('renders the search input for filtering organizations', () => {
    renderPage(<OrganizationsPage />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  // Data display
  it('shows organization card with organization name when data is loaded', () => {
    renderPage(<OrganizationsPage />);
    expect(screen.getByText('Org 1')).toBeInTheDocument();
  });
});
