import { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { SpotlightTour } from './SpotlightTour';
import { getSpotlightTourConfig } from './spotlightTourConfigs';

// Default empty config for when no guide is available
const emptyConfig = {
  pageTitle: '',
  steps: [],
};

export function GuideButton() {
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const location = useLocation();
  
  const guideConfig = getSpotlightTourConfig(location.pathname);
  const hasGuide = guideConfig !== null;

  // Always render, but conditionally show the button
  return (
    <>
      {hasGuide && (
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsGuideOpen(true)}
                className="h-9 w-9 rounded-full hover:bg-primary/10"
              >
                <HelpCircle className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Page Guide</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}

      <SpotlightTour
        config={guideConfig || emptyConfig}
        isOpen={isGuideOpen && hasGuide}
        onClose={() => setIsGuideOpen(false)}
      />
    </>
  );
}
