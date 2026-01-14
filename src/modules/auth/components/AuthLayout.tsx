/**
 * Shared layout for auth pages
 */

import React from 'react';
import Card, { CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../../shared/components/ui/Card';

interface AuthLayoutProps {
  title: string;
  description?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ title, description, footer, children }) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-10">
      <div className="w-full max-w-md">
        <Card className="border-slate-100 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-slate-900">{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </CardHeader>
          <CardContent className="space-y-4">{children}</CardContent>
          {footer && <CardFooter>{footer}</CardFooter>}
        </Card>
      </div>
    </div>
  );
};

export default AuthLayout;
