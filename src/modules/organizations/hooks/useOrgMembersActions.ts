import { useState } from 'react';
import {
  bulkInviteMembers,
  cancelInvitation,
  resendInvitation,
  acceptInvitation,
  declineInvitation,
  transferOwnership,
  addOrganizationMember,
} from '../api/organizations.api';
import { OrganizationMemberRole } from '../types/organization.types';

export const useOrgMembersActions = (orgId?: string, onInvitationsChange?: () => void) => {
  const [inviteEmails, setInviteEmails] = useState('');
  const [inviteRole, setInviteRole] = useState<OrganizationMemberRole>(OrganizationMemberRole.Member);
  const [newOwnerId, setNewOwnerId] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [addMemberUserId, setAddMemberUserId] = useState('');
  const [addMemberRole, setAddMemberRole] = useState<OrganizationMemberRole>(OrganizationMemberRole.Member);
  const [isAddingMember, setIsAddingMember] = useState(false);

  const handleBulkInvite = async () => {
    if (!orgId) return;
    const emails = inviteEmails
      .split(/[\n,;]+/)
      .map((email) => email.trim())
      .filter(Boolean);
    if (emails.length === 0) return;

    try {
      setIsInviting(true);
      await bulkInviteMembers(orgId, { emails, role: inviteRole });
      setInviteEmails('');
      onInvitationsChange?.();
    } catch {
      // Error handled by caller
    } finally {
      setIsInviting(false);
    }
  };

  const handleCancelInvite = async (inviteId: string) => {
    if (!orgId) return;
    await cancelInvitation(orgId, inviteId);
    onInvitationsChange?.();
  };

  const handleResendInvite = async (inviteId: string) => {
    if (!orgId) return;
    await resendInvitation(orgId, inviteId);
  };

  const handleAcceptInvite = async (inviteId: string) => {
    if (!orgId) return;
    await acceptInvitation(orgId, inviteId);
    onInvitationsChange?.();
  };

  const handleDeclineInvite = async (inviteId: string) => {
    if (!orgId) return;
    await declineInvitation(orgId, inviteId);
    onInvitationsChange?.();
  };

  const handleTransferOwnership = async () => {
    if (!orgId || !newOwnerId) return;
    try {
      setIsTransferring(true);
      await transferOwnership(orgId, { newOwnerId });
      setNewOwnerId('');
    } catch {
      // Error handled by caller
    } finally {
      setIsTransferring(false);
    }
  };

  const handleAddMember = async () => {
    if (!orgId || !addMemberUserId) return;
    try {
      setIsAddingMember(true);
      await addOrganizationMember(orgId, { userId: addMemberUserId, role: addMemberRole });
      setAddMemberUserId('');
    } catch {
      // Error handled by caller
    } finally {
      setIsAddingMember(false);
    }
  };

  return {
    inviteEmails,
    setInviteEmails,
    inviteRole,
    setInviteRole,
    newOwnerId,
    setNewOwnerId,
    isInviting,
    isTransferring,
    addMemberUserId,
    setAddMemberUserId,
    addMemberRole,
    setAddMemberRole,
    isAddingMember,
    handleBulkInvite,
    handleCancelInvite,
    handleResendInvite,
    handleAcceptInvite,
    handleDeclineInvite,
    handleTransferOwnership,
    handleAddMember,
  };
};
