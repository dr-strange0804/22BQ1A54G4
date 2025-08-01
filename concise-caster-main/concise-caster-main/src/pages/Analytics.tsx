import React from 'react';
import Navigation from '../components/Navigation';
import UrlAnalytics from '../components/UrlAnalytics';

const Analytics: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <UrlAnalytics />
      </div>
    </div>
  );
};

export default Analytics;