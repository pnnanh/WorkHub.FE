/**
 * Organization Settings Page
 * Manage organization-specific settings, permissions, and configuration
 */

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getOrganization } from '../api/organizations.api';
import ROUTES, { buildRoute } from '../../../config/routes.config';
import { useUpdateOrganization, useRemoveMember } from '../hooks/useOrganizationMutations';
import useOrganizationMembers from '../hooks/useOrganizationMembers';
import MemberList from '../components/MemberList';
import Spinner from '../../../shared/components/ui/Spinner';
import Button from '../../../shared/components/ui/Button';

type SettingsTab = 'general' | 'members' | 'permissions' | 'integrations' | 'billing';

const OrganizationSettingsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const updateOrganization = useUpdateOrganization(id);
  const removeMember = useRemoveMember(id);

  const { data: organization, isLoading } = useQuery({
    queryKey: ['organization', id],
    queryFn: () => getOrganization(id!).then((res) => res.value),
    enabled: !!id,
  });

  const { data: membersData, isLoading: membersLoading } = useOrganizationMembers(id, {
    pageSize: 50,
  });

  const handleRemoveMember = async (userId: string) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      await removeMember.mutateAsync(userId);
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    industry: '',
  });

  // Sync state when data loads
  React.useEffect(() => {
    if (organization) {
      setFormData({
        name: organization.name || '',
        description: organization.description || '',
        industry: organization.industry || '',
      });
    }
  }, [organization]);

  const handleUpdateGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateOrganization.mutateAsync(formData);
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const tabs: { key: SettingsTab; label: string; icon: string }[] = [
    { key: 'general', label: 'General', icon: '⚙️' },
    { key: 'members', label: 'Members', icon: '👥' },
    { key: 'permissions', label: 'Permissions', icon: '🔐' },
    { key: 'integrations', label: 'Integrations', icon: '🔌' },
    { key: 'billing', label: 'Billing', icon: '💳' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-semibold mb-2">Organization Not Found</h3>
          <button
            onClick={() => navigate(ROUTES.ORGANIZATIONS)}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Back to Organizations
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(buildRoute(ROUTES.ORGANIZATION_DETAIL, { id: id! }))}
          className="flex items-center text-gray-600 hover:text-gray-800 mb-4"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to {organization.name}
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Organization Settings</h1>
        <p className="text-gray-600 mt-1">Manage {organization.name}'s configuration and preferences</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'general' && (
            <form onSubmit={handleUpdateGeneral}>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">General Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={updateOrganization.isPending}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {updateOrganization.isPending ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {activeTab === 'members' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Member Management</h2>
                <Button size="sm">Add Member</Button>
              </div>

              {membersLoading ? (
                <div className="flex justify-center p-8">
                  <Spinner />
                </div>
              ) : (
                <MemberList
                  members={membersData?.items || []}
                  onRemove={handleRemoveMember}
                  isRemoving={removeMember.isPending}
                />
              )}
            </div>
          )}

          {activeTab === 'permissions' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Permissions & Roles</h2>
              <p className="text-gray-600">
                Configure role-based access control and permissions.
              </p>
              {/* TODO: Implement permissions management UI */}
            </div>
          )}

          {activeTab === 'integrations' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Integrations</h2>
              <p className="text-gray-600">
                Connect third-party services and configure integrations.
              </p>
              {/* TODO: Implement integrations UI */}
            </div>
          )}

          {activeTab === 'billing' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Billing & Subscription</h2>
              <p className="text-gray-600">
                Manage subscription, billing, and payment methods.
              </p>
              {/* TODO: Implement billing UI */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrganizationSettingsPage;
