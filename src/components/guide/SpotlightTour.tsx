import { useState, useEffect, useCallback, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface TourStep {
  target: string; // CSS selector for the element to highlight
  title: string;
  description: string;
  tip?: string;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto';
}

export interface SpotlightTourConfig {
  pageTitle: string;
  steps: TourStep[];
}

interface SpotlightTourProps {
  config: SpotlightTourConfig;
  isOpen: boolean;
  onClose: () => void;
}

interface ElementRect {
  top: number;
  left: number;
  width: number;
  height: number;
  bottom: number;
  right: number;
}

const PADDING = 8;
const TOOLTIP_GAP = 12;

export function SpotlightTour({ config, isOpen, onClose }: SpotlightTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<ElementRect | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ top: number; left: number; placement: string }>({ top: 0, left: 0, placement: 'bottom' });
  const tooltipRef = useRef<HTMLDivElement>(null);

  const step = config.steps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === config.steps.length - 1;

  const calculateTooltipPosition = useCallback((rect: ElementRect, placement: string = 'auto') => {
    if (!tooltipRef.current) return { top: 0, left: 0, placement: 'bottom' };

    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    let finalPlacement = placement;
    
    // Auto-detect best placement
    if (placement === 'auto') {
      const spaceTop = rect.top;
      const spaceBottom = viewportHeight - rect.bottom;
      const spaceLeft = rect.left;
      const spaceRight = viewportWidth - rect.right;
      
      const spaces = [
        { placement: 'bottom', space: spaceBottom },
        { placement: 'top', space: spaceTop },
        { placement: 'right', space: spaceRight },
        { placement: 'left', space: spaceLeft },
      ];
      
      finalPlacement = spaces.sort((a, b) => b.space - a.space)[0].placement;
    }

    let top = 0;
    let left = 0;

    switch (finalPlacement) {
      case 'top':
        top = rect.top - tooltipRect.height - TOOLTIP_GAP - PADDING;
        left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
        break;
      case 'bottom':
        top = rect.bottom + TOOLTIP_GAP + PADDING;
        left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
        break;
      case 'left':
        top = rect.top + (rect.height / 2) - (tooltipRect.height / 2);
        left = rect.left - tooltipRect.width - TOOLTIP_GAP - PADDING;
        break;
      case 'right':
        top = rect.top + (rect.height / 2) - (tooltipRect.height / 2);
        left = rect.right + TOOLTIP_GAP + PADDING;
        break;
    }

    // Clamp to viewport
    left = Math.max(16, Math.min(left, viewportWidth - tooltipRect.width - 16));
    top = Math.max(16, Math.min(top, viewportHeight - tooltipRect.height - 16));

    return { top, left, placement: finalPlacement };
  }, []);

  const updateTargetPosition = useCallback(() => {
    if (!step) return;

    const element = document.querySelector(step.target);
    if (element) {
      const rect = element.getBoundingClientRect();
      setTargetRect({
        top: rect.top - PADDING,
        left: rect.left - PADDING,
        width: rect.width + PADDING * 2,
        height: rect.height + PADDING * 2,
        bottom: rect.bottom + PADDING,
        right: rect.right + PADDING,
      });

      // Scroll element into view if needed
      element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
    } else {
      // Fallback to center of screen if element not found
      setTargetRect(null);
    }
  }, [step]);

  const handleNext = useCallback(() => {
    if (isLastStep) {
      onClose();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  }, [isLastStep, onClose]);

  const handlePrev = useCallback(() => {
    if (!isFirstStep) {
      setCurrentStep(prev => prev - 1);
    }
  }, [isFirstStep]);

  // Effect for open/close state
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Effect for updating target position
  useEffect(() => {
    if (isOpen) {
      // Small delay to allow DOM to settle
      const timer = setTimeout(updateTargetPosition, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen, currentStep, updateTargetPosition]);

  // Effect for tooltip positioning
  useEffect(() => {
    if (isOpen && targetRect && tooltipRef.current) {
      const pos = calculateTooltipPosition(targetRect, step?.placement || 'auto');
      setTooltipPosition(pos);
    }
  }, [isOpen, targetRect, step, calculateTooltipPosition]);

  // Effect for resize/scroll handlers
  useEffect(() => {
    if (!isOpen) return;

    const handleResize = () => updateTargetPosition();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize, true);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize, true);
    };
  }, [isOpen, updateTargetPosition]);

  // Effect for keyboard navigation - MUST be before any early return
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleNext, handlePrev, onClose]);

  // Early return AFTER all hooks
  if (!isOpen || !step) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      {/* SVG Overlay with cutout */}
      <svg className="absolute inset-0 w-full h-full">
        <defs>
          <mask id="spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="8"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.75)"
          mask="url(#spotlight-mask)"
        />
      </svg>

      {/* Highlight border */}
      {targetRect && (
        <div
          className="absolute border-2 border-primary rounded-lg pointer-events-none animate-pulse"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
        />
      )}

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className={cn(
          "absolute z-10 w-[380px] max-w-[calc(100vw-32px)] bg-card border border-border rounded-xl shadow-2xl animate-scale-in",
          !targetRect && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        )}
        style={targetRect ? {
          top: tooltipPosition.top,
          left: tooltipPosition.left,
        } : undefined}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/50 rounded-t-xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {config.pageTitle}
            </span>
            <span className="text-xs text-muted-foreground">•</span>
            <span className="text-xs text-muted-foreground">
              {currentStep + 1} of {config.steps.length}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-6 w-6 rounded-full"
          >
            <X className="h-3 w-3" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="text-lg font-semibold text-foreground mb-2">
            {step.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {step.description}
          </p>

          {step.tip && (
            <div className="mt-3 flex items-start gap-2 p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 dark:text-amber-300">
                {step.tip}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/30 rounded-b-xl">
          {/* Step dots */}
          <div className="flex items-center gap-1.5">
            {config.steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  idx === currentStep 
                    ? "w-4 bg-primary" 
                    : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                )}
              />
            ))}
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePrev}
              disabled={isFirstStep}
              className="h-8 px-2"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              onClick={handleNext}
              className="h-8 gap-1"
            >
              {isLastStep ? 'Done' : 'Next'}
              {!isLastStep && <ChevronRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Skip button at bottom */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="text-white/70 hover:text-white hover:bg-white/10"
        >
          Skip Tour
        </Button>
      </div>
    </div>
  );
}
