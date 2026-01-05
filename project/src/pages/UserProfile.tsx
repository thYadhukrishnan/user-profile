import { useState, useEffect } from 'react';
import { User, Save, AlertCircle, Mail, Phone, Calendar, Building2 } from 'lucide-react';
import { mockAuthService } from '../lib/mockAuth';
import { supabase } from '../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import { getStoredUserId } from '../lib/userService';
import { formatPhoneNumber } from '../lib/phoneFormatter';

interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  marketing_opt_in: boolean;
  created_at: string;
  last_login_at: string | null;
  company_id: string | null;
}

interface CompanyInfo {
  id: string;
  name: string;
}

export default function UserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    marketing_opt_in: false
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (!mockAuthService.isAuthenticated()) {
      navigate('/login');
      return;
    }
    loadProfile();
  }, [navigate]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const userId = getStoredUserId();
      if (!userId) {
        setError('Please complete registration to access your profile');
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('users')
        .select('id, email, name, phone, marketing_opt_in, created_at, last_login_at, company_id')
        .eq('id', userId)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching user profile:', fetchError);
        setError('Failed to load user profile');
        setLoading(false);
        return;
      }

      if (!data) {
        setError('User profile not found');
        setLoading(false);
        return;
      }

      setProfile(data);
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        marketing_opt_in: data.marketing_opt_in || false
      });

      if (data.company_id) {
        const { data: company, error: companyError } = await supabase
          .from('companies')
          .select('id, name')
          .eq('id', data.company_id)
          .maybeSingle();

        if (!companyError && company) {
          setCompanyInfo(company);
        }
      }
    } catch (err) {
      console.error('Error loading profile:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData({ ...formData, phone: formatted });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }

    const userId = getStoredUserId();
    if (!userId) {
      setError('Please complete registration to save your profile');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const { error: updateError } = await supabase
        .from('users')
        .update({
          name: formData.name.trim(),
          phone: formData.phone.trim() || null,
          marketing_opt_in: formData.marketing_opt_in
        })
        .eq('id', userId);

      if (updateError) {
        throw updateError;
      }

      setSuccess('Profile updated successfully');
      await loadProfile();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error saving profile:', err);
      setError('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#0078AE]"></div>
            <p className="mt-2 text-gray-600">Loading your profile...</p>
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
            <User className="w-8 h-8 text-[#0078AE]" />
            My Profile
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your personal information and preferences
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
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Personal Information
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name <span className="text-red-500">*</span>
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

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={profile?.email || ''}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                />
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-1" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={handlePhoneChange}
                  placeholder="(555) 123-4567"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Preferences
            </h2>

            <div className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.marketing_opt_in}
                  onChange={(e) => setFormData({ ...formData, marketing_opt_in: e.target.checked })}
                  className="mt-1 w-4 h-4 text-[#0078AE] border-gray-300 rounded focus:ring-[#0078AE]"
                />
                <div>
                  <div className="text-sm font-medium text-gray-900">Marketing Communications</div>
                  <div className="text-sm text-gray-600">
                    Receive updates, newsletters, and promotional content from P3 Tool Box
                  </div>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Account Information
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-gray-700">
                <Calendar className="w-4 h-4 text-[#0078AE]" />
                <span className="font-medium">Member since:</span>
                <span>{profile?.created_at ? formatDate(profile.created_at) : 'N/A'}</span>
              </div>

              {profile?.last_login_at && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar className="w-4 h-4 text-[#0078AE]" />
                  <span className="font-medium">Last login:</span>
                  <span>{formatDate(profile.last_login_at)}</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-gray-700">
                <Building2 className="w-4 h-4 text-[#0078AE]" />
                <span className="font-medium">Company:</span>
                {companyInfo ? (
                  <Link
                    to="/company-profile"
                    className="text-[#0078AE] hover:underline"
                  >
                    {companyInfo.name}
                  </Link>
                ) : (
                  <span className="text-gray-500">No company associated</span>
                )}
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
