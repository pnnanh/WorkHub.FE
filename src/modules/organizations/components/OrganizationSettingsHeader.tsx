import React from 'react';

interface OrganizationSettingsHeaderProps {
  title: string;
  subtitle: string;
  backLabel: string;
  onBack: () => void;
}

const OrganizationSettingsHeader: React.FC<OrganizationSettingsHeaderProps> = ({
  title,
  subtitle,
  backLabel,
  onBack,
}) => {
  return (
    <div className="mb-6">
      <button
        onClick={onBack}
        className="flex items-center text-muted-foreground hover:text-foreground mb-4"
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        {backLabel}
      </button>
      <h1 className="text-3xl font-bold text-foreground">{title}</h1>
      <p className="text-muted-foreground mt-1">{subtitle}</p>
    </div>
  );
};

export default OrganizationSettingsHeader;