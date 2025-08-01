import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { urlService } from '../services/urlService';
import { ShortenedUrl, UrlFormData } from '../types/url';
import { Copy, ExternalLink, Clock, Calendar } from 'lucide-react';

interface UrlShortenerProps {
  onUrlCreated: (url: ShortenedUrl) => void;
}

const UrlShortener: React.FC<UrlShortenerProps> = ({ onUrlCreated }) => {
  const [forms, setForms] = useState<UrlFormData[]>(
    Array.from({ length: 5 }, () => ({
      originalUrl: '',
      validityPeriod: '30',
      customShortCode: ''
    }))
  );
  const [results, setResults] = useState<(ShortenedUrl | null)[]>(Array(5).fill(null));
  const [isLoading, setIsLoading] = useState<boolean[]>(Array(5).fill(false));
  const { toast } = useToast();

  const validateForm = (form: UrlFormData): string | null => {
    if (!form.originalUrl.trim()) {
      return 'Original URL is required';
    }

    try {
      new URL(form.originalUrl);
    } catch {
      return 'Please enter a valid URL (include http:// or https://)';
    }

    const validityPeriod = parseInt(form.validityPeriod);
    if (isNaN(validityPeriod) || validityPeriod <= 0 || validityPeriod > 525600) {
      return 'Validity period must be between 1 and 525600 minutes';
    }

    if (form.customShortCode && (form.customShortCode.length < 3 || form.customShortCode.length > 20)) {
      return 'Custom short code must be 3-20 characters';
    }

    return null;
  };

  const handleInputChange = (index: number, field: keyof UrlFormData, value: string) => {
    setForms(prev => prev.map((form, i) => 
      i === index ? { ...form, [field]: value } : form
    ));
  };

  const handleSubmit = async (index: number) => {
    const form = forms[index];
    const validationError = validateForm(form);
    
    if (validationError) {
      toast({
        title: "Validation Error",
        description: validationError,
        variant: "destructive"
      });
      return;
    }

    setIsLoading(prev => prev.map((loading, i) => i === index ? true : loading));

    try {
      const result = urlService.createShortenedUrl({
        originalUrl: form.originalUrl,
        customShortCode: form.customShortCode || undefined,
        validityPeriod: parseInt(form.validityPeriod)
      });

      if (result) {
        setResults(prev => prev.map((res, i) => i === index ? result : res));
        onUrlCreated(result);
        toast({
          title: "URL Shortened Successfully!",
          description: `Short URL created: ${result.shortCode}`,
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to create short URL. Please check your inputs.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => prev.map((loading, i) => i === index ? false : loading));
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Short URL copied to clipboard",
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

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-url-primary to-url-secondary bg-clip-text text-transparent mb-4">
          URL Shortener
        </h1>
        <p className="text-muted-foreground text-lg">
          Create up to 5 short URLs simultaneously with custom validity periods
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {forms.map((form, index) => (
          <Card key={index} className="p-6 shadow-lg border-0 bg-card hover:shadow-xl transition-all duration-300">
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-primary">URL #{index + 1}</h3>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`url-${index}`} className="text-sm font-medium">
                  Original URL <span className="text-destructive">*</span>
                </Label>
                <Input
                  id={`url-${index}`}
                  type="url"
                  placeholder="https://example.com"
                  value={form.originalUrl}
                  onChange={(e) => handleInputChange(index, 'originalUrl', e.target.value)}
                  className="border-border focus:ring-url-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor={`validity-${index}`} className="text-sm font-medium">
                    Validity (min)
                  </Label>
                  <Input
                    id={`validity-${index}`}
                    type="number"
                    placeholder="30"
                    value={form.validityPeriod}
                    onChange={(e) => handleInputChange(index, 'validityPeriod', e.target.value)}
                    className="border-border focus:ring-url-primary"
                    min="1"
                    max="525600"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`shortcode-${index}`} className="text-sm font-medium">
                    Custom Code
                  </Label>
                  <Input
                    id={`shortcode-${index}`}
                    type="text"
                    placeholder="Optional"
                    value={form.customShortCode}
                    onChange={(e) => handleInputChange(index, 'customShortCode', e.target.value)}
                    className="border-border focus:ring-url-primary"
                    maxLength={20}
                  />
                </div>
              </div>

              <Button
                onClick={() => handleSubmit(index)}
                disabled={isLoading[index] || !form.originalUrl.trim()}
                className="w-full bg-gradient-to-r from-url-primary to-url-secondary hover:opacity-90 text-white font-medium py-2.5"
              >
                {isLoading[index] ? 'Creating...' : 'Shorten URL'}
              </Button>

              {results[index] && (
                <div className="mt-4 p-4 bg-url-primary-light/10 rounded-lg border border-url-primary/20">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">Short URL:</span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(results[index]!.shortUrl)}
                          className="h-8 w-8 p-0"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openUrl(results[index]!.shortUrl)}
                          className="h-8 w-8 p-0"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="font-mono text-sm text-url-primary break-all">
                      {results[index]!.shortUrl}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>Created: {results[index]!.createdAt.toLocaleTimeString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>Expires: {results[index]!.expiryDate.toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default UrlShortener;