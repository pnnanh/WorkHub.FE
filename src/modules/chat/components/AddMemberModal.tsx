import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
    const { t } = useTranslation('chat');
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
            title={t('addMemberModal.title')}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                        {t('addMemberModal.selectUser')}
                    </label>
                    <Select
                        value={selectedUserId}
                        onChange={(e) => setSelectedUserId(e.target.value)}
                        disabled={usersLoading}
                    >
                        <option value="">{t('addMemberModal.selectPlaceholder')}</option>
                        {availableUsers.map((user) => (
                            <option key={user.id} value={user.id}>
                                {user.firstName} {user.lastName} ({user.email})
                            </option>
                        ))}
                    </Select>
                    {availableUsers.length === 0 && !usersLoading && (
                        <p className="text-sm text-muted-foreground mt-1">
                            {t('addMemberModal.noAvailableUsers')}
                        </p>
                    )}
                </div>

                <div className="flex justify-end gap-2">
                    <Button variant="outline" type="button" onClick={onClose}>
                        {t('actions.cancel')}
                    </Button>
                    <Button
                        type="submit"
                        isLoading={isLoading}
                        disabled={!selectedUserId}
                    >
                        {t('addMemberModal.submit')}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

