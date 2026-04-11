<#
.SYNOPSIS
    Scaffold a new feature module with the standard WorkHub FE architecture.

.DESCRIPTION
    Creates the full folder structure and boilerplate files for a new feature module
    under src/modules/<name>. Follows the layered architecture conventions:
      api/ -> hooks/ -> pages/ -> components/
      types/, validators/, __tests__/ in each layer

.PARAMETER name
    The module name in kebab-case (e.g., "invoices", "time-tracking").

.EXAMPLE
    .\scripts\scaffold-module.ps1 -name invoices
    .\scripts\scaffold-module.ps1 -name time-tracking
#>
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*$')]
    [string]$name
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$kebab  = $name
$camel  = [regex]::replace($kebab, '-(.)', { $args[0].Groups[1].Value.ToUpper() })
$pascal = $camel.Substring(0, 1).ToUpper() + $camel.Substring(1)
$root   = Join-Path $PSScriptRoot "..\src\modules\$kebab"

if (Test-Path $root) { Write-Error "Module '$kebab' already exists at $root"; exit 1 }

Write-Host "Scaffolding module: $pascal ($kebab)" -ForegroundColor Cyan

function New-ModuleFile([string]$rel, [string]$tmpl) {
    $c = $tmpl -replace '__PASCAL__',$pascal -replace '__CAMEL__',$camel -replace '__KEBAB__',$kebab
    $abs = Join-Path $root $rel
    $d = Split-Path $abs -Parent
    if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
    Set-Content -Path $abs -Value $c -Encoding UTF8
    Write-Host "  created $rel" -ForegroundColor DarkGray
}

# types
New-ModuleFile "types/$camel.types.ts" "// Domain types`nexport interface __PASCAL__Item {`n  id: string;`n  // TODO: add fields`n  createdAt: string;`n  updatedAt: string;`n}`nexport interface __PASCAL__QueryParams {`n  pageNumber?: number;`n  pageSize?: number;`n  search?: string;`n  organizationId?: string;`n}"
New-ModuleFile "types/index.ts" "export * from './__CAMEL__.types';"

# api
New-ModuleFile "api/$camel.api.ts" "import { apiClient } from '@/core/api/api-client';`nimport type { ApiResponse, PaginatedResult } from '@/core/types';`nimport type { __PASCAL__Item, __PASCAL__QueryParams } from '../types';`n`nexport const get__PASCAL__s = async (params?: __PASCAL__QueryParams): Promise<ApiResponse<PaginatedResult<__PASCAL__Item>>> => {`n  const response = await apiClient.get<ApiResponse<PaginatedResult<__PASCAL__Item>>>('/__KEBAB__', { params });`n  return response.data;`n};`n`nexport const get__PASCAL__ = async (id: string): Promise<ApiResponse<__PASCAL__Item>> => {`n  const response = await apiClient.get<ApiResponse<__PASCAL__Item>>(`'/__KEBAB__/' + id);`n  return response.data;`n};`n`nexport const create__PASCAL__ = async (data: Partial<__PASCAL__Item>): Promise<ApiResponse<__PASCAL__Item>> => {`n  const response = await apiClient.post<ApiResponse<__PASCAL__Item>>('/__KEBAB__', data);`n  return response.data;`n};`n`nexport const update__PASCAL__ = async (id: string, data: Partial<__PASCAL__Item>): Promise<ApiResponse<__PASCAL__Item>> => {`n  const response = await apiClient.put<ApiResponse<__PASCAL__Item>>('/__KEBAB__/' + id, data);`n  return response.data;`n};`n`nexport const delete__PASCAL__ = async (id: string): Promise<ApiResponse<void>> => {`n  const response = await apiClient.delete<ApiResponse<void>>('/__KEBAB__/' + id);`n  return response.data;`n};"
New-ModuleFile "api/queryKeys.ts" "import type { __PASCAL__QueryParams } from '../types';`n`nexport const __CAMEL__Keys = {`n  all:    ()                              => ['__KEBAB__'] as const,`n  lists:  ()                              => ['__KEBAB__', 'list'] as const,`n  list:   (params?: __PASCAL__QueryParams) =>`n    ['__KEBAB__', 'list', params?.pageNumber ?? null, params?.pageSize ?? null, params?.search ?? ''] as const,`n  detail: (id?: string)                   => ['__KEBAB__', 'detail', id ?? null] as const,`n};"
New-ModuleFile "api/index.ts" "export * from './__CAMEL__.api';`nexport * from './queryKeys';"

# hooks
New-ModuleFile "hooks/use${pascal}s.ts" "import { useQuery } from '@tanstack/react-query';`nimport { unwrapApiResponse } from '@/core/api/api-client';`nimport { get__PASCAL__s } from '../api';`nimport { __CAMEL__Keys } from '../api/queryKeys';`nimport type { __PASCAL__QueryParams } from '../types';`n`nexport const use__PASCAL__s = (params?: __PASCAL__QueryParams) => {`n  return useQuery({`n    queryKey: __CAMEL__Keys.list(params),`n    queryFn: () => get__PASCAL__s(params).then(unwrapApiResponse),`n  });`n};"
New-ModuleFile "hooks/use${pascal}.ts" "import { useQuery } from '@tanstack/react-query';`nimport { unwrapApiResponse } from '@/core/api/api-client';`nimport { get__PASCAL__ } from '../api';`nimport { __CAMEL__Keys } from '../api/queryKeys';`n`nexport const use__PASCAL__ = (id?: string) => {`n  return useQuery({`n    queryKey: __CAMEL__Keys.detail(id),`n    queryFn: () => get__PASCAL__(id!).then(unwrapApiResponse),`n    enabled: Boolean(id),`n  });`n};"
New-ModuleFile "hooks/use${pascal}Mutations.ts" "import { useQueryClient } from '@tanstack/react-query';`nimport { useApiMutation } from '@/core/hooks/useApiMutation';`nimport { create__PASCAL__, update__PASCAL__, delete__PASCAL__ } from '../api';`nimport { __CAMEL__Keys } from '../api/queryKeys';`nimport type { __PASCAL__Item } from '../types';`n`nexport const use__PASCAL__Mutations = () => {`n  const queryClient = useQueryClient();`n  const invalidate = () => queryClient.invalidateQueries({ queryKey: __CAMEL__Keys.lists() });`n  const create__PASCAL__Mutation = useApiMutation(create__PASCAL__, { onSuccess: invalidate });`n  const update__PASCAL__Mutation = useApiMutation(`n    ({ id, ...data }: { id: string } & Partial<__PASCAL__Item>) => update__PASCAL__(id, data),`n    { onSuccess: invalidate }`n  );`n  const delete__PASCAL__Mutation = useApiMutation(delete__PASCAL__, { onSuccess: invalidate });`n  return { create__PASCAL__: create__PASCAL__Mutation, update__PASCAL__: update__PASCAL__Mutation, delete__PASCAL__: delete__PASCAL__Mutation };`n};"
New-ModuleFile "hooks/index.ts" "export * from './use__PASCAL__s';`nexport * from './use__PASCAL__';`nexport * from './use__PASCAL__Mutations';"

# validators
New-ModuleFile "validators/$camel.validators.ts" "import { z } from 'zod';`n`nexport const create__PASCAL__Schema = z.object({`n  // TODO: add validation fields`n});`nexport const update__PASCAL__Schema = create__PASCAL__Schema.partial();`nexport type Create__PASCAL__FormData = z.infer<typeof create__PASCAL__Schema>;`nexport type Update__PASCAL__FormData = z.infer<typeof update__PASCAL__Schema>;"

# components
New-ModuleFile "components/${pascal}List.tsx" "import { DataState } from '@/shared/components/feedback';`nimport type { __PASCAL__Item } from '../types';`n`ninterface __PASCAL__ListProps {`n  items: __PASCAL__Item[];`n  isLoading: boolean;`n  error: Error | null;`n}`n`nexport const __PASCAL__List = ({ items, isLoading, error }: __PASCAL__ListProps) => {`n  return (`n    <DataState isLoading={isLoading} error={error} isEmpty={items.length === 0} emptyTitle=""No items found"">`n      <ul className=""space-y-2"">`n        {items.map((item) => (<li key={item.id} className=""rounded border p-3"">{item.id}</li>))}`n      </ul>`n    </DataState>`n  );`n};"
New-ModuleFile "components/index.ts" "export * from './__PASCAL__List';"

# pages
New-ModuleFile "pages/${pascal}Page.tsx" "import { useTranslation } from 'react-i18next';`nimport { __PASCAL__List } from '../components';`nimport { use__PASCAL__s } from '../hooks';`n`nexport const __PASCAL__Page = () => {`n  const { t } = useTranslation('common');`n  const { data, isLoading, error } = use__PASCAL__s();`n  const items = data?.items ?? [];`n  return (`n    <div className=""space-y-6"">`n      <h1 className=""text-3xl font-bold"">{t('__CAMEL__.title', '__PASCAL__')}</h1>`n      <__PASCAL__List items={items} isLoading={isLoading} error={error} />`n    </div>`n  );`n};"
New-ModuleFile "pages/index.ts" "export * from './__PASCAL__Page';"

# test stub
New-ModuleFile "hooks/__tests__/use${pascal}s.test.ts" "import { describe, it, expect, vi, beforeEach } from 'vitest';`nimport { renderHook, waitFor } from '@testing-library/react';`nimport { createWrapper } from '@/test/test-utils';`nimport { use__PASCAL__s } from '../use__PASCAL__s';`nimport * as api from '../../api/__CAMEL__.api';`nimport { apiSuccess } from '@/test/builders/api';`n`nvi.mock('../../api/__CAMEL__.api');`n`ndescribe('use__PASCAL__s', () => {`n  beforeEach(() => vi.clearAllMocks());`n  it('returns data on success', async () => {`n    vi.mocked(api.get__PASCAL__s).mockResolvedValue(apiSuccess({ items: [], totalCount: 0, pageNumber: 1, pageSize: 20, totalPages: 1 }));`n    const { result } = renderHook(() => use__PASCAL__s(), { wrapper: createWrapper() });`n    await waitFor(() => expect(result.current.isSuccess).toBe(true));`n    expect(result.current.data?.items).toHaveLength(0);`n  });`n});"

# index barrel
New-ModuleFile "index.ts" "// Public API of the __PASCAL__ module`nexport * from './pages';`nexport * from './hooks';`nexport * from './types';"

Write-Host "`nModule '$pascal' scaffolded at src/modules/$kebab" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "  1. Add domain fields in types/$camel.types.ts"
Write-Host "  2. Adjust API endpoints in api/$camel.api.ts"
Write-Host "  3. Add query param keys in api/queryKeys.ts"
Write-Host "  4. Add validation in validators/$camel.validators.ts"
Write-Host "  5. Register routes in src/config/routes.config.ts"
Write-Host "  6. Add translations in public/locales/en/$kebab.json"
Write-Host "  7. Run: npm run test -- src/modules/$kebab"
