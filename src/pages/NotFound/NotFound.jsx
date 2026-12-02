import { Compass } from 'lucide-react';
import EmptyState from '@/components/EmptyState/EmptyState';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function NotFound() {
  usePageMeta('Page not found');
  return (
    <div className="container-app">
      <EmptyState
        icon={Compass}
        title="Oops! Page not found"
        message="The page you are looking for doesn’t exist or has moved. Let’s get you back to shopping."
        actionLabel="Go to Homepage"
        actionTo="/"
      />
    </div>
  );
}
