/**
 * Avatar with fallback initials
 */

import React from 'react';
import Avatar from '../../../shared/components/ui/Avatar';

export interface UserAvatarProps {
  firstName?: string;
  lastName?: string;
  avatar?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ firstName = '', lastName = '', avatar, size = 'md', className }) => {
  const fullName = `${firstName} ${lastName}`.trim() || 'User';
  return (
    <Avatar
      src={avatar}
      alt={`${firstName} ${lastName}`.trim() || 'User avatar'}
      name={fullName}
      size={size}
      className={className}
    />
  );
};

export default UserAvatar;

