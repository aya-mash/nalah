import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms of Service for Nalah Entertainment promoter platform. Review our terms and conditions for using the platform.',
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-yellow-50 py-12 px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8 md:p-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Terms of Service</h1>
          <p className="text-gray-600 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="prose prose-gray max-w-none space-y-6">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Agreement to Terms</h2>
              <p className="text-gray-700 leading-relaxed">
                By accessing and using Nalah&apos;s promoter management platform, you agree to be bound by these Terms of Service
                and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from
                using this platform.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Promoter Responsibilities</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                As a registered promoter on our platform, you agree to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                <li>Provide accurate and truthful information during registration</li>
                <li>Maintain the confidentiality of your account credentials</li>
                <li>Upload authentic photos that accurately represent you</li>
                <li>Conduct yourself professionally when representing brands</li>
                <li>Comply with all local laws and regulations during promotional activities</li>
                <li>Notify us immediately of any unauthorized use of your account</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Photo and Content Usage</h2>
              <p className="text-gray-700 leading-relaxed">
                By uploading photos and content to the platform, you grant Nalah a non-exclusive, worldwide, royalty-free
                license to use, display, and distribute your content for the purposes of promoter management, marketing, and
                brand representation. You retain ownership of your content but warrant that you have the right to grant this license.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Account Approval and Termination</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Nalah reserves the right to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                <li>Approve or reject any promoter application at our sole discretion</li>
                <li>Suspend or terminate accounts that violate these terms</li>
                <li>Remove inappropriate content or photos</li>
                <li>Update profile information to maintain accuracy</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Privacy and Data Protection</h2>
              <p className="text-gray-700 leading-relaxed">
                Your privacy is important to us. Please review our{' '}
                <Link href="/privacy" className="text-purple-600 hover:text-purple-700 font-medium underline">
                  Privacy Policy
                </Link>{' '}
                to understand how we collect, use, and protect your personal information.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Payment and Compensation</h2>
              <p className="text-gray-700 leading-relaxed">
                Payment terms for promotional work will be agreed upon separately between promoters and Nalah. All payments
                are subject to successful completion of assigned tasks and compliance with brand guidelines.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Intellectual Property</h2>
              <p className="text-gray-700 leading-relaxed">
                The Nalah platform, including its design, functionality, and content (excluding user-uploaded content), is
                protected by copyright and other intellectual property laws. You may not copy, modify, or distribute any
                part of the platform without written permission.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Limitation of Liability</h2>
              <p className="text-gray-700 leading-relaxed">
                Nalah shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting
                from your use of the platform. We do not guarantee uninterrupted or error-free service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Changes to Terms</h2>
              <p className="text-gray-700 leading-relaxed">
                We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting
                to the platform. Your continued use of the platform after changes constitutes acceptance of the modified terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Contact Information</h2>
              <p className="text-gray-700 leading-relaxed">
                If you have questions about these Terms of Service, please contact us through our support channels.
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/privacy"
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg font-medium text-center transition-colors"
            >
              View Privacy Policy
            </Link>
            <Link
              href="/"
              className="px-6 py-3 bg-gradient-to-r from-[#9b87f5] to-[#f2c94c] hover:from-[#8b77e5] hover:to-[#e2b93c] text-white rounded-lg font-medium text-center transition-all"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
