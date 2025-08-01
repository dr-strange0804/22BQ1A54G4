import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Link2, BarChart3, Home } from 'lucide-react';

const Navigation: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white shadow-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Link2 className="h-8 w-8 text-url-primary" />
            <span className="text-xl font-bold bg-gradient-to-r from-url-primary to-url-secondary bg-clip-text text-transparent">
              ShortLink
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant={isActive('/') ? "default" : "ghost"}
              asChild
              className={isActive('/') ? "bg-url-primary text-white" : "text-foreground hover:text-url-primary"}
            >
              <Link to="/" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Home
              </Link>
            </Button>
            
            <Button
              variant={isActive('/analytics') ? "default" : "ghost"}
              asChild
              className={isActive('/analytics') ? "bg-url-primary text-white" : "text-foreground hover:text-url-primary"}
            >
              <Link to="/analytics" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Analytics
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;