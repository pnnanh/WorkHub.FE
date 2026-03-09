/**
 * Organization Card component
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import type { Organization } from '../types';

interface OrganizationCardProps {
  organization: Organization;
}

const OrganizationCard: React.FC<OrganizationCardProps> = ({ organization }) => {
  const navigate = useNavigate();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            {organization.logoUrl && (
              <img
                src={organization.logoUrl}
                alt={organization.name}
                className="h-12 w-12 rounded object-cover"
              />
            )}
            <div>
              <CardTitle className="text-lg">{organization.name}</CardTitle>
              {organization.industry && (
                <p className="text-sm text-muted-foreground">{organization.industry}</p>
              )}
            </div>
          </div>
          <Badge variant={organization.status === 'Active' ? 'success' : 'default'}>
            {organization.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {organization.description && (
          <p className="mb-3 text-sm text-foreground line-clamp-2">{organization.description}</p>
        )}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{organization.memberCount || 0} members</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/organizations/${organization.id}`)}
          >
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrganizationCard;

