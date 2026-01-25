export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[#0b0b0b] mb-4">Profile Not Found</h1>
        <p className="text-[#6b7280] mb-6">
          This promoter profile is not available or has not been activated yet.
        </p>
        <a 
          href="/"
          className="inline-block px-6 py-3 bg-[#f2c94c] text-[#0b0b0b] font-semibold rounded-lg hover:bg-[#e0b73d] transition-colors"
        >
          Go to Homepage
        </a>
      </div>
    </div>
  );
}
