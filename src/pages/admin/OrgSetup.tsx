import { useState, useEffect, useRef } from 'react';
import { Building2, Save, Upload, Palette, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useBankConfiguration, useUpdateBankConfiguration } from '@/hooks/useBankConfiguration';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

export default function OrgSetup() {
  const navigate = useNavigate();
  const { isSuperAdmin, loading: authLoading } = useAuth();
  const { data: bankConfig, isLoading } = useBankConfiguration();
  const updateMutation = useUpdateBankConfiguration();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    bank_name: '',
    bank_address: '',
    logo_url: '',
    primary_color: '#1e40af',
    secondary_color: '#3b82f6',
  });

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Redirect non-super-admins
  useEffect(() => {
    if (!authLoading && !isSuperAdmin) {
      toast.error('Access denied. Super Admin privileges required.');
      navigate('/admin');
    }
  }, [isSuperAdmin, authLoading, navigate]);

  // Initialize form with existing data
  useEffect(() => {
    if (bankConfig) {
      setFormData({
        bank_name: bankConfig.bank_name || '',
        bank_address: bankConfig.bank_address || '',
        logo_url: bankConfig.logo_url || '',
        primary_color: bankConfig.primary_color || '#1e40af',
        secondary_color: bankConfig.secondary_color || '#3b82f6',
      });
      setLogoPreview(bankConfig.logo_url);
    }
  }, [bankConfig]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Invalid file type. Please upload PNG, JPG, SVG, or WEBP.');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File too large. Maximum size is 2MB.');
      return;
    }

    setIsUploading(true);

    try {
      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `org-logo-${Date.now()}.${fileExt}`;
      const filePath = fileName;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('org-logos')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from('org-logos')
        .getPublicUrl(filePath);

      const publicUrl = publicUrlData.publicUrl;

      // Update form data
      setFormData(prev => ({ ...prev, logo_url: publicUrl }));
      setLogoPreview(publicUrl);
      toast.success('Logo uploaded successfully');
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(`Failed to upload logo: ${error.message}`);
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveLogo = () => {
    setFormData(prev => ({ ...prev, logo_url: '' }));
    setLogoPreview(null);
  };

  const handleSave = async () => {
    if (!bankConfig?.id) {
      toast.error('No organization configuration found');
      return;
    }

    await updateMutation.mutateAsync({
      id: bankConfig.id,
      updates: formData,
    });
  };

  if (authLoading || isLoading) {
    return (
      <AppLayout
        headerContent={
          <div className="flex items-center gap-3">
            <Building2 className="h-6 w-6 text-primary" />
            <h1 className="font-display font-semibold">Org Setup</h1>
          </div>
        }
      >
        <div className="max-w-3xl mx-auto space-y-6">
          <Skeleton className="h-[400px] w-full" />
        </div>
      </AppLayout>
    );
  }

  if (!isSuperAdmin) {
    return null;
  }

  return (
    <AppLayout
      headerContent={
        <div className="flex items-center gap-3">
          <Building2 className="h-6 w-6 text-primary" />
          <h1 className="font-display font-semibold">Org Setup</h1>
        </div>
      }
      headerActions={
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          <Save className="h-4 w-4 mr-2" />
          {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      }
    >
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Organization Identity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Organization Identity
            </CardTitle>
            <CardDescription>
              Configure your organization&apos;s name and address. This information will appear on all generated documents.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bank_name">Organization Name *</Label>
              <Input
                id="bank_name"
                value={formData.bank_name}
                onChange={(e) => handleInputChange('bank_name', e.target.value)}
                placeholder="Enter organization name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank_address">Address</Label>
              <Textarea
                id="bank_address"
                value={formData.bank_address}
                onChange={(e) => handleInputChange('bank_address', e.target.value)}
                placeholder="Enter organization address"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Logo Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Organization Logo
            </CardTitle>
            <CardDescription>
              Upload your organization&apos;s logo. The logo will be displayed in the application header and on generated PDFs.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* File Upload */}
            <div className="space-y-2">
              <Label>Upload Logo</Label>
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Choose File
                    </>
                  )}
                </Button>
                <span className="text-sm text-muted-foreground">
                  PNG, JPG, SVG, or WEBP (max 2MB)
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Recommended size: 200x60 pixels for best display
              </p>
            </div>
            
            {/* Logo Preview */}
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="border border-border rounded-lg p-4 bg-muted/30 min-h-[100px] flex items-center justify-center relative">
                {logoPreview ? (
                  <div className="relative">
                    <img 
                      src={logoPreview} 
                      alt="Organization Logo Preview" 
                      className="max-h-20 max-w-full object-contain"
                      onError={() => {
                        console.error('Logo failed to load:', logoPreview);
                        setLogoPreview(null);
                      }}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 h-6 w-6"
                      onClick={handleRemoveLogo}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">
                    No logo uploaded
                  </span>
                )}
              </div>
            </div>

            {/* Current Logo URL (read-only) */}
            {formData.logo_url && (
              <div className="space-y-2">
                <Label>Current Logo URL</Label>
                <Input
                  value={formData.logo_url}
                  readOnly
                  className="text-xs text-muted-foreground bg-muted"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Brand Colors */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Brand Colors
            </CardTitle>
            <CardDescription>
              Define your organization&apos;s primary and secondary colors. These will be used in generated PDFs for headers and accents.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="primary_color">Primary Color</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    id="primary_color"
                    value={formData.primary_color}
                    onChange={(e) => handleInputChange('primary_color', e.target.value)}
                    className="h-10 w-16 cursor-pointer border border-border rounded"
                  />
                  <Input
                    value={formData.primary_color}
                    onChange={(e) => handleInputChange('primary_color', e.target.value)}
                    placeholder="#1e40af"
                    className="flex-1"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="secondary_color">Secondary Color</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    id="secondary_color"
                    value={formData.secondary_color}
                    onChange={(e) => handleInputChange('secondary_color', e.target.value)}
                    className="h-10 w-16 cursor-pointer border border-border rounded"
                  />
                  <Input
                    value={formData.secondary_color}
                    onChange={(e) => handleInputChange('secondary_color', e.target.value)}
                    placeholder="#3b82f6"
                    className="flex-1"
                  />
                </div>
              </div>
            </div>
            
            {/* Color Preview */}
            <div className="space-y-2">
              <Label>Color Preview</Label>
              <div className="border border-border rounded-lg overflow-hidden">
                <div 
                  className="h-12 flex items-center px-4"
                  style={{ backgroundColor: formData.primary_color }}
                >
                  <span className="text-white font-medium">Primary Color Header</span>
                </div>
                <div 
                  className="h-8 flex items-center px-4"
                  style={{ backgroundColor: formData.secondary_color }}
                >
                  <span className="text-white text-sm">Secondary Color Accent</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
