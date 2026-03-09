/**
 * EditCommentModal component
 * Modal for editing an existing task comment
 */

import React, { useState, useEffect } from 'react';
import Button from '../../../shared/components/ui/Button';
import Modal from '../../../shared/components/ui/Modal';
import Textarea from '../../../shared/components/ui/Textarea';

interface EditCommentModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (content: string) => void;
    initialContent: string;
    isLoading?: boolean;
}

const EditCommentModal: React.FC<EditCommentModalProps> = ({
    open,
    onClose,
    onSave,
    initialContent,
    isLoading,
}) => {
    const [content, setContent] = useState(initialContent);

    const syncContent = (nextContent: string) => {
        setContent(nextContent);
    };

    useEffect(() => {
        if (open) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            syncContent(initialContent);
        }
    }, [open, initialContent]);

    const handleSave = () => {
        if (content.trim() && content !== initialContent) {
            onSave(content);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title="Edit Comment" size="sm">
            <div className="space-y-4">
                <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Update your comment..."
                    rows={4}
                    disabled={isLoading}
                    autoFocus
                />
                <div className="flex justify-end gap-3">
                    <Button variant="ghost" onClick={onClose} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={!content.trim() || content === initialContent || isLoading}
                        isLoading={isLoading}
                    >
                        Save Changes
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default EditCommentModal;


