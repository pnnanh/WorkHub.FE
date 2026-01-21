import { useState } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { Modal } from '@/shared/components/ui/Modal';
import { Select } from '@/shared/components/ui/Select';
import { useUsers } from '@/modules/users/hooks';

interface AddMemberModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (userId: string) => Promise<void>;
    isLoading?: boolean;
    currentMemberIds: string[];
}

export const AddMemberModal = ({
    isOpen,
    onClose,
    onAdd,
    isLoading,
    currentMemberIds,
}: AddMemberModalProps) => {
    const [selectedUserId, setSelectedUserId] = useState('');
    const { data: usersResponse, isLoading: usersLoading } = useUsers({ pageSize: 100 });

    const users = usersResponse?.items || [];
    const availableUsers = users.filter((user) => !currentMemberIds.includes(user.id));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUserId) return;

        await onAdd(selectedUserId);
        setSelectedUserId('');
        onClose();
    };

    return (
        <Modal
            open={isOpen}
            onClose={onClose}
            title="Add Member to Chat"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Select User
                    </label>
                    <Select
                        value={selectedUserId}
                        onChange={(e) => setSelectedUserId(e.target.value)}
                        disabled={usersLoading}
                    >
                        <option value="">Select a user...</option>
                        {availableUsers.map((user) => (
                            <option key={user.id} value={user.id}>
                                {user.firstName} {user.lastName} ({user.email})
                            </option>
                        ))}
                    </Select>
                    {availableUsers.length === 0 && !usersLoading && (
                        <p className="text-sm text-gray-500 mt-1">
                            No available users to add.
                        </p>
                    )}
                </div>

                <div className="flex justify-end gap-2">
                    <Button variant="outline" type="button" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        isLoading={isLoading}
                        disabled={!selectedUserId}
                    >
                        Add Member
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
