/**
 * TransferOwnershipModal component
 * Modal for transferring organization ownership to another member
 */

import React, { useState } from 'react';
import Button from '../../../shared/components/ui/Button';
import Modal from '../../../shared/components/ui/Modal';
import type { OrganizationMember } from '../types';

interface TransferOwnershipModalProps {
    isOpen: boolean;
    onClose: () => void;
    onTransfer: (newOwnerId: string) => void;
    members: OrganizationMember[];
    currentOwnerId: string;
    organizationName: string;
    isLoading?: boolean;
}

const TransferOwnershipModal: React.FC<TransferOwnershipModalProps> = ({
    isOpen,
    onClose,
    onTransfer,
    members,
    currentOwnerId,
    organizationName,
    isLoading,
}) => {
    const [selectedMemberId, setSelectedMemberId] = useState<string>('');
    const [confirmText, setConfirmText] = useState('');

    // Filter out current owner
    const eligibleMembers = members.filter((m) => m.userId !== currentOwnerId);

    const selectedMember = eligibleMembers.find((m) => m.userId === selectedMemberId);

    const handleTransfer = () => {
        if (selectedMemberId && confirmText === 'TRANSFER') {
            onTransfer(selectedMemberId);
        }
    };

    const handleClose = () => {
        setSelectedMemberId('');
        setConfirmText('');
        onClose();
    };

    const isConfirmValid = confirmText === 'TRANSFER' && selectedMemberId;

    return (
        <Modal open={isOpen} onClose={handleClose} title="Transfer Ownership">
            <div className="space-y-6">
                {/* Warning */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 text-amber-600 flex-shrink-0"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                        <div>
                            <h4 className="font-semibold text-amber-800">This action cannot be undone</h4>
                            <p className="text-sm text-amber-700 mt-1">
                                You are about to transfer ownership of <strong>{organizationName}</strong>.
                                The new owner will have full control over the organization, and you will be
                                demoted to an Admin role.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Member selection */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                        Select new owner
                    </label>
                    {eligibleMembers.length === 0 ? (
                        <p className="text-sm text-slate-500">
                            No eligible members found. Add more members to the organization first.
                        </p>
                    ) : (
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {eligibleMembers.map((member) => (
                                <label
                                    key={member.userId}
                                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${selectedMemberId === member.userId
                                        ? 'border-indigo-500 bg-indigo-50'
                                        : 'border-slate-200 hover:border-slate-300'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name="newOwner"
                                        value={member.userId}
                                        checked={selectedMemberId === member.userId}
                                        onChange={(e) => setSelectedMemberId(e.target.value)}
                                        className="text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <div className="flex-1">
                                        <p className="font-medium text-slate-900">
                                            {member.firstName && member.lastName
                                                ? `${member.firstName} ${member.lastName}`
                                                : member.email}
                                        </p>
                                        <p className="text-sm text-slate-500">{member.email}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded-full ${member.role === 'Admin'
                                        ? 'bg-purple-100 text-purple-700'
                                        : 'bg-slate-100 text-slate-600'
                                        }`}>
                                        {member.role}
                                    </span>
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                {/* Confirmation input */}
                {selectedMember && (
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700">
                            Type <strong>TRANSFER</strong> to confirm
                        </label>
                        <input
                            type="text"
                            value={confirmText}
                            onChange={(e) => setConfirmText(e.target.value)}
                            placeholder="TRANSFER"
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                    </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                    <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={handleTransfer}
                        disabled={!isConfirmValid || isLoading}
                        isLoading={isLoading}
                    >
                        Transfer Ownership
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default TransferOwnershipModal;
