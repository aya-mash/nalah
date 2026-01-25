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

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <nav className="bg-[#0b0b0b] text-white py-4 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Nalah Consultation & Entertainment</h1>
          <Link href="/" className="text-[#f2c94c] hover:text-[#e0b73d]">
            Back to Home
          </Link>
        </div>
      </nav>
      
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-[#0b0b0b] mb-4">Promoter Application</h2>
          <p className="text-[#6b7280]">
            Complete the application below to join our network of professional promoters.
          </p>
        </div>

        {/* Privacy Reassurance */}
        <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-[#0b0b0b] mb-2">🔒 Your privacy matters to us</h3>
          <p className="text-sm text-[#6b7280]">
            The information you provide will be used solely for verification and profile management. 
            Your profile will only be made public if your application is approved and activated by our admin team.
          </p>
        </div>

        <Formik
          initialValues={{
            fullName: '',
            idNumber: '',
            city: '',
            address: '',
            phone: '',
            altPhone: '',
            consentGiven: false,
          }}
          validationSchema={applicationSchema}
          onSubmit={async (values, { setSubmitting }) => {
            // Validate photos
            if (!facePhoto || !bodyPhoto) {
              showToast('Both face photo and full-body photo are required', 'error');
              setSubmitting(false);
              return;
            }

            if (facePhotoError || bodyPhotoError) {
              showToast('Please fix image validation errors', 'error');
              setSubmitting(false);
              return;
            }

            try {
              await submitApplication.mutateAsync({
                ...values,
                facePhoto,
                bodyPhoto,
              });

              showToast('Application submitted successfully! Please log in with your ID number.', 'success');
              
              // Redirect to login page after short delay
              setTimeout(() => {
                router.push('/login');
              }, 1500);
            } catch (error) {
              if (error instanceof Error && error.message.includes('email-already-in-use')) {
                showToast('An application with this ID number already exists. Please log in instead.', 'error');
              } else {
                showToast('Failed to submit application. Please try again.', 'error');
              }
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-8 space-y-6">
              {/* Full Name */}
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                  Full Name *
                </label>
                <Field
                  type="text"
                  id="fullName"
                  name="fullName"
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                  placeholder="Enter your full name"
                />
                <ErrorMessage name="fullName" component="div" className="mt-1 text-sm text-red-600" />
              </div>

              {/* ID Number */}
              <div>
                <label htmlFor="idNumber" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                  ID Number *
                </label>
                <Field
                  type="text"
                  id="idNumber"
                  name="idNumber"
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                  placeholder="Enter your ID number"
                />
                <ErrorMessage name="idNumber" component="div" className="mt-1 text-sm text-red-600" />
                <p className="mt-1 text-xs text-[#6b7280]">
                  This will be used as your login credentials
                </p>
              </div>

              {/* City */}
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                  City / Town *
                </label>
                <Field
                  type="text"
                  id="city"
                  name="city"
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                  placeholder="Enter your city or town"
                />
                <ErrorMessage name="city" component="div" className="mt-1 text-sm text-red-600" />
              </div>

              {/* Address */}
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                  Home Address *
                </label>
                <Field
                  as="textarea"
                  id="address"
                  name="address"
                  rows={3}
                  className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                  placeholder="Enter your full home address"
                />
                <ErrorMessage name="address" component="div" className="mt-1 text-sm text-red-600" />
              </div>

              {/* Phone Numbers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                    Phone Number *
                  </label>
                  <Field
                    type="tel"
                    id="phone"
                    name="phone"
                    className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                    placeholder="Enter phone number"
                  />
                  <ErrorMessage name="phone" component="div" className="mt-1 text-sm text-red-600" />
                </div>
                
                <div>
                  <label htmlFor="altPhone" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                    Alternative Number *
                  </label>
                  <Field
                    type="tel"
                    id="altPhone"
                    name="altPhone"
                    className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                    placeholder="Enter alternative number"
                  />
                  <ErrorMessage name="altPhone" component="div" className="mt-1 text-sm text-red-600" />
                </div>
              </div>

              {/* Photos */}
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
                    className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                  />
                  {facePhotoError && (
                    <div className="mt-1 text-sm text-red-600">{facePhotoError}</div>
                  )}
                  {facePhoto && !facePhotoError && (
                    <p className="mt-1 text-sm text-green-600">✓ {facePhoto.name}</p>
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
                    className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
                  />
                  {bodyPhotoError && (
                    <div className="mt-1 text-sm text-red-600">{bodyPhotoError}</div>
                  )}
                  {bodyPhoto && !bodyPhotoError && (
                    <p className="mt-1 text-sm text-green-600">✓ {bodyPhoto.name}</p>
                  )}
                </div>
              </div>

              {/* Consent */}
              <div className="border-t border-[#e5e7eb] pt-6">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <Field
                    type="checkbox"
                    name="consentGiven"
                    className="mt-1 h-5 w-5 rounded border-[#e5e7eb] text-[#f2c94c] focus:ring-2 focus:ring-[#f2c94c] cursor-pointer"
                  />
                  <span className="text-sm text-[#6b7280] group-hover:text-[#0b0b0b] transition-colors">
                    <span className="font-semibold text-[#0b0b0b]">I consent</span> to the collection and storage of my personal information 
                    for verification purposes and profile management. I understand that my profile will only be publicly 
                    visible if approved and activated by the admin team.
                  </span>
                </label>
                <ErrorMessage name="consentGiven" component="div" className="mt-2 text-sm text-red-600" />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting || !!facePhotoError || !!bodyPhotoError}
                className="w-full bg-[#f2c94c] text-[#0b0b0b] font-semibold py-3 px-6 rounded-lg hover:bg-[#e0b73d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting Application...' : 'Submit Application'}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
