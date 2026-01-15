/**
 * Task Comments component
 */

import React, { useState } from 'react';
import Button from '../../../shared/components/ui/Button';
import Textarea from '../../../shared/components/ui/Textarea';
import type { TaskComment } from '../types';

interface TaskCommentsProps {
  comments: TaskComment[];
  onAddComment: (content: string) => void;
  onDeleteComment?: (commentId: string) => void;
  isAdding?: boolean;
}

const TaskComments: React.FC<TaskCommentsProps> = ({
  comments,
  onAddComment,
  onDeleteComment,
  isAdding,
}) => {
  const [newComment, setNewComment] = useState('');

  const handleSubmit = () => {
    if (newComment.trim()) {
      onAddComment(newComment);
      setNewComment('');
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-900">Comments</h3>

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
                        : comment.userEmail || 'Unknown'}
                    </span>
                    <span className="text-slate-500">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{comment.content}</p>
                </div>
                {onDeleteComment && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDeleteComment(comment.id)}
                  >
                    Delete
                  </Button>
                )}
              </div>
            </div>
          ))}

        {comments.filter((c) => !c.isDeleted).length === 0 && (
          <p className="text-sm text-slate-500">No comments yet</p>
        )}
      </div>

      <div className="space-y-2">
        <Textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          rows={3}
        />
        <Button onClick={handleSubmit} isLoading={isAdding} disabled={!newComment.trim()}>
          Add Comment
        </Button>
      </div>
    </div>
  );
};

export default TaskComments;
