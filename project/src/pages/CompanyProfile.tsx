import { useState, useEffect } from 'react';
import { Building2, Save, AlertCircle, Mail, Phone, Globe, MapPin, Upload, Image as ImageIcon, X } from 'lucide-react';
import { mockAuthService } from '../lib/mockAuth';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { generateSignedUrl, getPlaceholderImage } from '../lib/imageService';
import { getStoredUserId } from '../lib/userService';

interface Company {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  logo_image_asset_id: string | null;
  created_at: string;
}

export default function CompanyProfile() {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    website: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    zip: ''
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [currentLogoUrl, setCurrentLogoUrl] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const navigate = useNavigate();
  const user = mockAuthService.getUser();

  useEffect(() => {
    if (!mockAuthService.isAuthenticated()) {
      navigate('/login');
      return;
    }
    loadCompany();
  }, [navigate]);

  const loadCompany = async () => {
    try {
      setLoading(true);
      setError(null);

      const userId = getStoredUserId();
      if (!userId) {
        setError('Please complete registration to access company settings');
        setLoading(false);
        return;
      }

      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('company_id')
        .eq('id', userId)
        .maybeSingle();

      if (userError) {
        console.error('Error fetching user:', userError);
        setError('Failed to load user information');
        setLoading(false);
        return;
      }

      if (!userData || !userData.company_id) {
        setCompany(null);
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('companies')
        .select('*')
        .eq('id', userData.company_id)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching company:', fetchError);
        setError('Failed to load company information');
        setLoading(false);
        return;
      }

      if (data) {
        setCompany(data);
        setFormData({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          website: data.website || '',
          address_line1: data.address_line1 || '',
          address_line2: data.address_line2 || '',
          city: data.city || '',
          state: data.state || '',
          zip: data.zip || ''
        });

        if (data.logo_image_asset_id) {
          const { data: imageAsset, error: imageError } = await supabase
            .from('image_assets')
            .select('id, bucket, storage_key, mime_type')
            .eq('id', data.logo_image_asset_id)
            .maybeSingle();

          if (!imageError && imageAsset) {
            const logoUrl = await generateSignedUrl(imageAsset.bucket, imageAsset.storage_key);
            setCurrentLogoUrl(logoUrl);
          }
        }
      }
    } catch (err) {
      console.error('Error loading company:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, JPEG)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Logo file size must be less than 5MB');
      return;
    }

    setLogoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoPreviewUrl(null);
    setCurrentLogoUrl(null);
  };

  const calculateSHA256 = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  };

  const uploadLogoToS3 = async (file: File): Promise<string | null> => {
    try {
      const sha256 = await calculateSHA256(file);
      console.log('Computed SHA256:', sha256);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'company-logos');

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/s3-upload-using-aws-cred`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Upload failed' }));
        console.error('S3 upload failed:', errorData);
        setError('Failed to upload logo to storage');
        return null;
      }

      const result = await response.json();

      if (!result.success || !result.key) {
        console.error('Invalid response from upload service:', result);
        setError('Invalid response from upload service');
        return null;
      }

      const userId = getStoredUserId();
      const { data: imageAsset, error: assetError } = await supabase
        .from('image_assets')
        .insert({
          storage_provider: 'aws_s3',
          bucket: 'p3-toolbox-staging',
          storage_key: result.key,
          sha256: sha256,
          byte_size: file.size,
          mime_type: file.type,
          width: null,
          height: null,
          company_id: company?.id || null,
          user_id: userId || null,
        })
        .select('id')
        .single();

      if (assetError) {
        console.error('Error creating image asset:', assetError);
        setError('Failed to save image record in database');
        return null;
      }

      return imageAsset.id;
    } catch (err) {
      console.error('Error in uploadLogoToS3:', err);
      setError(err instanceof Error ? err.message : 'Unknown error during upload');
      return null;
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const userId = getStoredUserId();
    if (!userId) {
      setError('Please complete registration to save company settings');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      let logoAssetId = company?.logo_image_asset_id || null;

      if (logoFile) {
        setUploadingLogo(true);
        const uploadedLogoId = await uploadLogoToS3(logoFile);
        setUploadingLogo(false);

        if (uploadedLogoId) {
          logoAssetId = uploadedLogoId;
        } else {
          setError('Logo upload failed, but company information will still be saved');
        }
      }

      if (currentLogoUrl === null && !logoFile && company?.logo_image_asset_id) {
        logoAssetId = null;
      }

      if (company) {
        const { error: updateError } = await supabase
          .from('companies')
          .update({
            name: formData.name,
            email: formData.email || null,
            phone: formData.phone || null,
            website: formData.website || null,
            address_line1: formData.address_line1 || null,
            address_line2: formData.address_line2 || null,
            city: formData.city || null,
            state: formData.state || null,
            zip: formData.zip || null,
            logo_image_asset_id: logoAssetId,
            updated_at: new Date().toISOString()
          })
          .eq('id', company.id);

        if (updateError) {
          throw updateError;
        }
      } else {
        const { data: newCompany, error: insertError } = await supabase
          .from('companies')
          .insert({
            name: formData.name,
            email: formData.email || null,
            phone: formData.phone || null,
            website: formData.website || null,
            address_line1: formData.address_line1 || null,
            address_line2: formData.address_line2 || null,
            city: formData.city || null,
            state: formData.state || null,
            zip: formData.zip || null,
            logo_image_asset_id: logoAssetId,
          })
          .select('id')
          .single();

        if (insertError) {
          throw insertError;
        }

        if (newCompany) {
          const { error: userUpdateError } = await supabase
            .from('users')
            .update({ company_id: newCompany.id })
            .eq('id', userId);

          if (userUpdateError) {
            console.error('Error updating user company_id:', userUpdateError);
            throw new Error('Company created but failed to link to user profile');
          }
        }
      }

      setSuccess('Company profile saved successfully');
      setLogoFile(null);
      setLogoPreviewUrl(null);
      await loadCompany();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error saving company:', err);
      setError('Failed to save company profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#0078AE]"></div>
            <p className="mt-2 text-gray-600">Loading company profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Building2 className="w-8 h-8 text-[#0078AE]" />
            Company Settings
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your company profile and contact information
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
            <div className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5">✓</div>
            <p className="text-green-800">{success}</p>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[#0078AE]" />
              Company Logo
            </h2>

            <div className="space-y-4">
              <div className="flex items-start gap-6">
                <div className="flex-shrink-0">
                  {(logoPreviewUrl || currentLogoUrl) ? (
                    <div className="relative">
                      <img
                        src={logoPreviewUrl || currentLogoUrl || ''}
                        alt="Company logo"
                        className="w-32 h-32 object-contain border-2 border-gray-200 rounded-lg bg-gray-50"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                      <ImageIcon className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <label
                    htmlFor="logo-upload"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#0078AE] text-white rounded-lg hover:bg-[#006494] transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    {currentLogoUrl || logoPreviewUrl ? 'Change Logo' : 'Upload Logo'}
                  </label>
                  <input
                    type="file"
                    id="logo-upload"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={handleLogoSelect}
                    className="hidden"
                  />
                  <p className="text-sm text-gray-600 mt-2">
                    Recommended: Square image, PNG or JPG format, max 5MB
                  </p>
                  {uploadingLogo && (
                    <p className="text-sm text-[#0078AE] mt-2 flex items-center gap-2">
                      <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-[#0078AE]"></div>
                      Uploading logo...
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Company Information
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" />
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="w-4 h-4 inline mr-1" />
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-2">
                  <Globe className="w-4 h-4 inline mr-1" />
                  Website
                </label>
                <input
                  type="url"
                  id="website"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://www.example.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#0078AE]" />
              Address
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="address_line1" className="block text-sm font-medium text-gray-700 mb-2">
                  Address Line 1
                </label>
                <input
                  type="text"
                  id="address_line1"
                  value={formData.address_line1}
                  onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="address_line2" className="block text-sm font-medium text-gray-700 mb-2">
                  Address Line 2
                </label>
                <input
                  type="text"
                  id="address_line2"
                  value={formData.address_line2}
                  onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-2">
                    State
                  </label>
                  <input
                    type="text"
                    id="state"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="CA"
                    maxLength={2}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="zip" className="block text-sm font-medium text-gray-700 mb-2">
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    id="zip"
                    value={formData.zip}
                    onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-[#0078AE] text-white rounded-lg hover:bg-[#006494] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
