/**
 * Invitation Response Page
 *
 * Handles accept/decline of organization invitations received via email link.
 * Route: /invitations/:organizationId/:inviteId
 * Requires authentication — unauthenticated users are redirected to login.
 */

import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAcceptInvitation, useDeclineInvitation } from '../hooks/useOrganizationMutations';
import useOrganization from '../hooks/useOrganization';
import ROUTES, { buildRoute } from '../../../config/routes.config';
import Button from '../../../shared/components/ui/Button';
import { Alert } from '../../../shared/components/ui';
import { Spinner } from '../../../shared/components/ui';

type ResponseState = 'idle' | 'accepted' | 'declined' | 'error';

const InvitationResponsePage: React.FC = () => {
  const { t } = useTranslation('organizations');
  const { organizationId, inviteId } = useParams<{ organizationId: string; inviteId: string }>();
  const navigate = useNavigate();
  const [responseState, setResponseState] = useState<ResponseState>('idle');

  const { data: organization, isPending: orgLoading } = useOrganization(organizationId);
  const acceptMutation = useAcceptInvitation(organizationId);
  const declineMutation = useDeclineInvitation(organizationId);

  const isPending = acceptMutation.isPending || declineMutation.isPending;

  const handleAccept = async () => {
    if (!inviteId) return;
    try {
      await acceptMutation.mutateAsync(inviteId);
      setResponseState('accepted');
    } catch {
      setResponseState('error');
    }
  };

  const handleDecline = async () => {
    if (!inviteId) return;
    try {
      await declineMutation.mutateAsync(inviteId);
      setResponseState('declined');
    } catch {
      setResponseState('error');
    }
  };

  const handleGoToOrganization = () => {
    if (organizationId) {
      navigate(buildRoute(ROUTES.ORGANIZATION_DETAIL, { id: organizationId }));
    } else {
      navigate(ROUTES.ORGANIZATIONS);
    }
  };

  const orgName = organization?.name ?? t('invitationResponse.fallbackOrgName');

  if (orgLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Spinner size={32} />
      </div>
    );
  }

  if (responseState === 'accepted') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md w-full bg-card border border-border rounded-xl p-8 text-center space-y-4 shadow-md">
          <div className="text-5xl">🎉</div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('invitationResponse.acceptedTitle')}
          </h1>
          <p className="text-muted-foreground">
            {t('invitationResponse.acceptedMessage', { orgName })}
          </p>
          <Button onClick={handleGoToOrganization} className="w-full mt-2">
            {t('invitationResponse.goToOrganization')}
          </Button>
        </div>
      </div>
    );
  }

  if (responseState === 'declined') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md w-full bg-card border border-border rounded-xl p-8 text-center space-y-4 shadow-md">
          <div className="text-5xl">👋</div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('invitationResponse.declinedTitle')}
          </h1>
          <p className="text-muted-foreground">
            {t('invitationResponse.declinedMessage', { orgName })}
          </p>
          <Button variant="outline" onClick={() => navigate(ROUTES.DASHBOARD)} className="w-full mt-2">
            {t('invitationResponse.goToDashboard')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full bg-card border border-border rounded-xl p-8 space-y-6 shadow-md">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="text-5xl">✉️</div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('invitationResponse.title')}
          </h1>
          <p className="text-muted-foreground">
            {t('invitationResponse.subtitle', { orgName })}
          </p>
        </div>

        {/* Error state */}
        {responseState === 'error' && (
          <Alert
            variant="error"
            description={
              acceptMutation.error?.message ??
              declineMutation.error?.message ??
              t('invitationResponse.errorMessage')
            }
          />
        )}

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <Button
            onClick={handleAccept}
            isLoading={acceptMutation.isPending}
            disabled={isPending}
            className="w-full"
          >
            {t('invitationResponse.accept')}
          </Button>
          <Button
            variant="outline"
            onClick={handleDecline}
            isLoading={declineMutation.isPending}
            disabled={isPending}
            className="w-full"
          >
            {t('invitationResponse.decline')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InvitationResponsePage;
