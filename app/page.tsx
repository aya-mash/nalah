import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Navigation */}
      <nav className="bg-[#0b0b0b] text-white py-4 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Nalah Consultation & Entertainment</h1>
          <div className="flex gap-4">
            <Link 
              href="/apply"
              className="px-4 py-2 bg-[#f2c94c] text-[#0b0b0b] rounded-lg hover:bg-[#e0b73d] transition-colors font-semibold"
            >
              Apply Now
            </Link>
            <Link 
              href="/login"
              className="px-4 py-2 border border-white text-white rounded-lg hover:bg-white hover:text-[#0b0b0b] transition-colors"
            >
              Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto py-20 px-6">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-[#0b0b0b] mb-6">
            Welcome to Nalah<br />
            <span className="text-[#f2c94c]">Consultation & Entertainment</span>
          </h2>
          <p className="text-xl text-[#6b7280] max-w-2xl mx-auto mb-8">
            Join our premier promotions agency. We connect talented promoters with exciting opportunities 
            for brand promotion, event hosting, and client engagement.
          </p>
          <Link 
            href="/apply"
            className="inline-block px-8 py-4 bg-[#f2c94c] text-[#0b0b0b] font-bold text-lg rounded-lg hover:bg-[#e0b73d] transition-colors"
          >
            Start Your Application
          </Link>
        </div>

        {/* Services Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
          <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-8">
            <div className="w-12 h-12 bg-[#f2c94c] rounded-full flex items-center justify-center mb-4">
              <span className="text-[#0b0b0b] font-bold text-xl">01</span>
            </div>
            <h3 className="text-xl font-bold text-[#0b0b0b] mb-3">Market Research & Brand Promotion</h3>
            <p className="text-[#6b7280]">
              We analyze market trends and promote brands effectively through strategic planning and execution.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-8">
            <div className="w-12 h-12 bg-[#f2c94c] rounded-full flex items-center justify-center mb-4">
              <span className="text-[#0b0b0b] font-bold text-xl">02</span>
            </div>
            <h3 className="text-xl font-bold text-[#0b0b0b] mb-3">Professional Hostesses & Brand Ambassadors</h3>
            <p className="text-[#6b7280]">
              Our talented team provides ushering, hosting, and brand ambassador services for your events.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-8">
            <div className="w-12 h-12 bg-[#f2c94c] rounded-full flex items-center justify-center mb-4">
              <span className="text-[#0b0b0b] font-bold text-xl">03</span>
            </div>
            <h3 className="text-xl font-bold text-[#0b0b0b] mb-3">Advertising & Sales Excellence</h3>
            <p className="text-[#6b7280]">
              Drive sales and increase brand visibility with our dedicated advertising and sales professionals.
            </p>
          </div>
        </div>

        {/* About Section */}
        <div className="mt-20 bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-12">
          <h3 className="text-3xl font-bold text-[#0b0b0b] mb-6">About Us</h3>
          <p className="text-[#6b7280] text-lg mb-4">
            Nalah Consultants and Entertainment is an agency that encompasses every part of a 
            plan to turn a prospective customer into a happy and satisfied customer.
          </p>
          <p className="text-[#6b7280] text-lg">
            In our agency, we make sure the process of getting people interested in your company&apos;s 
            product or service is our priority. This happens through market research, analysis, and 
            understanding your ideal customer&apos;s interests. Marketing pertains to all aspects of a 
            business, including everything from market research, brand promotions, hostessing, 
            ushering, bottle girls, and advertising.
          </p>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center bg-[#0b0b0b] rounded-lg p-12">
          <h3 className="text-3xl font-bold text-white mb-4">Ready to Join Our Team?</h3>
          <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
            Apply now to become part of our professional promoter network and start your journey with Nalah.
          </p>
          <Link 
            href="/apply"
            className="inline-block px-8 py-4 bg-[#f2c94c] text-[#0b0b0b] font-bold text-lg rounded-lg hover:bg-[#e0b73d] transition-colors"
          >
            Apply as a Promoter
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0b0b0b] text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-400">
            © 2026 Nalah Consultation & Entertainment. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
