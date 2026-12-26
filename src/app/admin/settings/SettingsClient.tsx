'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { SiteSettings, SocialLink } from '@/types';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Settings,
  Image as ImageIcon,
  Share2,
  Menu,
  X,
} from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';
import SocialLinksTab from './SocialLinksTab';
import NavigationTab from './NavigationTab';

export interface AdminNavItem {
  id: string;
  path: string;
  sort_order: number;
  is_published: boolean;
  labels: {
    en: string;
    hi: string;
    ar: string;
  };
}

type SettingsTabKey = 'general' | 'brand' | 'social' | 'navigation';

interface SettingsFormState {
  id?: string;
  site_name: string;
  tagline: string;
  sub_tagline: string;
  phone_primary: string;
  phone_secondary: string;
  whatsapp_number: string;
  email: string;
  address_line: string;
  location_details: string;
  google_maps_url: string;
  footer_text: string;
  logo_url: string;
  emblem_url: string;
  favicon_url: string;
}

function buildInitialForm(initialSettings: SiteSettings | null): SettingsFormState {
  if (initialSettings) {
    return {
      id: initialSettings.id,
      site_name: initialSettings.site_name ?? '',
      tagline: initialSettings.tagline ?? '',
      sub_tagline: initialSettings.sub_tagline ?? '',
      phone_primary: initialSettings.phone_primary ?? '',
      phone_secondary: initialSettings.phone_secondary ?? '',
      whatsapp_number: initialSettings.whatsapp_number ?? '',
      email: initialSettings.email ?? '',
      address_line: initialSettings.address_line ?? '',
      location_details: initialSettings.location_details ?? '',
      google_maps_url: initialSettings.google_maps_url ?? '',
      footer_text: initialSettings.footer_text ?? '',
      logo_url: initialSettings.logo_url ?? '',
      emblem_url: initialSettings.emblem_url ?? '',
      favicon_url: initialSettings.favicon_url ?? '',
    };
  }

  return {
    id: undefined,
    site_name: 'KHAIR International',
    tagline: 'Your Journey Back to Wellbeing',
    sub_tagline: 'Kottakkal Heritage Ayurveda and Integrated Rehabilitation',
    phone_primary: '+91 89215 46584',
    phone_secondary: '',
    whatsapp_number: '+91 89215 46584',
    email: 'info@khairhealthcare.in',
    address_line: 'Kondotty / Kottakkal, Malappuram, Kerala, India',
    location_details: 'Close to Calicut International Airport',
    google_maps_url: 'https://maps.google.com/?q=Kottakkal+Malappuram+Kerala',
    footer_text: '© 2026 KHAIR Healthcare Centre. All Rights Reserved.',
    logo_url: '',
    emblem_url: '',
    favicon_url: '',
  };
}

interface Props {
  initialSettings: SiteSettings | null;
  initialSocialLinks: SocialLink[];
  initialNavItems: AdminNavItem[];
}

export default function SettingsClient({
  initialSettings,
  initialSocialLinks,
  initialNavItems,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SettingsTabKey>('general');

  const initialFormData = useMemo(() => buildInitialForm(initialSettings), [initialSettings]);
  const [form, setForm] = useState<SettingsFormState>(initialFormData);
  const [savedForm, setSavedForm] = useState<SettingsFormState>(initialFormData);

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isSettingsDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(savedForm),
    [form, savedForm]
  );

  useEffect(() => {
    if (!isSettingsDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isSettingsDirty]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save settings');
      }

      const nextSaved = data.settings ? buildInitialForm(data.settings) : { ...form };
      setForm(nextSaved);
      setSavedForm(nextSaved);
      setSavedMsg('Website settings saved to Supabase and live site cache refreshed.');
      setTimeout(() => setSavedMsg(null), 5000);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Could not update website settings.');
    } finally {
      setSaving(false);
    }
  };

  const tabs: Array<{ key: SettingsTabKey; label: string; icon: React.ReactNode }> = [
    { key: 'general', label: 'General & Contact', icon: <Settings className="w-3.5 h-3.5" /> },
    { key: 'brand', label: 'Brand Assets', icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { key: 'social', label: 'Social Links', icon: <Share2 className="w-3.5 h-3.5" /> },
    { key: 'navigation', label: 'Navigation Menu', icon: <Menu className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Settings Section Tabs */}
      <div className="bg-white p-3 rounded-3xl border border-gray-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setError(null);
                setSavedMsg(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-khair-deepForest text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {(activeTab === 'general' || activeTab === 'brand') && isSettingsDirty && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Unsaved changes
          </span>
        )}
      </div>

      {/* General & Brand Assets share the site_settings form */}
      {(activeTab === 'general' || activeTab === 'brand') && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {savedMsg && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'general' && (
            <>
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-4">
                <h3 className="font-serif text-lg font-bold text-khair-deepForest border-b border-gray-100 pb-2">
                  Brand Identity &amp; Titles
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Site Title *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={form.site_name}
                      onChange={(e) => setForm({ ...form, site_name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Tagline
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={form.tagline}
                      onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Institutional Sub-Tagline
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={form.sub_tagline}
                    onChange={(e) => setForm({ ...form, sub_tagline: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Footer Copyright Text
                  </label>
                  <input
                    type="text"
                    maxLength={250}
                    value={form.footer_text}
                    onChange={(e) => setForm({ ...form, footer_text: e.target.value })}
                    placeholder="Leave blank to clear custom footer text"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-4">
                <h3 className="font-serif text-lg font-bold text-khair-deepForest border-b border-gray-100 pb-2">
                  Verified Contact Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Primary Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={form.phone_primary}
                      onChange={(e) => setForm({ ...form, phone_primary: e.target.value })}
                      placeholder="+91 89215 46584"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Secondary Phone
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={form.phone_secondary}
                      onChange={(e) => setForm({ ...form, phone_secondary: e.target.value })}
                      placeholder="Optional secondary number"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      WhatsApp Desk Number *
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={form.whatsapp_number}
                      onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                      placeholder="+91 89215 46584"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Official Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Google Maps Location Link (https://)
                    </label>
                    <input
                      type="url"
                      pattern="https://.*"
                      dir="ltr"
                      value={form.google_maps_url}
                      onChange={(e) => setForm({ ...form, google_maps_url: e.target.value })}
                      placeholder="https://maps.google.com/?q=Kottakkal+Malappuram+Kerala"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Physical Hospital Address *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={300}
                    value={form.address_line}
                    onChange={(e) => setForm({ ...form, address_line: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Location &amp; Accessibility Details
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={form.location_details}
                    onChange={(e) => setForm({ ...form, location_details: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {activeTab === 'brand' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="font-serif text-lg font-bold text-khair-deepForest">
                  Brand Logos &amp; Site Icons
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Upload brand assets to Cloudinary or paste a direct URL. Clearing an asset sets it to empty and falls back to text/default icon.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Primary Logo */}
                <div className="p-4 rounded-2xl bg-khair-warmIvory/30 border border-khair-softBeige flex flex-col justify-between space-y-3">
                  <ImageDropzone
                    value={form.logo_url}
                    onChange={(url) => setForm({ ...form, logo_url: url })}
                    folder="khair/branding"
                    label="Primary Site Logo"
                    aspectRatio="landscape"
                    hint="Transparent PNG or WebP horizontal wordmark"
                  />
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[10px] font-mono text-gray-500 truncate">
                      {form.logo_url || 'Not set'}
                    </span>
                    {form.logo_url && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, logo_url: '' })}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer flex-shrink-0"
                      >
                        <X className="w-3 h-3" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Emblem */}
                <div className="p-4 rounded-2xl bg-khair-warmIvory/30 border border-khair-softBeige flex flex-col justify-between space-y-3">
                  <ImageDropzone
                    value={form.emblem_url}
                    onChange={(url) => setForm({ ...form, emblem_url: url })}
                    folder="khair/branding"
                    label="Brand Emblem / Crest"
                    aspectRatio="square"
                    hint="Square transparent PNG (512×512px recommended)"
                  />
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[10px] font-mono text-gray-500 truncate">
                      {form.emblem_url || 'Not set'}
                    </span>
                    {form.emblem_url && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, emblem_url: '' })}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer flex-shrink-0"
                      >
                        <X className="w-3 h-3" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Favicon */}
                <div className="p-4 rounded-2xl bg-khair-warmIvory/30 border border-khair-softBeige flex flex-col justify-between space-y-3">
                  <ImageDropzone
                    value={form.favicon_url}
                    onChange={(url) => setForm({ ...form, favicon_url: url })}
                    folder="khair/branding"
                    label="Browser Favicon"
                    aspectRatio="square"
                    hint="Square PNG icon (64×64px or 192×192px)"
                  />
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[10px] font-mono text-gray-500 truncate">
                      {form.favicon_url || 'Not set (uses /favicon.ico)'}
                    </span>
                    {form.favicon_url && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, favicon_url: '' })}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer flex-shrink-0"
                      >
                        <X className="w-3 h-3" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-60 rounded-xl shadow-md transition-all cursor-pointer"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {saving
                  ? 'Saving...'
                  : activeTab === 'brand'
                  ? 'Save Brand Assets'
                  : 'Save Settings'}
              </span>
            </button>
          </div>
        </form>
      )}

      {activeTab === 'social' && <SocialLinksTab initialLinks={initialSocialLinks} />}

      {activeTab === 'navigation' && <NavigationTab initialItems={initialNavItems} />}
    </div>
  );
}
