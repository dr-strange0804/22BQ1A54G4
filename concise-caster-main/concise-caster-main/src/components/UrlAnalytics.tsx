import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { urlService } from '../services/urlService';
import { ShortenedUrl } from '../types/url';
import { 
  ExternalLink, 
  Copy, 
  Clock, 
  Calendar, 
  MousePointer, 
  MapPin,
  Search,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const UrlAnalytics: React.FC = () => {
  const [urls, setUrls] = useState<ShortenedUrl[]>([]);
  const [filteredUrls, setFilteredUrls] = useState<ShortenedUrl[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'expired'>('all');
  const { toast } = useToast();

  useEffect(() => {
    loadUrls();
  }, []);

  useEffect(() => {
    filterUrls();
  }, [urls, searchTerm, selectedFilter]);

  const loadUrls = () => {
    const allUrls = urlService.getAllUrls();
    setUrls(allUrls);
  };

  const filterUrls = () => {
    let filtered = urls;

    // Filter by status
    if (selectedFilter === 'active') {
      filtered = filtered.filter(url => url.isActive && new Date() <= url.expiryDate);
    } else if (selectedFilter === 'expired') {
      filtered = filtered.filter(url => !url.isActive || new Date() > url.expiryDate);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(url => 
        url.originalUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
        url.shortCode.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredUrls(filtered);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "URL copied to clipboard",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive"
      });
    }
  };

  const openUrl = (url: string) => {
    window.open(url, '_blank');
  };

  const deleteUrl = (shortCode: string) => {
    if (urlService.deleteUrl(shortCode)) {
      loadUrls();
      toast({
        title: "Deleted",
        description: "URL has been deleted successfully",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to delete URL",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (url: ShortenedUrl) => {
    const isExpired = new Date() > url.expiryDate;
    const isActive = url.isActive && !isExpired;

    if (isActive) {
      return <Badge className="bg-green-100 text-green-800 border-green-200">Active</Badge>;
    } else if (isExpired) {
      return <Badge className="bg-red-100 text-red-800 border-red-200">Expired</Badge>;
    } else {
      return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Inactive</Badge>;
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-url-primary to-url-secondary bg-clip-text text-transparent mb-4">
          URL Analytics
        </h1>
        <p className="text-muted-foreground text-lg">
          Track and analyze your shortened URLs performance
        </p>
      </div>

      {/* Controls */}
      <Card className="p-6 shadow-lg border-0">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search URLs or short codes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64"
            />
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex gap-2">
              {(['all', 'active', 'expired'] as const).map((filter) => (
                <Button
                  key={filter}
                  variant={selectedFilter === filter ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter(filter)}
                  className="capitalize"
                >
                  {filter}
                </Button>
              ))}
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadUrls}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-url-primary">{urls.length}</div>
          <div className="text-sm text-muted-foreground">Total URLs</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-green-600">
            {urls.filter(url => url.isActive && new Date() <= url.expiryDate).length}
          </div>
          <div className="text-sm text-muted-foreground">Active URLs</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-red-600">
            {urls.filter(url => new Date() > url.expiryDate).length}
          </div>
          <div className="text-sm text-muted-foreground">Expired URLs</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-url-secondary">
            {urls.reduce((total, url) => total + url.clicks.length, 0)}
          </div>
          <div className="text-sm text-muted-foreground">Total Clicks</div>
        </Card>
      </div>

      {/* URLs List */}
      <div className="space-y-4">
        {filteredUrls.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="text-muted-foreground">
              {urls.length === 0 ? 'No URLs created yet' : 'No URLs match your search criteria'}
            </div>
          </Card>
        ) : (
          filteredUrls.map((url) => (
            <Card key={url.id} className="p-6 shadow-lg border-0 hover:shadow-xl transition-all duration-300">
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-lg">{url.shortCode}</h3>
                    {getStatusBadge(url)}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(url.shortUrl)}
                      className="h-8 w-8 p-0"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openUrl(url.shortUrl)}
                      className="h-8 w-8 p-0"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteUrl(url.shortCode)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* URLs */}
                <div className="space-y-2">
                  <div>
                    <div className="text-sm font-medium text-muted-foreground mb-1">Short URL:</div>
                    <div className="font-mono text-sm text-url-primary break-all">{url.shortUrl}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground mb-1">Original URL:</div>
                    <div className="text-sm break-all text-foreground">{url.originalUrl}</div>
                  </div>
                </div>

                {/* Metadata */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Created:</span>
                    <span>{formatDate(url.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Expires:</span>
                    <span>{formatDate(url.expiryDate)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MousePointer className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Clicks:</span>
                    <span className="font-semibold">{url.clicks.length}</span>
                  </div>
                </div>

                {/* Click Details */}
                {url.clicks.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Recent Clicks:</h4>
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {url.clicks.slice(-5).reverse().map((click) => (
                        <div key={click.id} className="text-xs bg-muted p-2 rounded flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <span>{formatDate(click.timestamp)}</span>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              <span>{click.location.country || 'Unknown'}</span>
                            </div>
                          </div>
                          <span className="text-muted-foreground truncate max-w-32" title={click.source}>
                            {click.source}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default UrlAnalytics;