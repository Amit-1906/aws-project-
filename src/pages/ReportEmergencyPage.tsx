import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Camera, 
  MapPin, 
  AlertTriangle, 
  UploadCloud, 
  CheckCircle2, 
  Sparkles, 
  Info, 
  ArrowRight,
  ShieldAlert,
  Loader2,
  Trash2,
  RefreshCw,
  Clock,
  User,
  Phone,
  Mail,
  FileCheck,
  AlertOctagon,
  HelpCircle
} from 'lucide-react';
import { useIncidents } from '../context/IncidentContext';
import { 
  IncidentCategory, 
  IncidentSeverity, 
  LocationCoordinates, 
  NewIncidentSubmission,
  PotentialDuplicateMatch 
} from '../types/incident';
import { LocationPickerMap } from '../components/map/LocationPickerMap';
import { DemonstrationBanner } from '../components/common/DemonstrationBanner';
import { validationService, ValidationErrorMap } from '../services/api';

export const ReportEmergencyPage: React.FC = () => {
  const navigate = useNavigate();
  const { createIncidentReport, checkPotentialDuplicates, showToast } = useIncidents();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IncidentCategory>('waterlogging');
  const [severity, setSeverity] = useState<IncidentSeverity>('high');
  const [description, setDescription] = useState('');
  const [occurredAt, setOccurredAt] = useState<string>(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 16);
  });

  const [coordinates, setCoordinates] = useState<LocationCoordinates>({
    lat: 19.0688,
    lng: 72.8797,
    city: 'Mumbai',
    ward: 'L Ward (Kurla)',
    landmark: 'Kurla West Railway Station Subway',
    address: 'Kurla West Station Road underpass, near Platform 1 exit'
  });
  const [customAddress, setCustomAddress] = useState('Kurla West Station Road underpass, near Platform 1 exit');
  const [customLandmark, setCustomLandmark] = useState('Kurla Railway Station West');
  const [customWard, setCustomWard] = useState('L Ward (Kurla)');

  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadStatusText, setUploadStatusText] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrorMap>({});
  const [createdIncidentId, setCreatedIncidentId] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<PotentialDuplicateMatch[] | null>(null);
  const [acknowledgedDuplicate, setAcknowledgedDuplicate] = useState(false);

  useEffect(() => {
    if (coordinates.lat && coordinates.lng) {
      const result = checkPotentialDuplicates({ category, location: coordinates, occurredAt });
      if (result.isPotentialDuplicate) {
        setDuplicateWarning(result.matches);
      } else {
        setDuplicateWarning(null);
      }
    }
  }, [coordinates, category, occurredAt, checkPotentialDuplicates]);

  const processImageFile = (file: File) => {
    setImageError(null);
    const validation = validationService.validateImageFile(file);
    if (!validation.isValid) {
      setImageError(validation.error || 'Invalid file.');
      return;
    }
    setSelectedImage(file);
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) processImageFile(e.target.files[0]);
  };

  const handleDragOver  = (e: React.DragEvent) => { e.preventDefault(); setIsDragOver(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragOver(false); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) processImageFile(e.dataTransfer.files[0]);
  };

  const handleRemoveImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setSelectedImage(null); setImagePreview(null); setImageError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLocationSelect = (coords: LocationCoordinates) => {
    setCoordinates(coords);
    if (coords.address)  setCustomAddress(coords.address);
    if (coords.landmark) setCustomLandmark(coords.landmark);
    if (coords.ward)     setCustomWard(coords.ward);
  };

  const setTimeToCurrent = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    setOccurredAt(new Date(now.getTime() - offset).toISOString().slice(0, 16));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    const submissionPayload: NewIncidentSubmission = {
      title: title.trim(),
      category,
      severity,
      description: description.trim(),
      location: {
        lat: coordinates.lat,
        lng: coordinates.lng,
        city: 'Mumbai',
        address: customAddress.trim() || coordinates.address,
        landmark: customLandmark.trim() || coordinates.landmark,
        ward: customWard || coordinates.ward
      },
      occurredAt: new Date(occurredAt).toISOString(),
      imageFile: selectedImage,
      imagePreviewUrl: imagePreview || undefined,
      reporterContact: {
        name: reporterName.trim() || undefined,
        phone: reporterPhone.trim() || undefined,
        email: reporterEmail.trim() || undefined,
        isAnonymous: !reporterName.trim()
      },
      reportedBy: reporterName.trim() || 'Citizen Contributor',
      flaggedAsDuplicateOf: duplicateWarning && duplicateWarning.length > 0 ? duplicateWarning[0].incidentId : undefined
    };

    const validation = validationService.validateIncidentSubmission(submissionPayload);
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      showToast('Please correct the highlighted form errors before submitting.', 'error');
      window.scrollTo({ top: 180, behavior: 'smooth' });
      return;
    }

    try {
      setIsSubmitting(true);
      setUploadProgress(20);
      setUploadStatusText('Validating report schema and coordinates...');
      await new Promise(r => setTimeout(r, 200));
      setUploadProgress(50);
      setUploadStatusText('Ingesting photo evidence to local S3 storage layer...');
      await new Promise(r => setTimeout(r, 250));
      setUploadProgress(80);
      setUploadStatusText('Evaluating initial provisional severity and Bedrock vision model...');
      const created = await createIncidentReport(submissionPayload);
      setUploadProgress(100);
      setUploadStatusText('Incident registered successfully.');
      setCreatedIncidentId(created.id);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Submission failed:', err);
      showToast(err.message || 'Submission failed. Please check form inputs and retry.', 'error');
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
      setUploadStatusText('');
    }
  };

  const sectionHeader = (num: string | number, label: string, right?: React.ReactNode) => (
    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
      <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
        <span className="w-5 h-5 rounded-full bg-sky-600 text-white font-mono text-[10px] flex items-center justify-center font-bold flex-shrink-0">
          {num}
        </span>
        {label}
      </span>
      {right && <span className="text-[11px] text-slate-400 font-mono">{right}</span>}
    </div>
  );

  const inputBase = (hasError?: boolean) =>
    `w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-2 transition-colors bg-slate-50 focus:bg-white ${
      hasError
        ? 'border-red-400 bg-red-50/40 focus:ring-red-400/30'
        : 'border-slate-200 focus:ring-sky-500/20 focus:border-sky-400'
    }`;

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-20">
      <DemonstrationBanner />

      {/* Page Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-200 uppercase">
            Emergency Reporting Engine
          </span>
          <span className="text-[10px] font-mono text-slate-400 tracking-widest">
            CITIZEN &amp; RESPONDER PORTAL
          </span>
        </div>
        <h1 className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">
          Report Waterlogging or Flood Hazard
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-500 leading-relaxed">
          Submit geotagged inundation reports with photograph evidence. Reports are provisionally scored,
          assigned <strong>UNVERIFIED</strong> status, and queued for field corroboration.
        </p>
      </div>

      {/* Success Banner */}
      {createdIncidentId && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-card animate-in fade-in duration-300">
          <div className="flex items-start space-x-3.5">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-emerald-950">Incident Logged Successfully!</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  STATUS: UNVERIFIED
                </span>
              </div>
              <p className="mt-1 text-xs text-emerald-800 leading-relaxed">
                Incident record{' '}
                <strong className="font-mono text-emerald-950 bg-emerald-100/80 px-1 py-0.5 rounded">
                  [{createdIncidentId}]
                </strong>{' '}
                stored and broadcast to Live Hazard Map and Command Center.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/map')}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors shadow-sm"
                >
                  <span>View on Live Map</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/intelligence')}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-50 text-emerald-900 text-xs font-semibold transition-colors"
                >
                  Open Incident Dossier
                </button>
                <button
                  type="button"
                  onClick={() => { setCreatedIncidentId(null); setTitle(''); setDescription(''); handleRemoveImage(); }}
                  className="text-xs text-emerald-700 hover:underline ml-auto font-bold"
                >
                  + Report Another Hazard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Warning */}
      {duplicateWarning && duplicateWarning.length > 0 && !createdIncidentId && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 shadow-card text-xs text-amber-950 space-y-2">
          <div className="flex items-center space-x-2 text-amber-900 font-bold">
            <AlertOctagon className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>Potential Duplicate Incident Nearby ({duplicateWarning.length} match found)</span>
          </div>
          <p className="text-amber-800 leading-relaxed">
            An active report{' '}
            <strong>{duplicateWarning[0].incidentId}</strong> ("
            {duplicateWarning[0].incidentTitle}") was logged approximately{' '}
            <strong>{duplicateWarning[0].distanceMeters}m</strong> from your selected location within the last 3 hours.
          </p>
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-amber-700 italic">
              Your submission will be preserved as an independent corroborating entry.
            </span>
            <button
              type="button"
              onClick={() => setAcknowledgedDuplicate(true)}
              className="text-[11px] font-bold text-amber-900 underline hover:text-amber-950"
            >
              {acknowledgedDuplicate ? '✓ Duplicate Flag Acknowledged' : 'Acknowledge Notice'}
            </button>
          </div>
        </div>
      )}

      {/* Main Reporting Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-card space-y-7"
      >
        {/* Section 1: Identity */}
        <div className="space-y-4">
          {sectionHeader(1, 'Incident Classification & Title', '* Required fields')}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Incident Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => { setTitle(e.target.value); if (fieldErrors.title) setFieldErrors(p => ({ ...p, title: '' })); }}
              placeholder="e.g. Severe Subway Inundation at Kurla West Underpass"
              className={inputBase(!!fieldErrors.title)}
            />
            {fieldErrors.title && <p className="mt-1 text-[11px] text-red-600 font-medium">{fieldErrors.title}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Incident Category <span className="text-red-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IncidentCategory)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 font-medium text-slate-800"
              >
                <option value="waterlogging">Street Waterlogging / Road Inundation</option>
                <option value="subway_submerged">Railway / Vehicular Subway Submerged</option>
                <option value="drainage_overflow">Major Drainage / Gutter Overflow</option>
                <option value="traffic_disruption">Traffic Gridlock from Flooding</option>
                <option value="tree_fallen">Fallen Tree / Roadway Obstruction</option>
                <option value="culvert_blocked">Blocked Stormwater Culvert / Silt</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Estimated Severity <span className="text-red-500">*</span>
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as IncidentSeverity)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 font-bold text-slate-900"
              >
                <option value="critical">Critical (Water &gt; 3ft / Submerged Underpass / Impassable)</option>
                <option value="high">High (Water 1.5 – 3ft / Cars Stalling / Severe Traffic)</option>
                <option value="medium">Medium (Water &lt; 1.5ft / Drainage Ponding / Slow Traffic)</option>
                <option value="low">Low (Minor Surface Pooling / Precautionary Notice)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Incident Occurrence Time <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={setTimeToCurrent}
                className="text-[11px] font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1"
              >
                <Clock className="w-3 h-3" /> Set to Just Now
              </button>
            </div>
            <input
              type="datetime-local"
              value={occurredAt}
              onChange={(e) => { setOccurredAt(e.target.value); if (fieldErrors.occurredAt) setFieldErrors(p => ({ ...p, occurredAt: '' })); }}
              className={`${inputBase(!!fieldErrors.occurredAt)} font-mono`}
            />
            {fieldErrors.occurredAt && <p className="mt-1 text-[11px] text-red-600 font-medium">{fieldErrors.occurredAt}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Detailed Description &amp; Water Depth <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => { setDescription(e.target.value); if (fieldErrors.description) setFieldErrors(p => ({ ...p, description: '' })); }}
              placeholder="Provide exact details: water depth relative to vehicle tires/curbs, whether cars or pedestrians can cross, stranded commuters, barricades placed..."
              className={`${inputBase(!!fieldErrors.description)} leading-relaxed`}
            />
            <div className="flex items-center justify-between mt-1 text-[11px]">
              {fieldErrors.description ? (
                <span className="text-red-600 font-medium">{fieldErrors.description}</span>
              ) : (
                <span className="text-slate-400">Minimum 15 characters describing current conditions</span>
              )}
              <span className="text-slate-400 font-mono">{description.length} chars</span>
            </div>
          </div>
        </div>

        {/* Section 2: Image Upload */}
        <div className="space-y-3 pt-2">
          {sectionHeader(2, 'Incident Photograph Evidence', 'JPG, PNG, WebP (Max 10 MB)')}

          {!imagePreview ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                isDragOver
                  ? 'border-sky-500 bg-sky-50'
                  : imageError
                    ? 'border-red-300 bg-red-50/20'
                    : 'border-slate-200 hover:border-sky-400 bg-slate-50/60 hover:bg-sky-50/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic"
                onChange={handleFileInputChange}
                className="hidden"
              />
              <div className="w-14 h-14 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mb-3">
                <UploadCloud className="w-7 h-7" />
              </div>
              <span className="text-xs font-bold text-slate-800">Click or drag &amp; drop photo here</span>
              <p className="text-[11px] text-slate-500 mt-1">
                Optical evidence used by Bedrock Vision to calculate provisional submersion depth
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-900 relative">
              <img src={imagePreview} alt="Uploaded evidence" className="w-full h-56 object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-between p-3.5">
                <div className="text-white text-xs">
                  <span className="font-mono text-[10px] text-cyan-300 block font-bold">
                    ✓ EVIDENCE READY: {selectedImage?.name || 'Attached Photo'}
                  </span>
                  <span className="text-slate-300 text-[11px]">
                    Size: {selectedImage ? (selectedImage.size / (1024 * 1024)).toFixed(2) + ' MB' : 'Standard'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white text-xs font-bold flex items-center space-x-1 border border-slate-600"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /><span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="px-2.5 py-1.5 rounded-xl bg-red-600/90 hover:bg-red-700 text-white text-xs font-bold flex items-center space-x-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /><span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {imageError && (
            <p className="text-xs text-red-600 font-medium flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /><span>{imageError}</span>
            </p>
          )}
        </div>

        {/* Section 3: Geolocation */}
        <div className="space-y-3 pt-2">
          {sectionHeader(3, 'Geolocation & Location Mapping', 'OpenStreetMap + GPS')}

          <LocationPickerMap
            initialLat={coordinates.lat}
            initialLng={coordinates.lng}
            onLocationSelect={handleLocationSelect}
            height="300px"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                Street Address / Location Detail <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={customAddress}
                onChange={(e) => { setCustomAddress(e.target.value); if (fieldErrors.address) setFieldErrors(p => ({ ...p, address: '' })); }}
                placeholder="e.g. S.V. Road near Bandra Talao"
                className={inputBase(!!fieldErrors.address)}
              />
              {fieldErrors.address && <p className="mt-1 text-[10px] text-red-600 font-medium">{fieldErrors.address}</p>}
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1.5">Municipal Ward</label>
              <select
                value={customWard}
                onChange={(e) => setCustomWard(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              >
                <option value="L Ward (Kurla)">L Ward (Kurla)</option>
                <option value="K/West (Andheri)">K/West (Andheri)</option>
                <option value="F/South (Parel/Dadar)">F/South (Parel/Dadar)</option>
                <option value="H/East (Santacruz)">H/East (Santacruz)</option>
                <option value="S Ward (Powai/Bhandup)">S Ward (Powai/Bhandup)</option>
                <option value="F/North (Sion/Matunga)">F/North (Sion/Matunga)</option>
                <option value="M/West (Chembur)">M/West (Chembur)</option>
                <option value="H/West (Bandra)">H/West (Bandra)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Reporter Contact */}
        <div className="space-y-3 pt-2">
          {sectionHeader(4, 'Reporter Details (Optional for Field Follow-up)', 'Confidential')}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                <User className="w-3 h-3 text-slate-400" /> Full Name
              </label>
              <input
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="e.g. Anand Sharma / Warden #4"
                className={inputBase()}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" /> Phone Number
              </label>
              <input
                type="tel"
                value={reporterPhone}
                onChange={(e) => { setReporterPhone(e.target.value); if (fieldErrors.phone) setFieldErrors(p => ({ ...p, phone: '' })); }}
                placeholder="e.g. 9820123456"
                className={inputBase(!!fieldErrors.phone)}
              />
              {fieldErrors.phone && <p className="mt-1 text-[10px] text-red-600 font-medium">{fieldErrors.phone}</p>}
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" /> Email Address
              </label>
              <input
                type="email"
                value={reporterEmail}
                onChange={(e) => { setReporterEmail(e.target.value); if (fieldErrors.email) setFieldErrors(p => ({ ...p, email: '' })); }}
                placeholder="e.g. reporter@example.com"
                className={inputBase(!!fieldErrors.email)}
              />
              {fieldErrors.email && <p className="mt-1 text-[10px] text-red-600 font-medium">{fieldErrors.email}</p>}
            </div>
          </div>
        </div>

        {/* Upload Progress */}
        {isSubmitting && (
          <div className="p-4 bg-sky-50 border border-sky-200 rounded-2xl space-y-2 animate-in fade-in">
            <div className="flex items-center justify-between text-xs text-sky-950 font-bold font-mono">
              <span className="flex items-center gap-1.5">
                <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                {uploadStatusText}
              </span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-sky-200 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-600 transition-all duration-300 ease-out rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Submit Actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-500 flex items-center space-x-1.5">
            <Info className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span>Assigned initial verification status as <strong>UNVERIFIED</strong>.</span>
          </div>
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white shadow-card transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /><span>Processing Submission...</span></>
              ) : (
                <><ShieldAlert className="w-4 h-4" /><span>Submit Incident Report</span></>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
