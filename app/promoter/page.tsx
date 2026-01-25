'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import { usePromoter } from '@/lib/hooks/usePromoter';
import { showToast } from '@/lib/hooks/useToast';
import { updatePromoter } from '@/lib/firebase/firestore';
import { uploadPromoterImage } from '@/lib/firebase/storage';
import { signOut } from '@/lib/firebase/auth';
import type { Promoter } from '@/lib/firebase/firestore';

export default function PromoterDashboard() {
  const router = useRouter();
  const { user, loading: authLoading, isAdminUser } = useAuth();
  const { promoter, loading: promoterLoading, refresh } = usePromoter(user?.uid || null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [editData, setEditData] = useState({
    fullName: '',
    city: '',
    address: '',
    phone: '',
    altPhone: '',
  });
  
  const [newFacePhoto, setNewFacePhoto] = useState<File | null>(null);
  const [newBodyPhoto, setNewBodyPhoto] = useState<File | null>(null);

  const loading = authLoading || promoterLoading;

  // Redirect if not authenticated
  if (!authLoading && !user) {
    router.push('/');
    return null;
  }

  // Redirect admins to admin dashboard
  if (!authLoading && isAdminUser) {
    router.push('/admin');
    return null;
  }

  // Redirect if no promoter profile
  if (!promoterLoading && user && !promoter) {
    router.push('/apply');
    return null;
  }

  // Initialize form data when promoter loads
  if (promoter && editData.fullName === '') {
    setEditData({
      fullName: promoter.fullName,
      city: promoter.city,
      address: promoter.address,
      phone: promoter.phone,
      altPhone: promoter.altPhone,
    });
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'face' | 'body') => {
    const file = e.target.files?.[0];
    if (file) {
      if (type === 'face') {
        setNewFacePhoto(file);
      } else {
        setNewBodyPhoto(file);
      }
    }
  };

  const handleSave = async () => {
    if (!promoter) return;
    
    setSaving(true);
    
    try {
      const updates: Partial<Promoter> = {
        fullName: editData.fullName,
        city: editData.city,
        address: editData.address,
        phone: editData.phone,
        altPhone: editData.altPhone,
      };
      
      // Upload new photos if provided
      if (newFacePhoto) {
        updates.facePhotoUrl = await uploadPromoterImage(promoter.uid, newFacePhoto, 'face');
      }
      
      if (newBodyPhoto) {
        updates.bodyPhotoUrl = await uploadPromoterImage(promoter.uid, newBodyPhoto, 'body');
      }
      
      await updatePromoter(promoter.uid, updates);
      await refresh();
      
      setIsEditing(false);
      setNewFacePhoto(null);
      setNewBodyPhoto(null);
      showToast('Profile updated successfully', 'success');
    } catch {
      showToast('Failed to update profile. Please try again.', 'error');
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
    setIsEditing(false);
  };

  const copyPublicLink = () => {
    if (!user) return;
    const link = `${window.location.origin}/p/${user.uid}`;
    navigator.clipboard.writeText(link);
    showToast('Profile link copied to clipboard', 'success');
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <div className="text-[#0b0b0b]">Loading...</div>
      </div>
    );
  }

  if (!promoter) return null;

  const statusColor = {
    pending: 'bg-yellow-100 text-yellow-800',
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <nav className="bg-[#0b0b0b] text-white py-4 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Promoter Dashboard</h1>
          <button
            onClick={handleSignOut}
            className="px-4 py-2 bg-[#f2c94c] text-[#0b0b0b] rounded-lg hover:bg-[#e0b73d] transition-colors"
          >
            Sign Out
          </button>
        </div>
      </nav>
      
      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#0b0b0b] mb-2">My Profile</h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-[#6b7280]">Status:</span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[promoter.status]}`}>
                  {promoter.status === 'pending' ? 'Pending Review' : 
                   promoter.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            
            {!isEditing && promoter.status === 'active' && (
              <div className="flex gap-2">
                <button
                  onClick={copyPublicLink}
                  className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
                >
                  Copy Public Link
                </button>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-[#f2c94c] text-[#0b0b0b] font-semibold rounded-lg hover:bg-[#e0b73d] transition-colors"
                >
                  Edit Profile
                </button>
              </div>
            )}

            {!isEditing && promoter.status !== 'active' && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-[#f2c94c] text-[#0b0b0b] font-semibold rounded-lg hover:bg-[#e0b73d] transition-colors"
              >
                Edit Profile
              </button>
            )}
          </div>
          
          {promoter.status === 'pending' && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
              Your application is pending review. You will be notified once it&apos;s approved.
            </div>
          )}
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[#0b0b0b] mb-2">Full Name</label>
              {isEditing ? (
                <input
                  type="text"
                  name="fullName"
                  value={editData.fullName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                />
              ) : (
                <p className="text-[#0b0b0b]">{promoter.fullName}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#0b0b0b] mb-2">ID Number</label>
              <p className="text-[#6b7280]">{promoter.idNumber} (Cannot be changed)</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#0b0b0b] mb-2">City / Town</label>
              {isEditing ? (
                <input
                  type="text"
                  name="city"
                  value={editData.city}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                />
              ) : (
                <p className="text-[#0b0b0b]">{promoter.city}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#0b0b0b] mb-2">Home Address</label>
              {isEditing ? (
                <textarea
                  name="address"
                  value={editData.address}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                />
              ) : (
                <p className="text-[#0b0b0b]">{promoter.address}</p>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#0b0b0b] mb-2">Phone Number</label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={editData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                  />
                ) : (
                  <p className="text-[#0b0b0b]">{promoter.phone}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0b0b0b] mb-2">Alternative Number</label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="altPhone"
                    value={editData.altPhone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                  />
                ) : (
                  <p className="text-[#0b0b0b]">{promoter.altPhone}</p>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#0b0b0b] mb-2">Face Photo</label>
                <div className="relative w-full h-64 rounded-lg overflow-hidden mb-2">
                  <img 
                    src={promoter.facePhotoUrl} 
                    alt="Face" 
                    className="w-full h-full object-cover"
                  />
                </div>
                {isEditing && (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'face')}
                    className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                  />
                )}
                {newFacePhoto && (
                  <p className="mt-2 text-sm text-[#6b7280]">New: {newFacePhoto.name}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0b0b0b] mb-2">Full-Body Photo</label>
                <div className="relative w-full h-64 rounded-lg overflow-hidden mb-2">
                  <img 
                    src={promoter.bodyPhotoUrl} 
                    alt="Body" 
                    className="w-full h-full object-cover"
                  />
                </div>
                {isEditing && (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'body')}
                    className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                  />
                )}
                {newBodyPhoto && (
                  <p className="mt-2 text-sm text-[#6b7280]">New: {newBodyPhoto.name}</p>
                )}
              </div>
            </div>
            
            {isEditing && (
              <div className="flex gap-4 pt-6 border-t border-[#e5e7eb]">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-[#f2c94c] text-[#0b0b0b] font-semibold py-3 px-6 rounded-lg hover:bg-[#e0b73d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex-1 bg-gray-200 text-[#0b0b0b] font-semibold py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
