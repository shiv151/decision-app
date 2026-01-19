import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AdminHeaderProps {
  icon?: React.ElementType;
  title: string;
  description?: string;
}

export function AdminHeader({ icon: Icon, title, description }: AdminHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => navigate('/admin')}
      >
        <ArrowLeft className="h-4 w-4" />
      </Button>
      {Icon && <Icon className="h-6 w-6 text-primary" />}
      <div>
        <h1 className="font-display font-semibold">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  );
}
