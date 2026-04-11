/**
 * Display user profile information
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';
import Separator from '../../../shared/components/ui/Separator';
import UserAvatar from './UserAvatar';
import type { UserProfile as UserProfileType } from '../types';
import { formatLocaleDateTime } from '@/core/utils/date.utils';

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
  const { t } = useTranslation('users');

  return (
    <Card>
      <CardHeader className="flex items-center space-x-3">
        <UserAvatar firstName={profile.firstName} lastName={profile.lastName} avatar={profile.avatar} size="lg" />
        <div>
          <CardTitle className="text-xl font-semibold text-foreground">
            {profile.firstName} {profile.lastName}
          </CardTitle>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <span>{profile.email}</span>
            <Badge variant={statusColor[profile.status]}>{t(`list.status.${profile.status.toLowerCase()}`)}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-foreground">
        <Separator />
        {profile.phoneNumber && (
          <div>
            <span className="font-semibold text-foreground">{t('detail.phone')}: </span>
            <span>{profile.phoneNumber}</span>
          </div>
        )}
        {profile.bio && (
          <div>
            <span className="font-semibold text-foreground">{t('detail.bio')}: </span>
            <span>{profile.bio}</span>
          </div>
        )}
        <div className="text-xs text-muted-foreground">
          <div>{t('detail.created')}: {formatLocaleDateTime(profile.createdAt)}</div>
          {profile.updatedAt && <div>{t('detail.updated')}: {formatLocaleDateTime(profile.updatedAt)}</div>}
        </div>
      </CardContent>
    </Card>
  );
};

export default UserProfile;

