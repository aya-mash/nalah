'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { updatePassword } from 'firebase/auth';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Home, 
  Key, 
  Check, 
  X, 
  Edit3, 
  Copy, 
  CheckCheck,
  Upload,
  Shield,
  AlertCircle,
  Eye
} from 'lucide-react';
import { useAuth } from '@/lib/hooks/useAuth';
import { getPromoter, computeCompletenessScore } from '@/lib/firebase/firestore';
import { updatePromoter } from '@/app/actions/promoter';
import { toast } from 'sonner';
import { uploadPromoterImage } from '@/lib/firebase/storage';
import { signOut } from '@/lib/firebase/auth';
import { validatePassword, validatePasswordMatch } from '@/lib/utils/validation';
import type { Promoter } from '@/lib/firebase/firestore';
import { Button } from '@/components/ui/Button';
import ImageLightbox from '@/components/admin/ImageLightbox';

export default function PromoterDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [promoter, setPromoter] = useState<Promoter | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  
  // Password change states
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  
  const [editData, setEditData] = useState({
    fullName: '',
    city: '',
    address: '',
    phone: '',
    altPhone: '',
  });
  
  const [newFacePhoto, setNewFacePhoto] = useState<File | null>(null);
  const [newBodyPhoto, setNewBodyPhoto] = useState<File | null>(null);
  const [facePreview, setFacePreview] = useState<string | null>(null);
  const [bodyPreview, setBodyPreview] = useState<string | null>(null);
  
  const [galleryPhotos, setGalleryPhotos] = useState<File[]>([]);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Fetch promoter data
  useEffect(() => {
    if (user?.uid) {
      setLoading(true);
      getPromoter(user.uid)
        .then(data => {
          if (!data) {
            toast.error('Profile not found');
            router.replace('/apply');
            return;
          }
          setPromoter(data);
          setEditData({
            fullName: data.fullName,
            city: data.city,
            address: data.address,
            phone: data.phone,
            altPhone: data.altPhone,
          });
        })
        .catch(() => {
          toast.error('Failed to load profile');
          router.replace('/apply');
        })
        .finally(() => setLoading(false));
    }
  }, [user?.uid, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'face' | 'body' | 'gallery') => {
    const files = type === 'gallery' ? Array.from(e.target.files || []) : [e.target.files?.[0]];
    
    if (type === 'gallery') {
      // Validate total gallery photo count
      const currentCount = galleryPreviews.length;
      const newCount = files.length;
      
      if (currentCount + newCount > 12) {
        toast.error(`You can only upload ${12 - currentCount} more photo(s). Maximum is 12 photos.`);
        return;
      }
      
      // Validate each file
      const validFiles: File[] = [];
      for (const file of files) {
        if (!file) continue;
        if (!file.type.startsWith('image/')) {
          toast.error('Please select only image files');
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          toast.error('Each image must be less than 5MB');
          continue;
        }
        validFiles.push(file);
      }
      
      // Create previews
      const newPreviews: string[] = [];
      let processed = 0;
      
      validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPreviews.push(reader.result as string);
          processed++;
          
          if (processed === validFiles.length) {
            setGalleryPhotos(prev => [...prev, ...validFiles]);
            setGalleryPreviews(prev => [...prev, ...newPreviews]);
          }
        };
        reader.readAsDataURL(file);
      });
      return;
    }
    
    const file = files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'face') {
          setNewFacePhoto(file);
          setFacePreview(reader.result as string);
        } else {
          setNewBodyPhoto(file);
          setBodyPreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveGalleryPhoto = (index: number) => {
    setGalleryPhotos(prev => prev.filter((_, i) => i !== index));
    setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!promoter) return;
    
    // Validate required fields
    if (!editData.fullName.trim()) {
      toast.error('Full name is required');
      return;
    }
    
    if (!editData.phone.trim()) {
      toast.error('Phone number is required');
      return;
    }
    
    setSaving(true);
    
    try {
      const updates: Partial<Promoter> = {
        fullName: editData.fullName.trim(),
        city: editData.city.trim(),
        address: editData.address.trim(),
        phone: editData.phone.trim(),
        altPhone: editData.altPhone.trim(),
      };
      
      // Upload new photos if provided
      if (newFacePhoto) {
        updates.facePhotoUrl = await uploadPromoterImage(promoter.uid, newFacePhoto, 'face');
      }
      
      if (newBodyPhoto) {
        updates.bodyPhotoUrl = await uploadPromoterImage(promoter.uid, newBodyPhoto, 'body');
      }
      
      // Upload gallery photos
      if (galleryPhotos.length > 0) {
        const galleryUrls: string[] = [...(promoter.galleryPhotos || [])];
        
        for (let i = 0; i < galleryPhotos.length; i++) {
          const galleryUrl = await uploadPromoterImage(
            promoter.uid,
            galleryPhotos[i],
            'body' // Use 'body' as imageType since gallery photos go in same folder
          );
          galleryUrls.push(galleryUrl);
        }
        
        updates.galleryPhotos = galleryUrls;
      }
      
      const result = await updatePromoter(promoter.uid, updates);
      
      if (!result.success) {
        throw new Error(result.error);
      }

      // Refresh promoter data
      const updatedPromoter = await getPromoter(promoter.uid);
      setPromoter(updatedPromoter);
      
      setIsEditing(false);
      setNewFacePhoto(null);
      setNewBodyPhoto(null);
      setFacePreview(null);
      setBodyPreview(null);
      setGalleryPhotos([]);
      setGalleryPreviews([]);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (promoter) {
      setEditData({
        fullName: promoter.fullName,
        city: promoter.city,
        address: promoter.address,
        phone: promoter.phone,
        altPhone: promoter.altPhone,
      });
    }
    setNewFacePhoto(null);
    setNewBodyPhoto(null);
    setFacePreview(null);
    setBodyPreview(null);
    setIsEditing(false);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordErrors({ newPassword: '', confirmPassword: '' });

    const passwordValidation = validatePassword(passwordData.newPassword);
    if (passwordValidation) {
      setPasswordErrors(prev => ({ ...prev, newPassword: passwordValidation }));
      return;
    }

    const matchValidation = validatePasswordMatch(passwordData.newPassword, passwordData.confirmPassword);
    if (matchValidation) {
      setPasswordErrors(prev => ({ ...prev, confirmPassword: matchValidation }));
      return;
    }

    if (!user) return;

    setSaving(true);
    try {
      await updatePassword(user, passwordData.newPassword);
      setPasswordData({ newPassword: '', confirmPassword: '' });
      setIsChangingPassword(false);
      toast.success('Password updated successfully');
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'code' in err) {
        const errorCode = (err as { code: string }).code;
        if (errorCode === 'auth/requires-recent-login') {
          toast.error('Please sign out and sign in again before changing your password');
        } else {
          toast.error('Failed to update password');
        }
      } else {
        toast.error('Failed to update password');
      }
    } finally {
      setSaving(false);
    }
  };

  const copyPublicLink = () => {
    if (!promoter) return;
    
    // Only allow copying link if promoter is active and approved
    if (promoter.status !== 'active' || promoter.reviewStatus !== 'approved') {
      toast.error('Your profile must be approved before sharing the link');
      return;
    }
    
    const slug = promoter.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
    const link = `https://nalah.co.za/p/${slug}`;
    navigator.clipboard.writeText(link);
    setLinkCopied(true);
    toast.success('Profile link copied');
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-[#F2C94C] border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!promoter) return null;

  const completeness = computeCompletenessScore(promoter);
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
  };

  const reviewColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    needs_review: 'bg-orange-100 text-orange-800',
    rejected: 'bg-red-100 text-red-800',
  };

  const hasChanges = 
    editData.fullName !== promoter.fullName ||
    editData.city !== promoter.city ||
    editData.address !== promoter.address ||
    editData.phone !== promoter.phone ||
    editData.altPhone !== promoter.altPhone ||
    newFacePhoto !== null ||
    newBodyPhoto !== null ||
    galleryPhotos.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Fully Responsive */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40"
      >
        <div className="max-w-5xl mx-auto px-3 sm:px-4 lg:px-6 py-2 sm:py-3 lg:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 min-w-0">
              <button
                onClick={() => router.push('/')}
                className="inline-flex items-center gap-1.5 px-2 py-1.5 sm:px-3 sm:py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
                aria-label="Go home"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="hidden sm:inline text-sm font-medium">Home</span>
              </button>
              <div className="hidden sm:block h-5 w-px bg-gray-300"></div>
              <h1 className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 truncate">My Dashboard</h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              <span className="hidden md:inline text-xs sm:text-sm text-gray-600 truncate max-w-[120px] lg:max-w-none">{user?.email}</span>
              <Button variant="secondary" size="sm" onClick={handleSignOut} className="text-xs sm:text-sm px-2.5 py-1.5 sm:px-4 sm:py-2">
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content - Responsive Padding */}
      <main className="max-w-5xl mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Left Sidebar - Stats */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-1 space-y-6"
          >
            {/* Profile Completeness */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Profile</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Completeness</span>
                    <span className="text-sm font-bold text-gray-900">{completeness}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${completeness}%` }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                      className={`h-2.5 rounded-full ${
                        completeness >= 90 ? 'bg-green-500' :
                        completeness >= 70 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                    />
                  </div>
                </div>
                
                {/* Status Badges */}
                <div className="pt-4 border-t border-gray-200 space-y-3">
                  <div>
                    <span className="text-xs text-gray-500 mb-1 block">Account Status</span>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[promoter.status]}`}>
                      {promoter.status === 'active' && <Check className="w-3 h-3" />}
                      {promoter.status === 'pending' && <AlertCircle className="w-3 h-3" />}
                      {promoter.status === 'inactive' && <X className="w-3 h-3" />}
                      {promoter.status.charAt(0).toUpperCase() + promoter.status.slice(1)}
                    </span>
                  </div>
                  
                  {promoter.reviewStatus && (
                    <div>
                      <span className="text-xs text-gray-500 mb-1 block">Review Status</span>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${reviewColors[promoter.reviewStatus]}`}>
                        {promoter.reviewStatus === 'approved' && <CheckCheck className="w-3 h-3" />}
                        {promoter.reviewStatus === 'pending' && <AlertCircle className="w-3 h-3" />}
                        {promoter.reviewStatus === 'needs_review' && <Shield className="w-3 h-3" />}
                        {promoter.reviewStatus === 'needs_review' ? 'Needs Review' :
                         promoter.reviewStatus.charAt(0).toUpperCase() + promoter.reviewStatus.slice(1)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            {promoter.status === 'active' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm"
              >
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Public Profile</h3>
                <Button
                  onClick={copyPublicLink}
                  variant="secondary"
                  className="w-full"
                >
                  {linkCopied ? (
                    <>
                      <CheckCheck className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Link
                    </>
                  )}
                </Button>
              </motion.div>
            )}

            {/* Status Messages */}
            {promoter.status === 'pending' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="bg-yellow-50 border border-yellow-200 rounded-xl p-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-yellow-800">
                    Your application is pending review. You&apos;ll be notified once it&apos;s approved.
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Main Content Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Profile Information Card */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
                {!isEditing && (
                  <Button onClick={() => setIsEditing(true)} variant="secondary" size="sm">
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                )}
              </div>

              <div className="space-y-6">
                {/* Full Name */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <User className="w-4 h-4" />
                    Full Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="fullName"
                      value={editData.fullName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-900">{promoter.fullName}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Mail className="w-4 h-4" />
                    Email
                  </label>
                  <p className="text-gray-600">{promoter.email}</p>
                </div>

                {/* ID Number */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Shield className="w-4 h-4" />
                    ID Number
                  </label>
                  <p className="text-gray-600">{promoter.idNumber} <span className="text-xs">(Cannot be changed)</span></p>
                </div>

                {/* City */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="w-4 h-4" />
                    City / Town
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="city"
                      value={editData.city}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-900">{promoter.city}</p>
                  )}
                </div>

                {/* Address */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Home className="w-4 h-4" />
                    Home Address
                  </label>
                  {isEditing ? (
                    <textarea
                      name="address"
                      value={editData.address}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent resize-none"
                    />
                  ) : (
                    <p className="text-gray-900">{promoter.address}</p>
                  )}
                </div>

                {/* Phone Numbers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4" />
                      Phone Number
                    </label>
                    {isEditing ? (
                      <input
                        type="tel"
                        name="phone"
                        value={editData.phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                      />
                    ) : (
                      <p className="text-gray-900">{promoter.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4" />
                      Alt Phone (Optional)
                    </label>
                    {isEditing ? (
                      <input
                        type="tel"
                        name="altPhone"
                        value={editData.altPhone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                      />
                    ) : (
                      <p className="text-gray-900">{promoter.altPhone || '—'}</p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                {isEditing && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3 pt-6 border-t border-gray-200"
                  >
                    <Button
                      onClick={handleSave}
                      disabled={saving || !hasChanges}
                      loading={saving}
                      className="flex-1"
                    >
                      Save Changes
                    </Button>
                    <Button
                      onClick={handleCancel}
                      disabled={saving}
                      variant="secondary"
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Photos Card */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Profile Photos</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Face Photo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Face Photo</label>
                  <div 
                    className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 border-2 border-gray-200 cursor-pointer hover:border-purple-400 transition-colors"
                    onClick={() => {
                      if (!isEditing) {
                        setLightboxIndex(0);
                        setLightboxOpen(true);
                      }
                    }}
                  >
                    <Image
                      src={facePreview || promoter.facePhotoUrl}
                      alt="Face"
                      fill
                      className="object-cover"
                    />
                    {!isEditing && (
                      <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center">
                        <div className="opacity-0 hover:opacity-100 transition-opacity">
                          <div className="bg-white/90 rounded-full p-2">
                            <Eye className="w-5 h-5 text-gray-800" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  {isEditing && (
                    <div className="mt-3">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'face')}
                          className="hidden"
                        />
                        <span className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors">
                          <Upload className="w-4 h-4" />
                          {newFacePhoto ? 'Change Photo' : 'Upload New'}
                        </span>
                      </label>
                    </div>
                  )}
                </div>

                {/* Body Photo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Body Photo</label>
                  <div 
                    className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 border-2 border-gray-200 cursor-pointer hover:border-purple-400 transition-colors"
                    onClick={() => {
                      if (!isEditing) {
                        setLightboxIndex(1);
                        setLightboxOpen(true);
                      }
                    }}
                  >
                    <Image
                      src={bodyPreview || promoter.bodyPhotoUrl}
                      alt="Body"
                      fill
                      className="object-cover"
                    />
                    {!isEditing && (
                      <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center">
                        <div className="opacity-0 hover:opacity-100 transition-opacity">
                          <div className="bg-white/90 rounded-full p-2">
                            <Eye className="w-5 h-5 text-gray-800" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  {isEditing && (
                    <div className="mt-3">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'body')}
                          className="hidden"
                        />
                        <span className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors">
                          <Upload className="w-4 h-4" />
                          {newBodyPhoto ? 'Change Photo' : 'Upload New'}
                        </span>
                      </label>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Security Card */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Key className="w-5 h-5 text-gray-600" />
                  <h2 className="text-xl font-bold text-gray-900">Security</h2>
                </div>
                {!isChangingPassword && (
                  <Button onClick={() => setIsChangingPassword(true)} variant="secondary" size="sm">
                    Change Password
                  </Button>
                )}
              </div>

              {isChangingPassword ? (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  onSubmit={handlePasswordChange}
                  className="space-y-6"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => {
                        setPasswordData(prev => ({ ...prev, newPassword: e.target.value }));
                        setPasswordErrors(prev => ({ ...prev, newPassword: '' }));
                      }}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                      placeholder="Enter new password"
                      required
                    />
                    {passwordErrors.newPassword && (
                      <p className="mt-1.5 text-sm text-red-600">{passwordErrors.newPassword}</p>
                    )}
                    <p className="mt-1.5 text-xs text-gray-500">
                      At least 8 characters, including uppercase, lowercase, and a number
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => {
                        setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }));
                        setPasswordErrors(prev => ({ ...prev, confirmPassword: '' }));
                      }}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                      placeholder="Re-enter new password"
                      required
                    />
                    {passwordErrors.confirmPassword && (
                      <p className="mt-1.5 text-sm text-red-600">{passwordErrors.confirmPassword}</p>
                    )}
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      disabled={saving}
                      className="flex-1"
                    >
                      {saving ? 'Updating...' : 'Update Password'}
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setIsChangingPassword(false);
                        setPasswordData({ newPassword: '', confirmPassword: '' });
                        setPasswordErrors({ newPassword: '', confirmPassword: '' });
                      }}
                      variant="secondary"
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </motion.form>
              ) : (
                <p className="text-gray-600">Password is securely stored and encrypted</p>
              )}
            </div>

            {/* Gallery Section - Only for Active/Approved Promoters */}
            {promoter.status === 'active' && promoter.reviewStatus === 'approved' && (
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Field Work Gallery</h2>
                    <p className="text-sm text-gray-600">
                      Upload up to 12 photos showcasing your work in the field
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
                    {(promoter.galleryPhotos?.length || 0) + galleryPreviews.length}/12
                  </span>
                </div>

                {/* Existing Gallery Photos */}
                {promoter.galleryPhotos && promoter.galleryPhotos.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Current Photos</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {promoter.galleryPhotos.map((url, index) => (
                        <div
                          key={`existing-${index}`}
                          className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 border-2 border-gray-200 cursor-pointer hover:border-purple-400 transition-colors group"
                          onClick={() => {
                            if (!isEditing) {
                              setLightboxIndex(2 + index);
                              setLightboxOpen(true);
                            }
                          }}
                        >
                          <Image
                            src={url}
                            alt={`Gallery ${index + 1}`}
                            fill
                            className="object-cover"
                          />
                          {!isEditing && (
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="bg-white/90 rounded-full p-2">
                                  <Eye className="w-4 h-4 text-gray-800" />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Gallery Photos Preview */}
                {galleryPreviews.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">New Photos (Not Saved Yet)</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {galleryPreviews.map((preview, index) => (
                        <div key={`new-${index}`} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 border-2 border-purple-300">
                          <Image
                            src={preview}
                            alt={`New Gallery ${index + 1}`}
                            fill
                            className="object-cover"
                          />
                          <button
                            onClick={() => handleRemoveGalleryPhoto(index)}
                            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload Section */}
                {isEditing && (promoter.galleryPhotos?.length || 0) + galleryPreviews.length < 12 && (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleFileChange(e, 'gallery')}
                        className="hidden"
                      />
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center">
                          <Upload className="w-6 h-6 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">Click to upload gallery photos</p>
                          <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB each</p>
                        </div>
                      </div>
                    </label>
                  </div>
                )}

                {!isEditing && !promoter.galleryPhotos?.length && (
                  <div className="text-center py-8 text-gray-500">
                    <p>No gallery photos yet. Click &quot;Edit Profile&quot; to add some!</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>

        {/* Image Lightbox */}
        <ImageLightbox
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          images={[
            promoter.facePhotoUrl,
            promoter.bodyPhotoUrl,
            ...(promoter.galleryPhotos || [])
          ]}
          currentIndex={lightboxIndex}
          onIndexChange={setLightboxIndex}
        />
      </main>
      
      {/* Floating Save Bar - Shows when editing and has changes */}
      {isEditing && hasChanges && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 shadow-2xl z-50 p-4"
        >
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
              <p className="text-sm font-medium text-gray-700">You have unsaved changes</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleCancel}
                disabled={saving}
                variant="secondary"
                size="sm"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                loading={saving}
                size="sm"
              >
                {saving ? 'Saving...' : 'Save All Changes'}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
