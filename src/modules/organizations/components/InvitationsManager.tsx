/**
 * InvitationsManager component
 * Manage pending organization invitations
 */

import React from 'react';
import Button from '../../../shared/components/ui/Button';
import type { OrganizationInvitation } from '../types';

interface InvitationsManagerProps {
    invitations: OrganizationInvitation[];
    onCancel: (inviteId: string) => void;
    onResend: (inviteId: string) => void;
    isLoading?: boolean;
}

const InvitationsManager: React.FC<InvitationsManagerProps> = ({
    invitations,
    onCancel,
    onResend,
    isLoading,
}) => {
    if (invitations.length === 0) {
        return (
            <div className="text-center py-12 bg-muted rounded-xl border-2 border-dashed border-border">
                <p className="text-muted-foreground">No pending invitations found.</p>
            </div>
        );
    }

    const getStatusColor = (status: OrganizationInvitation['status']) => {
        switch (status) {
            case 'Pending':
                return 'bg-amber-100 text-amber-700';
            case 'Accepted':
                return 'bg-emerald-100 text-emerald-700';
            case 'Expired':
                return 'bg-muted text-foreground';
            case 'Cancelled':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-muted text-foreground';
        }
    };

    return (
        <div className="overflow-hidden bg-card shadow ring-1 ring-black ring-opacity-5 rounded-lg">
            <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted">
                    <tr>
                        <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-foreground sm:pl-6">
                            Email
                        </th>
                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">
                            Role
                        </th>
                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">
                            Status
                        </th>
                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">
                            Expires
                        </th>
                        <th className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                            <span className="sr-only">Actions</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                    {invitations.map((invite) => (
                        <tr key={invite.id}>
                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-foreground sm:pl-6">
                                {invite.email}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">
                                {invite.role}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">
                                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(invite.status)}`}>
                                    {invite.status}
                                </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">
                                {new Date(invite.expiresAt).toLocaleDateString()}
                            </td>
                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                <div className="flex justify-end gap-2">
                                    {invite.status === 'Pending' && (
                                        <>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => onResend(invite.id)}
                                                disabled={isLoading}
                                            >
                                                Resend
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => onCancel(invite.id)}
                                                disabled={isLoading}
                                                className="text-red-600 hover:text-red-700"
                                            >
                                                Cancel
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default InvitationsManager;

