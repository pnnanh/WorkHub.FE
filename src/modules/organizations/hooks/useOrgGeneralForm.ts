import { useState } from 'react';
import { useUpdateOrganization } from './useOrganizationMutations';

export const useOrgGeneralForm = (orgId?: string, initialData?: { name: string; description: string; industry: string }) => {
  const [formData, setFormData] = useState({
    name: initialData?.name ?? '',
    description: initialData?.description ?? '',
    industry: initialData?.industry ?? '',
  });

  const updateOrganization = useUpdateOrganization(orgId);

  const syncFromOrg = (org: { name?: string; description?: string; industry?: string }) => {
    setFormData({
      name: org.name || '',
      description: org.description || '',
      industry: org.industry || '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateOrganization.mutateAsync(formData);
    } catch {
      // Mutation error handled by React Query
    }
  };

  return {
    formData,
    setFormData,
    syncFromOrg,
    handleSubmit,
    isPending: updateOrganization.isPending,
  };
};
