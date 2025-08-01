import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import UrlShortener from '../components/UrlShortener';
import { ShortenedUrl } from '../types/url';

const Index = () => {
  const [recentUrls, setRecentUrls] = useState<ShortenedUrl[]>([]);

  const handleUrlCreated = (url: ShortenedUrl) => {
    setRecentUrls(prev => [url, ...prev.slice(0, 4)]); // Keep only 5 most recent
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <UrlShortener onUrlCreated={handleUrlCreated} />
      </div>
    </div>
  );
};

export default Index;
