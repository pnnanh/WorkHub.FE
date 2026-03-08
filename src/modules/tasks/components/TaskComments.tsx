/**
 * Task Comments component
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../shared/components/ui/Button';
import Textarea from '../../../shared/components/ui/Textarea';
import type { TaskComment } from '../types';

interface TaskCommentsProps {
  comments: TaskComment[];
  onAddComment: (content: string) => void;
  onDeleteComment?: (commentId: string) => void;
  onUpdateComment?: (commentId: string, content: string) => void;
  isAdding?: boolean;
}

const TaskComments: React.FC<TaskCommentsProps> = ({
  comments,
  onAddComment,
  onDeleteComment,
  onUpdateComment,
  isAdding,
}) => {
  const { t } = useTranslation('tasks');
  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const handleSubmit = () => {
    if (newComment.trim()) {
      onAddComment(newComment);
      setNewComment('');
    }
  };

  const startEdit = (comment: TaskComment) => {
    setEditingId(comment.id);
    setEditContent(comment.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const saveEdit = () => {
    if (editingId && editContent.trim() && onUpdateComment) {
      onUpdateComment(editingId, editContent);
      setEditingId(null);
      setEditContent('');
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-900">{t('comments.title')}</h3>

      <div className="space-y-3">
        {comments
          .filter((c) => !c.isDeleted)
          .map((comment) => (
            <div key={comment.id} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-slate-900">
                      {comment.userFirstName && comment.userLastName
                        ? `${comment.userFirstName} ${comment.userLastName}`
                        : comment.userEmail || t('comments.unknown')}
                    </span>
                    <span className="text-slate-500">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {editingId === comment.id ? (
                    <div className="mt-2 space-y-2">
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={2}
                        className="w-full text-sm"
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={saveEdit} disabled={!editContent.trim()}>{t('comments.save')}</Button>
                        <Button size="sm" variant="ghost" onClick={cancelEdit}>{t('comments.cancel')}</Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1 text-sm text-slate-700 whitespace-pre-wrap">{comment.content}</p>
                  )}
                </div>

                {editingId !== comment.id && (
                  <div className="flex items-center gap-1 ml-4">
                    {onUpdateComment && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => startEdit(comment)}
                      >
                        {t('comments.edit')}
                      </Button>
                    )}
                    {onDeleteComment && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => onDeleteComment(comment.id)}
                      >
                        {t('comments.delete')}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

        {comments.filter((c) => !c.isDeleted).length === 0 && (
          <p className="text-sm text-slate-500">{t('comments.noComments')}</p>
        )}
      </div>

      <div className="space-y-2">
        <Textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={t('comments.addPlaceholder')}
          rows={3}
        />
        <Button onClick={handleSubmit} isLoading={isAdding} disabled={!newComment.trim()}>
          {t('comments.addButton')}
        </Button>
      </div>
    </div>
  );
};

export default TaskComments;
