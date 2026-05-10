import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../shared/components/ui/Button';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Select from '../../../shared/components/ui/Select';
import Spinner from '../../../shared/components/ui/Spinner';
import { useOrgMembersActions } from '../hooks/useOrgMembersActions';
import type { OrganizationInvitation, OrganizationMember } from '../types/organization.types';
import { OrganizationMemberRole } from '../types/organization.types';
import MemberList from './MemberList';

interface UserOption {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

interface OrganizationMembersSettingsProps {
  membersActions: ReturnType<typeof useOrgMembersActions>;
  members: OrganizationMember[];
  invitations: OrganizationInvitation[];
  users: UserOption[];
  isMembersLoading: boolean;
  isInvitationsLoading: boolean;
  isRemovingMember: boolean;
  onRemoveMember: (userId: string) => Promise<void>;
}

const OrganizationMembersSettings: React.FC<OrganizationMembersSettingsProps> = ({
  membersActions,
  members,
  invitations,
  users,
  isMembersLoading,
  isInvitationsLoading,
  isRemovingMember,
  onRemoveMember,
}) => {
  const { t } = useTranslation('organizations');

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-foreground">{t('pages.settingsPage.members.title')}</h2>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t('pages.settingsPage.members.addMember')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Select aria-label={t('pages.settingsPage.members.selectUser')} value={membersActions.addMemberUserId} onChange={(e) => membersActions.setAddMemberUserId(e.target.value)}>
            <option value="">{t('pages.settingsPage.members.selectUser')}</option>
            {users
              .filter((userItem) => !members.some((member) => member.userId === userItem.id))
              .map((userItem) => (
                <option key={userItem.id} value={userItem.id}>
                  {userItem.firstName} {userItem.lastName} ({userItem.email})
                </option>
              ))}
          </Select>
          <Select aria-label={t('pages.settingsPage.members.role')} value={membersActions.addMemberRole} onChange={(e) => membersActions.setAddMemberRole(e.target.value as OrganizationMemberRole)}>
            <option value={OrganizationMemberRole.Member}>{t('pages.settingsPage.members.roleMember')}</option>
            <option value={OrganizationMemberRole.Admin}>{t('pages.settingsPage.members.roleAdmin')}</option>
          </Select>
          <Button onClick={membersActions.handleAddMember} disabled={!membersActions.addMemberUserId} isLoading={membersActions.isAddingMember}>
            {t('pages.settingsPage.members.addMember')}
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.settingsPage.members.inviteMembers')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <label htmlFor="org-settings-invite-emails" className="block text-sm font-medium text-foreground">{t('pages.settingsPage.members.emails')}</label>
            <textarea
              id="org-settings-invite-emails"
              rows={4}
              value={membersActions.inviteEmails}
              onChange={(e) => membersActions.setInviteEmails(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm"
              placeholder={t('pages.settingsPage.members.emailsPlaceholder')}
            />
            <label htmlFor="org-settings-invite-role" className="block text-sm font-medium text-foreground">{t('pages.settingsPage.members.role')}</label>
            <Select
              id="org-settings-invite-role"
              aria-label={t('pages.settingsPage.members.role')}
              value={membersActions.inviteRole}
              onChange={(e) => membersActions.setInviteRole(e.target.value as OrganizationMemberRole)}
            >
              <option value={OrganizationMemberRole.Member}>{t('pages.settingsPage.members.roleMember')}</option>
              <option value={OrganizationMemberRole.Admin}>{t('pages.settingsPage.members.roleAdmin')}</option>
            </Select>
            <Button onClick={membersActions.handleBulkInvite} isLoading={membersActions.isInviting}>
              {t('pages.settingsPage.members.sendInvites')}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('pages.settingsPage.members.transferOwnership')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Select aria-label={t('pages.settingsPage.members.selectNewOwner')} value={membersActions.newOwnerId} onChange={(e) => membersActions.setNewOwnerId(e.target.value)}>
              <option value="">{t('pages.settingsPage.members.selectNewOwner')}</option>
              {members
                .filter((member) => member.role !== OrganizationMemberRole.Owner)
                .map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.firstName} {member.lastName} ({member.email})
                  </option>
                ))}
            </Select>
            <Button
              variant="destructive"
              onClick={membersActions.handleTransferOwnership}
              isLoading={membersActions.isTransferring}
              disabled={!membersActions.newOwnerId}
            >
              {t('pages.settingsPage.members.transferOwnership')}
            </Button>
          </CardContent>
        </Card>
      </div>

      {isMembersLoading ? (
        <div className="flex justify-center p-8">
          <Spinner />
        </div>
      ) : (
        <MemberList members={members} onRemove={onRemoveMember} isRemoving={isRemovingMember} />
      )}

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-foreground mb-3">{t('pages.settingsPage.members.pendingInvitations')}</h3>
        {isInvitationsLoading ? (
          <Spinner />
        ) : (
          <div className="space-y-2">
            {invitations.map((invite) => (
              <div key={invite.id} className="flex items-center justify-between rounded-lg border px-4 py-3">
                <div>
                  <div className="font-medium text-foreground">{invite.email}</div>
                  <div className="text-xs text-muted-foreground">{t('pages.settingsPage.members.inviteRole', { role: invite.role })}</div>
                </div>
                <div className="flex items-center gap-2">
                  {invite.status === 'Pending' && (
                    <>
                      <Button size="sm" variant="primary" onClick={() => membersActions.handleAcceptInvite(invite.id)}>
                        {t('pages.settingsPage.members.accept')}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => membersActions.handleDeclineInvite(invite.id)}>
                        {t('pages.settingsPage.members.decline')}
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => membersActions.handleResendInvite(invite.id)}>
                        {t('pages.settingsPage.members.resend')}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => membersActions.handleCancelInvite(invite.id)}>
                        {t('pages.settingsPage.members.cancel')}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {invitations.length === 0 && (
              <div className="text-sm text-muted-foreground">{t('pages.settingsPage.members.noPendingInvitations')}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrganizationMembersSettings;