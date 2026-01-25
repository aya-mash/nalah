'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useState } from 'react';
import { useSubmitApplication } from '@/lib/hooks/mutations';
import { validateImageFile } from '@/lib/utils/validation';
import { showToast } from '@/lib/hooks/useToast';

const applicationSchema = Yup.object().shape({
  fullName: Yup.string().required('Full name is required'),
  idNumber: Yup.string().required('ID number is required'),
  city: Yup.string().required('City/Town is required'),
  address: Yup.string().required('Home address is required'),
  phone: Yup.string().required('Phone number is required'),
  altPhone: Yup.string().required('Alternative number is required'),
  consentGiven: Yup.boolean().oneOf([true], 'You must provide consent to proceed'),
});

export default function ApplyPage() {
  const router = useRouter();
  const submitApplication = useSubmitApplication();
  
  const [facePhoto, setFacePhoto] = useState<File | null>(null);
  const [bodyPhoto, setBodyPhoto] = useState<File | null>(null);
  const [facePhotoError, setFacePhotoError] = useState<string>('');
  const [bodyPhotoError, setBodyPhotoError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'face' | 'body') => {
    const file = e.target.files?.[0];
    if (file) {
      const validationError = validateImageFile(file);
      
      if (type === 'face') {
        setFacePhotoError(validationError || '');
        if (!validationError) {
          setFacePhoto(file);
        }
      } else {
        setBodyPhotoError(validationError || '');
        if (!validationError) {
          setBodyPhoto(file);
        }
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validation
    if (!formData.fullName || !formData.idNumber || !formData.city || 
        !formData.address || !formData.phone || !formData.altPhone) {
      setError('All fields are required');
      return;
    }
    
    if (!facePhoto || !bodyPhoto) {
      setError('Both face photo and full-body photo are required');
      return;
    }
    
    if (!formData.consentGiven) {
      setError('You must provide consent to proceed');
      return;
    }
    
    setLoading(true);
    
    try {
      // Create a temporary email and password from ID number
      const email = `${formData.idNumber.replace(/\s/g, '')}@promoter.nalah.local`;
      const password = formData.idNumber.replace(/\s/g, '');
      
      // Create Firebase Auth user
      const userCredential = await createUser(email, password);
      const uid = userCredential.user.uid;
      
      // Upload photos
      const facePhotoUrl = await uploadPromoterImage(uid, facePhoto, 'face');
      const bodyPhotoUrl = await uploadPromoterImage(uid, bodyPhoto, 'body');
      
      // Create promoter document
      await createPromoter(uid, {
        fullName: formData.fullName,
        idNumber: formData.idNumber,
        city: formData.city,
        address: formData.address,
        phone: formData.phone,
        altPhone: formData.altPhone,
        facePhotoUrl,
        bodyPhotoUrl,
        status: 'pending',
        consentGiven: true,
      });
      
      showToast('Application submitted successfully!', 'success');
      
      setTimeout(() => {
        router.push('/login');
      }, 1500);
      
    } catch (err) {
      setError((err as Error).message || 'Failed to submit application. Please try again.');
      showToast('Application submission failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#0b0b0b] mb-2">Promoter Application</h1>
            <p className="text-[#6b7280] mb-4">Join Nalah Consultation & Entertainment as a promoter</p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
              <p className="font-medium mb-1">Your privacy is important to us</p>
              <p>Your personal information will be kept confidential and only shared with clients for approved bookings. Photos will be visible only when your profile is activated.</p>
            </div>
          </div>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                Full Name *
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label htmlFor="idNumber" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                ID Number *
              </label>
              <input
                type="text"
                id="idNumber"
                name="idNumber"
                value={formData.idNumber}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                City / Town *
              </label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                Home Address *
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="altPhone" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                  Alternative Number *
                </label>
                <input
                  type="tel"
                  id="altPhone"
                  name="altPhone"
                  value={formData.altPhone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="facePhoto" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                  Face Photo *
                </label>
                <input
                  type="file"
                  id="facePhoto"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'face')}
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                  required
                />
                {facePhoto && (
                  <p className="mt-2 text-sm text-[#6b7280]">{facePhoto.name}</p>
                )}
                {facePhotoError && (
                  <p className="mt-2 text-sm text-red-600">{facePhotoError}</p>
                )}
              </div>
              
              <div>
                <label htmlFor="bodyPhoto" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                  Full-Body Photo *
                </label>
                <input
                  type="file"
                  id="bodyPhoto"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'body')}
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                  required
                />
                {bodyPhoto && (
                  <p className="mt-2 text-sm text-[#6b7280]">{bodyPhoto.name}</p>
                )}
                {bodyPhotoError && (
                  <p className="mt-2 text-sm text-red-600">{bodyPhotoError}</p>
                )}
              </div>
            </div>
            
            <div className="border-t border-[#e5e7eb] pt-6">
              <div className="bg-[#fafafa] border border-[#e5e7eb] rounded-lg p-4 mb-4">
                <div className="flex items-start">
                  <input
                    type="checkbox"
                    id="consentGiven"
                    name="consentGiven"
                    checked={formData.consentGiven}
                    onChange={handleInputChange}
                    className="mt-1 h-5 w-5 text-[#f2c94c] border-[#e5e7eb] rounded focus:ring-[#f2c94c]"
                    required
                  />
                  <label htmlFor="consentGiven" className="ml-3 text-sm text-[#0b0b0b] leading-relaxed">
                    <span className="font-semibold block mb-1">Required: Data Usage Consent</span>
                    I consent to Nalah Consultation & Entertainment collecting, storing, and sharing my information and photos with potential clients for promotional purposes. I understand that my profile will be visible to clients once approved by the admin team.
                  </label>
                </div>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#f2c94c] text-[#0b0b0b] font-semibold py-3 px-6 rounded-lg hover:bg-[#e0b73d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
