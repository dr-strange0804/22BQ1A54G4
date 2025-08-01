import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { urlService } from '../services/urlService';
import { ExternalLink, AlertCircle, Clock } from 'lucide-react';

const RedirectPage: React.FC = () => {
  const { shortCode } = useParams<{ shortCode: string }>();
  const [status, setStatus] = useState<'loading' | 'found' | 'not-found' | 'expired'>('loading');
  const [originalUrl, setOriginalUrl] = useState<string>('');
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (!shortCode) {
      setStatus('not-found');
      return;
    }

    const urlData = urlService.getUrlByShortCode(shortCode);
    
    if (!urlData) {
      setStatus('not-found');
      return;
    }

    if (!urlData.isActive || new Date() > urlData.expiryDate) {
      setStatus('expired');
      return;
    }

    // Get the original URL and record the click
    const url = urlService.getOriginalUrl(shortCode);
    if (url) {
      setOriginalUrl(url);
      setStatus('found');
      
      // Start countdown and redirect
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            window.location.href = url;
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    } else {
      setStatus('not-found');
    }
  }, [shortCode]);

  const redirectNow = () => {
    if (originalUrl) {
      window.location.href = originalUrl;
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md w-full mx-4">
          <div className="animate-spin h-8 w-8 border-2 border-url-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold mb-2">Processing...</h2>
          <p className="text-muted-foreground">Looking up your URL...</p>
        </Card>
      </div>
    );
  }

  if (status === 'not-found') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md w-full mx-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">URL Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The short URL you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <a href="/">Create New Short URL</a>
          </Button>
        </Card>
      </div>
    );
  }

  if (status === 'expired') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md w-full mx-4">
          <Clock className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">URL Expired</h2>
          <p className="text-muted-foreground mb-6">
            This short URL has expired and is no longer valid.
          </p>
          <Button asChild>
            <a href="/">Create New Short URL</a>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Card className="p-8 text-center max-w-md w-full mx-4">
        <div className="mb-6">
          <div className="h-16 w-16 bg-gradient-to-r from-url-primary to-url-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <ExternalLink className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Redirecting...</h2>
          <p className="text-muted-foreground mb-4">
            You will be redirected to your destination in {countdown} seconds.
          </p>
        </div>

        <div className="bg-muted p-4 rounded-lg mb-6">
          <p className="text-sm text-muted-foreground mb-2">Destination:</p>
          <p className="text-sm font-mono break-all">{originalUrl}</p>
        </div>

        <div className="flex flex-col gap-3">
          <Button 
            onClick={redirectNow}
            className="bg-gradient-to-r from-url-primary to-url-secondary text-white"
          >
            Go Now
          </Button>
          <Button variant="outline" asChild>
            <a href="/">Cancel & Return Home</a>
          </Button>
        </div>

        <div className="mt-6 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground">
            This redirect was tracked for analytics purposes
          </p>
        </div>
      </Card>
    </div>
  );
};

export default RedirectPage;