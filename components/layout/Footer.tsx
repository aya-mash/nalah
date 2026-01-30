import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#0b0b0b] text-gray-400 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-[#f2c94c] text-xl font-bold mb-4">Nalah Entertainment</h3>
            <p className="text-sm leading-relaxed">
              Professional promoter management platform connecting brands with talented ambassadors.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-[#f2c94c] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/apply" className="hover:text-[#f2c94c] transition-colors">
                  Apply as Promoter
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#f2c94c] transition-colors">
                  Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/terms" className="hover:text-[#f2c94c] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#f2c94c] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Nalah Consultation & Entertainment. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
