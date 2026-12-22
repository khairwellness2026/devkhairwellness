'use client';

import { useState, useEffect } from 'react';
import { MediaAsset } from '@/types';
import {
  Upload,
  Folder,
  Copy,
  Trash2,
  Check,
  Image as ImageIcon,
  AlertCircle,
  Search,
  Layers,
} from 'lucide-react';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const DEFAULT_ALLOWED_FORMATS = 'jpg,jpeg,png,webp,avif,gif';
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function MediaLibraryClient({ canDelete = false }: { canDelete?: boolean }) {
  const folders = [
    'khair',
    'khair/media',
    'khair/branding',
    'khair/homepage',
    'khair/departments',
    'khair/departments/banners',
    'khair/doctors',
    'khair/gallery',
    'khair/pages',
    'khair/banners',
    'khair/uploads',
  ];

  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadAssets() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const endpoint =
          selectedFolder === 'all'
            ? '/api/admin/media'
            : `/api/admin/media?folder=${encodeURIComponent(selectedFolder)}`;
        const res = await fetch(endpoint, { signal: controller.signal });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load media assets');
        if (active) setAssets(Array.isArray(data.assets) ? data.assets : []);
      } catch (err: any) {
        if (active && err?.name !== 'AbortError') {
          setAssets([]);
          setErrorMsg(err.message || 'Could not load assets.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAssets();
    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedFolder]);

  const copyUrl = async (url: string, id: string) => {
    setErrorMsg(null);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 2000);
    } catch {
      setErrorMsg('Could not copy URL to clipboard. Please copy it manually.');
    }
  };

  const uploadTargetFolder = selectedFolder === 'all' ? 'khair/uploads' : selectedFolder;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg('Only JPG, PNG, WebP, AVIF, and GIF images are allowed.');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('Image size exceeds the 10MB upload limit.');
      return;
    }

    setUploading(true);
    setErrorMsg(null);
    try {
      const signRes = await fetch('/api/cloudinary/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: uploadTargetFolder }),
      });
      const signData = await signRes.json();
      if (!signRes.ok) throw new Error(signData.error || 'Signing failed');

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signData.apiKey);
      formData.append('timestamp', signData.timestamp.toString());
      formData.append('signature', signData.signature);
      formData.append('folder', signData.folder);
      formData.append('allowed_formats', signData.allowedFormats || DEFAULT_ALLOWED_FORMATS);

      const uploadUrl = `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`;
      const cloudRes = await fetch(uploadUrl, { method: 'POST', body: formData });
      const cloudData = await cloudRes.json();
      if (!cloudRes.ok || !cloudData.secure_url) {
        throw new Error(cloudData.error?.message || 'Cloudinary upload failed');
      }

      const saveRes = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: file.name,
          public_id: cloudData.public_id,
          secure_url: cloudData.secure_url,
          format: cloudData.format,
          bytes: cloudData.bytes,
          width: cloudData.width,
          height: cloudData.height,
          folder: signData.folder,
          alt_text: file.name.replace(/\.[^.]+$/, ''),
        }),
      });
      const saveData = await saveRes.json().catch(() => ({}));
      if (!saveRes.ok) {
        throw new Error(saveData.error || 'Failed to record uploaded asset in database');
      }

      if (saveData.asset) {
        setAssets((prev) => [saveData.asset as MediaAsset, ...prev]);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    if (!canDelete) return;
    if (!confirm(`Delete image "${asset.name}" permanently from Cloudinary and database?`)) return;

    setErrorMsg(null);
    try {
      const res = await fetch('/api/cloudinary/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publicId: asset.public_id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Deletion failed');
      setAssets((prev) => prev.filter((a) => a.id !== asset.id));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete asset.');
    }
  };

  const searchLower = search.trim().toLowerCase();
  const filteredAssets = searchLower
    ? assets.filter(
        (a) =>
          a.name.toLowerCase().includes(searchLower) ||
          a.public_id.toLowerCase().includes(searchLower) ||
          a.folder.toLowerCase().includes(searchLower) ||
          (a.alt_text && a.alt_text.toLowerCase().includes(searchLower))
      )
    : assets;

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="bg-white p-4 rounded-3xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by filename, public ID, or folder..."
              className="w-full px-3.5 py-2 pl-9 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[11px] text-gray-400 hidden md:inline">
              Uploads to <code className="font-mono text-gray-600">{uploadTargetFolder}</code>
            </span>
            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl shadow-sm transition-colors cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Signing & Uploading...' : 'Upload Image'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                disabled={uploading}
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
          <button
            type="button"
            onClick={() => setSelectedFolder('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedFolder === 'all'
                ? 'bg-khair-deepForest text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All folders</span>
          </button>

          {folders.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setSelectedFolder(f)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                selectedFolder === f
                  ? 'bg-khair-deepForest text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Folder className="w-3.5 h-3.5" />
              <span>{f === 'khair' ? 'khair (root)' : f.replace('khair/', '')}</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-gray-400">Loading media assets...</div>
      ) : filteredAssets.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-white rounded-3xl overflow-hidden border border-gray-200 shadow-sm flex flex-col justify-between group"
            >
              <div>
                <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                  <img
                    src={asset.secure_url}
                    alt={asset.alt_text || asset.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {asset.width && asset.height && (
                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white text-[9px] font-mono px-2 py-0.5 rounded-full">
                      {asset.width}x{asset.height}
                    </div>
                  )}
                  {selectedFolder === 'all' && (
                    <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white text-[9px] font-medium px-2 py-0.5 rounded-full max-w-[60%] truncate">
                      {asset.folder}
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-1.5">
                  <p className="text-xs font-bold text-gray-800 truncate" title={asset.name}>
                    {asset.name}
                  </p>
                  <p className="text-[10px] font-mono text-gray-400 truncate" title={asset.public_id}>
                    {asset.public_id}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] text-gray-500">
                    {asset.format && (
                      <span className="px-1.5 py-0.5 rounded bg-gray-100 font-semibold uppercase text-gray-600">
                        {asset.format}
                      </span>
                    )}
                    <span>{formatBytes(asset.bytes)}</span>
                    <span>•</span>
                    <span>
                      {asset.created_at ? new Date(asset.created_at).toLocaleDateString() : '—'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => copyUrl(asset.secure_url, asset.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-khair-deepForest bg-khair-warmIvory rounded-lg hover:bg-khair-softBeige transition-colors cursor-pointer"
                >
                  {copiedId === asset.id ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedId === asset.id ? 'Copied' : 'Copy URL'}</span>
                </button>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    aria-label="Delete asset"
                    className="p-1 text-gray-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-gray-200 p-8 space-y-2">
          <ImageIcon className="w-8 h-8 text-gray-300 mx-auto" />
          <p className="text-xs text-gray-500">
            {searchLower
              ? `No media assets match "${search}".`
              : selectedFolder === 'all'
              ? 'No media assets tracked yet. Upload images above to index them here.'
              : `No media assets found in folder "${selectedFolder}". Upload images above to track them here.`}
          </p>
        </div>
      )}
    </div>
  );
}
