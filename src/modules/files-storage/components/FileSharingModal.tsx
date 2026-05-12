import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { FileMetadata } from '../types/file.types';

interface FileSharingModalProps {
    file: FileMetadata;
    isOpen: boolean;
    onClose: () => void;
    onShare: (userIds: string[], generatePublicLink?: boolean, expiryMinutes?: number) => Promise<void>;
    isLoading?: boolean;
}

export const FileSharingModal: React.FC<FileSharingModalProps> = ({
    file,
    isOpen,
    onClose,
    onShare,
    isLoading,
}) => {
    const { t } = useTranslation('files');
    const [email, setEmail] = useState('');
    const [generatePublicLink, setGeneratePublicLink] = useState(false);

    const handleShare = async () => {
        if (!email.trim()) return;
        // In a real app, you'd resolve emails to IDs
        await onShare([email], generatePublicLink);
        setEmail('');
    };

    return (
        <Modal open={isOpen} onClose={onClose} title={t('share.title')} size="sm">
            <div className="space-y-6">
                <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center text-primary">
                        📄
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{file.fileName}</p>
                        <p className="text-xs text-muted-foreground">{(file.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <Label>{t('share.invitePeople')}</Label>
                        <div className="flex gap-2">
                            <Input
                                placeholder={t('share.emailPlaceholder')}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="flex-1"
                            />
                            <Button
                                onClick={handleShare}
                                disabled={!email.trim() || isLoading}
                                isLoading={isLoading}
                            >
                                {t('share.shareButton')}
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label>{t('share.linkSettings')}</Label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                                type="checkbox"
                                checked={generatePublicLink}
                                onChange={(e) => setGeneratePublicLink(e.target.checked)}
                                className="rounded border-border"
                            />
                            {t('share.generatePublicLink', 'Generate public link')}
                        </label>
                    </div>
                </div>

                <div className="pt-4 border-t border-border">
                    <p className="text-xs text-muted-foreground text-center">
                        {t('shareFileDesc')}
                    </p>
                </div>
            </div>
        </Modal>
    );
};

export default FileSharingModal;


