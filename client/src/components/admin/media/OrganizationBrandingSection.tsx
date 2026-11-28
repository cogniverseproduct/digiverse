import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Trash2,
  RefreshCw,
  AlertCircle,
  Plus,
  Layers,
  Link2,
  FileImage
} from 'lucide-react';
import { DRIVE_IMAGE_HINT, isDriveLink, resolveImageLink } from '../../../lib/driveImage';

export interface OrganizationBrandingSectionProps {
  logoUrl: string;
  onLogoChange: (url: string) => void;
  coverImageUrl: string;
  onCoverImageChange: (url: string) => void;
  additionalBrandingImages?: string[];
  onAdditionalImagesChange?: (urls: string[]) => void;
  title?: string;
  subtitle?: string;
}

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : 'This Google Drive link could not be used');

/** Drive-link input for one image: a pasted Drive file link is checked by the server and replaced with the image URL. */
const DriveLinkInput: React.FC<{
  value: string;
  onChange: (url: string) => void;
  focusClass: string;
  ariaLabel: string;
}> = ({ value, onChange, focusClass, ariaLabel }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resolve = async (raw: string) => {
    if (!isDriveLink(raw)) return;
    setError(null);
    setBusy(true);
    try {
      onChange(await resolveImageLink(raw));
    } catch (err: unknown) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 pt-3 border-t border-dv-line">
      <label className="text-[11px] text-dv-muted flex items-center gap-1 mb-1.5">
        <Link2 className="w-3 h-3" />
        {DRIVE_IMAGE_HINT}
      </label>
      <div className="relative">
        <input
          type="url"
          value={value}
          aria-label={ariaLabel}
          aria-busy={busy}
          onChange={(e) => { setError(null); onChange(e.target.value); }}
          onPaste={(e) => {
            const text = e.clipboardData.getData('text').trim();
            if (isDriveLink(text)) { e.preventDefault(); onChange(text); void resolve(text); }
          }}
          onBlur={(e) => void resolve(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void resolve(value); } }}
          placeholder="https://drive.google.com/file/d/…/view"
          className={`w-full px-3 py-1.5 pr-8 text-xs bg-white border border-dv-line rounded-md text-dv-ink placeholder-dv-muted focus:outline-none ${focusClass} font-mono`}
        />
        {busy && <RefreshCw className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-dv-muted animate-spin" />}
      </div>
      {error && (
        <div className="flex items-center gap-1.5 text-xs text-rose-700 mt-2 bg-rose-50 p-2 rounded border border-rose-200">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

/** A value that can be shown as an image (a raw Drive page link cannot, until it has been converted). */
const showable = (url: string) => Boolean(url) && !isDriveLink(url);

export const OrganizationBrandingSection: React.FC<OrganizationBrandingSectionProps> = ({
  logoUrl,
  onLogoChange,
  coverImageUrl,
  onCoverImageChange,
  additionalBrandingImages = [],
  onAdditionalImagesChange,
  title = 'Organization Branding & Visual Identity',
  subtitle = 'Provide official high-resolution branding assets from Google Drive. These assets strictly populate the Header, Navbar, Footer, and Homepage Hero sections.'
}) => {
  const [isAddingAdditional, setIsAddingAdditional] = useState(false);
  const [additionalError, setAdditionalError] = useState<string | null>(null);
  const [customAdditionalUrl, setCustomAdditionalUrl] = useState('');

  const handleAddAdditionalUrl = async () => {
    const raw = customAdditionalUrl.trim();
    if (!raw || !onAdditionalImagesChange || isAddingAdditional) return;
    setAdditionalError(null);
    setIsAddingAdditional(true);
    try {
      onAdditionalImagesChange([...additionalBrandingImages, await resolveImageLink(raw)]);
      setCustomAdditionalUrl('');
    } catch (err: unknown) {
      setAdditionalError(errorMessage(err));
    } finally {
      setIsAddingAdditional(false);
    }
  };

  const handleRemoveAdditionalImage = (indexToRemove: number) => {
    if (!onAdditionalImagesChange) return;
    onAdditionalImagesChange(additionalBrandingImages.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="border-b border-dv-line pb-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-700" />
          <h3 className="text-base font-bold text-dv-ink tracking-wide">{title}</h3>
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-50 text-indigo-700 border border-indigo-700/50">
            Group A Assets
          </span>
        </div>
        <p className="text-xs text-dv-muted mt-1 leading-relaxed">
          {subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ITEM 1: OFFICIAL ORGANIZATION LOGO */}
        <div className="rounded-xl border border-dv-line bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-dv-ink flex items-center gap-2">
                <FileImage className="w-4 h-4 text-indigo-700" />
                1. Official Organization Logo
              </label>
              <span className="text-[11px] text-dv-muted font-mono">PNG, JPG, WebP, GIF</span>
            </div>

            <div className="relative border-2 border-dashed border-dv-line rounded-lg p-4 bg-white flex flex-col items-center justify-center min-h-[170px] overflow-hidden">
              {showable(logoUrl) ? (
                <div className="w-full flex flex-col items-center justify-center">
                  <div className="p-3 rounded-lg bg-dv-ink/[0.04] border border-dv-line flex items-center justify-center max-w-[220px] max-h-[120px] shadow-inner overflow-hidden">
                    <img
                      src={logoUrl}
                      alt="Organization Logo"
                      className="max-h-24 max-w-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="60" viewBox="0 0 100 60"><rect width="100%" height="100%" fill="%23222"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="10">Invalid Logo</text></svg>';
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onLogoChange('')}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md bg-rose-50 hover:bg-rose-50 text-rose-700 border border-rose-800/60 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 w-full h-full text-center">
                  <div className="w-12 h-12 rounded-full bg-indigo-50 border border-indigo-700/50 flex items-center justify-center text-indigo-700 mb-2">
                    <Link2 className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-dv-ink-2">Paste the logo's Google Drive link below</p>
                  <p className="text-[11px] text-dv-muted mt-0.5">Transparent PNG recommended</p>
                </div>
              )}
            </div>
          </div>

          <DriveLinkInput value={logoUrl} onChange={onLogoChange} focusClass="focus:border-indigo-500" ariaLabel="Organization logo Google Drive link" />
        </div>

        {/* ITEM 2: HERO BANNER / COVER IMAGE */}
        <div className="rounded-xl border border-dv-line bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-dv-ink flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-cyan-700" />
                2. Hero Banner / Cover Image
              </label>
              <span className="text-[11px] text-dv-muted font-mono">16:9 Landscape</span>
            </div>

            <div className="relative border-2 border-dashed border-dv-line rounded-lg p-2 bg-white flex flex-col items-center justify-center min-h-[170px] overflow-hidden group aspect-video">
              {showable(coverImageUrl) ? (
                <div className="relative w-full h-full rounded-md overflow-hidden flex items-center justify-center">
                  <img
                    src={coverImageUrl}
                    alt="Hero Banner"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="170" viewBox="0 0 300 170"><rect width="100%" height="100%" fill="%23222"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23666" font-size="12">Invalid Banner</text></svg>';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white to-transparent flex flex-col justify-end p-3">
                    <span className="text-[10px] text-cyan-700 font-medium tracking-wider uppercase bg-dv-ink/[0.04] px-2 py-0.5 rounded w-max border border-cyan-800/40">
                      Homepage Hero Simulation
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-dv-ink/[0.04] opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => onCoverImageChange('')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-rose-50 hover:bg-rose-50 text-rose-700 border border-rose-800/80 transition shadow-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 w-full h-full text-center">
                  <div className="w-12 h-12 rounded-full bg-cyan-50 border border-cyan-700/50 flex items-center justify-center text-cyan-700 mb-2">
                    <Link2 className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-dv-ink-2">Paste the banner's Google Drive link below</p>
                  <p className="text-[11px] text-dv-muted mt-0.5">High-definition landscape (1920x1080 optimal)</p>
                </div>
              )}
            </div>
          </div>

          <DriveLinkInput value={coverImageUrl} onChange={onCoverImageChange} focusClass="focus:border-cyan-500" ariaLabel="Hero banner Google Drive link" />
        </div>
      </div>

      {/* ITEM 3: ADDITIONAL BRANDING ASSETS */}
      {onAdditionalImagesChange && (
        <div className="rounded-xl border border-dv-line bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <label className="text-sm font-semibold text-dv-ink flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-700" />
                3. Additional Organization Branding Images
              </label>
              <p className="text-[11px] text-dv-muted mt-0.5">
                Secondary logos, co-branding watermarks, emblem variants, and official institutional identity assets.
              </p>
            </div>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-800/50">
              {additionalBrandingImages.length} {additionalBrandingImages.length === 1 ? 'asset' : 'assets'}
            </span>
          </div>

          {additionalError && (
            <div className="flex items-center gap-1.5 text-xs text-rose-700 mb-3 bg-rose-50 p-2 rounded border border-rose-200">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{additionalError}</span>
            </div>
          )}

          {additionalBrandingImages.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {additionalBrandingImages.map((imgUrl, idx) => (
                <div
                  key={`branding_img_${idx}`}
                  className="relative group rounded-lg overflow-hidden border border-dv-line bg-white aspect-square flex items-center justify-center p-1"
                >
                  <img
                    src={imgUrl}
                    alt={`Branding Asset ${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                  <div className="absolute inset-0 bg-dv-ink/[0.04] opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleRemoveAdditionalImage(idx)}
                      className="p-1 rounded bg-rose-50 hover:bg-rose-50 text-rose-700 border border-rose-800 transition"
                      title="Delete asset"
                      aria-label={`Delete branding asset ${idx + 1}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="absolute bottom-1 left-1 px-1 py-0.2 text-[9px] font-mono bg-dv-ink/[0.04] text-dv-ink-2 rounded">
                    #{idx + 1}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-dv-line rounded-lg p-5 text-center bg-white">
              <p className="text-xs text-dv-muted">No additional branding images yet</p>
              <p className="text-[11px] text-gray-600 mt-0.5">Paste a Google Drive image link below to add one</p>
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <input
              type="url"
              value={customAdditionalUrl}
              aria-label="Additional branding image Google Drive link"
              aria-busy={isAddingAdditional}
              onChange={(e) => { setAdditionalError(null); setCustomAdditionalUrl(e.target.value); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleAddAdditionalUrl(); } }}
              placeholder="Paste a Google Drive image link to add…"
              className="flex-1 px-3 py-1.5 text-xs bg-white border border-dv-line rounded-md text-dv-ink placeholder-dv-muted focus:outline-none focus:border-emerald-500 font-mono"
            />
            <button
              type="button"
              onClick={() => void handleAddAdditionalUrl()}
              disabled={!customAdditionalUrl.trim() || isAddingAdditional}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition"
            >
              {isAddingAdditional ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationBrandingSection;
