/**
 * Display user profile information
 */

import React from 'react';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';
import Separator from '../../../shared/components/ui/Separator';
import UserAvatar from './UserAvatar';
import type { UserProfile as UserProfileType } from '../types';

const statusColor: Record<UserProfileType['status'], 'success' | 'warning' | 'default' | 'destructive'> = {
  Active: 'success',
  Pending: 'warning',
  Inactive: 'default',
  Suspended: 'destructive',
};

interface UserProfileProps {
  profile: UserProfileType;
}

const UserProfile: React.FC<UserProfileProps> = ({ profile }) => {
  return (
    <Card>
      <CardHeader className="flex items-center space-x-3">
        <UserAvatar firstName={profile.firstName} lastName={profile.lastName} avatar={profile.avatar} size="lg" />
        <div>
          <CardTitle className="text-xl font-semibold text-slate-900">
            {profile.firstName} {profile.lastName}
          </CardTitle>
          <div className="flex items-center space-x-2 text-sm text-slate-600">
            <span>{profile.email}</span>
            <Badge variant={statusColor[profile.status]}>{profile.status}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-slate-700">
        <Separator />
        {profile.phoneNumber && (
          <div>
            <span className="font-semibold text-slate-800">Phone: </span>
            <span>{profile.phoneNumber}</span>
          </div>
        )}
        {profile.bio && (
          <div>
            <span className="font-semibold text-slate-800">Bio: </span>
            <span>{profile.bio}</span>
          </div>
        )}
        <div className="text-xs text-slate-500">
          <div>Created: {new Date(profile.createdAt).toLocaleString()}</div>
          {profile.updatedAt && <div>Updated: {new Date(profile.updatedAt).toLocaleString()}</div>}
        </div>
      </CardContent>
    </Card>
  );
};

export default UserProfile;
