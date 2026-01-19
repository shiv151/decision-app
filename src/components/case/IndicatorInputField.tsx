import { useState } from 'react';
import { format } from 'date-fns';
import { CalendarIcon, Clock } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface IndicatorConfig {
  id: string;
  name: string;
  description?: string;
  unit?: string;
  dataType?: string;
  enumData?: string[] | null;
}

interface IndicatorInputFieldProps {
  indicator: IndicatorConfig;
  value: string;
  onChange: (value: string) => void;
  showDataType?: boolean;
}

export function IndicatorInputField({ 
  indicator, 
  value, 
  onChange,
  showDataType = true 
}: IndicatorInputFieldProps) {
  const dataType = indicator.dataType?.toLowerCase() || 'text';
  
  // Format the label with data type
  const labelText = showDataType 
    ? `${indicator.name} (${indicator.dataType || 'Text'})`
    : indicator.name;
  
  // ENUM type - show dropdown
  if (dataType === 'enum' && indicator.enumData && indicator.enumData.length > 0) {
    return (
      <div className="space-y-2">
        <Label>{labelText}</Label>
        <Select value={value || ''} onValueChange={onChange}>
          <SelectTrigger className="bg-background">
            <SelectValue placeholder={`Select ${indicator.name}`} />
          </SelectTrigger>
          <SelectContent className="bg-popover border z-50">
            {indicator.enumData.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {indicator.description && (
          <p className="text-xs text-muted-foreground">{indicator.description}</p>
        )}
      </div>
    );
  }
  
  // Date type - show date picker
  if (dataType === 'date') {
    const dateValue = value ? new Date(value) : undefined;
    
    return (
      <div className="space-y-2">
        <Label>{labelText}</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !value && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {value ? format(dateValue!, 'PPP') : `Select ${indicator.name}`}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-popover border z-50" align="start">
            <Calendar
              mode="single"
              selected={dateValue}
              onSelect={(date) => onChange(date ? format(date, 'yyyy-MM-dd') : '')}
              initialFocus
              className="pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
        {indicator.description && (
          <p className="text-xs text-muted-foreground">{indicator.description}</p>
        )}
      </div>
    );
  }
  
  // Time type - show time picker
  if (dataType === 'time') {
    return (
      <div className="space-y-2">
        <Label>{labelText}</Label>
        <div className="relative">
          <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="time"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className="pl-10"
          />
        </div>
        {indicator.description && (
          <p className="text-xs text-muted-foreground">{indicator.description}</p>
        )}
      </div>
    );
  }
  
  // Boolean type - show Yes/No dropdown
  if (dataType === 'boolean') {
    return (
      <div className="space-y-2">
        <Label>{labelText}</Label>
        <Select value={value || ''} onValueChange={onChange}>
          <SelectTrigger className="bg-background">
            <SelectValue placeholder={`Select ${indicator.name}`} />
          </SelectTrigger>
          <SelectContent className="bg-popover border z-50">
            <SelectItem value="true">Yes</SelectItem>
            <SelectItem value="false">No</SelectItem>
          </SelectContent>
        </Select>
        {indicator.description && (
          <p className="text-xs text-muted-foreground">{indicator.description}</p>
        )}
      </div>
    );
  }
  
  // Number type - show number input
  if (dataType === 'number' || dataType === 'currency' || dataType === 'percentage') {
    return (
      <div className="space-y-2">
        <Label>{labelText}</Label>
        <div className="relative">
          <Input
            type="number"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={indicator.description || `Enter ${indicator.name}`}
          />
          {indicator.unit && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              {indicator.unit}
            </span>
          )}
        </div>
      </div>
    );
  }
  
  // Default: Text input
  return (
    <div className="space-y-2">
      <Label>{labelText}</Label>
      <Input
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={indicator.description || `Enter ${indicator.name}`}
      />
      {indicator.unit && (
        <p className="text-xs text-muted-foreground">Unit: {indicator.unit}</p>
      )}
    </div>
  );
}
