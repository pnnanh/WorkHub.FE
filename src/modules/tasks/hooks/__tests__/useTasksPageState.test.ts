import { describe, expect, it } from 'vitest';
import { renderHook } from '@/test/test-utils';
import { act } from '@testing-library/react';
import { useTasksPageState } from '../useTasksPageState';
import { TaskPriority, TaskStatus } from '../../types';

describe('useTasksPageState', () => {
  it('uses fallback organization id when local selection is empty', () => {
    const { result } = renderHook(() => useTasksPageState({ fallbackOrganizationId: 'org-1' }));

    expect(result.current.effectiveOrganizationId).toBe('org-1');
  });

  it('updates filters and resets them correctly', () => {
    const { result } = renderHook(() => useTasksPageState({ fallbackOrganizationId: 'org-1' }));

    act(() => {
      result.current.setSearch('bug');
      result.current.setStatusFilter(TaskStatus.InProgress);
      result.current.setPriorityFilter(TaskPriority.High);
      result.current.setAssigneeFilter('user-1');
      result.current.setOrganizationId('org-2');
      result.current.setViewMode('board');
    });

    expect(result.current.search).toBe('bug');
    expect(result.current.statusFilter).toBe(TaskStatus.InProgress);
    expect(result.current.priorityFilter).toBe(TaskPriority.High);
    expect(result.current.assigneeFilter).toBe('user-1');
    expect(result.current.effectiveOrganizationId).toBe('org-2');
    expect(result.current.viewMode).toBe('board');

    act(() => {
      result.current.resetFilters();
    });

    expect(result.current.search).toBe('');
    expect(result.current.statusFilter).toBe('');
    expect(result.current.priorityFilter).toBe('');
    expect(result.current.assigneeFilter).toBe('');
  });
});