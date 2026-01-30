import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Footer } from "@/components/layout/Footer";
import { getApprovedPromoters } from "@/lib/firebase/firestore";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Professional Promoter Opportunities",
  description:
    "Join Nalah Entertainment's network of professional promoters. Apply today for brand promotion, event hosting, and client engagement opportunities.",
  openGraph: {
    title: "Professional Promoter Opportunities | Nalah Entertainment",
    description:
      "Connect with opportunities that elevate your career in brand promotion and events",
  },
};

export default async function Home() {
  // Fetch active promoter count from database
  const activePromoters = await getApprovedPromoters();
  const activeCount = activePromoters.length;
  
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section - Strong & Confident */}
      <section className="relative overflow-hidden bg-[#0B0B0B]">
        {/* Subtle Background Glow */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#F2C94C] rounded-full filter blur-[120px]"></div>
          <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-[#F2C94C] rounded-full filter blur-[120px]"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32">
          <div className="max-w-4xl mx-auto text-center">
            <div className="animate-fade-in-up">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white mb-6 leading-[1.1] tracking-tight">
                Professional Promoters.
                <br />
                <span className="text-[#F2C94C]">Real Results.</span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
                Connect with opportunities that elevate your career in brand
                promotion, event hosting, and client engagement.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button
                  href="/apply"
                  size="lg"
                  className="min-w-[220px] shadow-xl"
                >
                  Start Application
                </Button>
                <Button
                  href="/login"
                  variant="outline"
                  size="lg"
                  className="min-w-[220px] !text-black !border-white/30 hover:!bg-white hover:!text-[#0B0B0B] hover:!border-white"
                >
                  Promoter Login
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* How It Works - Three Simple Steps */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16 animate-fade-in-up">
          <h2 className="text-4xl md:text-5xl font-bold text-[#0B0B0B] mb-4">
            How It Works
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Join our network in three simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Apply Online",
              description:
                "Complete our straightforward application with your details and photos. Takes less than 10 minutes.",
              icon: (
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              ),
            },
            {
              step: "02",
              title: "Get Reviewed",
              description:
                "Our team reviews your profile and verifies your information. You'll hear from us within 48 hours.",
              icon: (
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              ),
            },
            {
              step: "03",
              title: "Start Working",
              description:
                "Once approved, access your dashboard and start connecting with brands and opportunities.",
              icon: (
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              ),
            },
          ].map((step, index) => (
            <Card
              key={index}
              className="text-center hover-lift"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-16 h-16 bg-[#F2C94C] rounded-2xl flex items-center justify-center text-[#0B0B0B] mx-auto mb-6 shadow-glow">
                {step.icon}
              </div>
              <div className="text-sm font-bold text-[#F2C94C] mb-2 tracking-wider">
                STEP {step.step}
              </div>
              <h3 className="text-2xl font-bold text-[#0B0B0B] mb-3">
                {step.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Services Section - What We Offer */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-[#0B0B0B] mb-4">
              What We Offer
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Comprehensive solutions for brands and dedicated support for
              promoters
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Market Research & Brand Promotion",
                description:
                  "Strategic analysis and promotion that connects brands with their ideal audiences.",
                icon: (
                  <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                ),
              },
              {
                title: "Professional Event Hosting",
                description:
                  "Experienced hostesses and brand ambassadors who make every event memorable.",
                icon: (
                  <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                ),
              },
              {
                title: "Sales & Advertising Excellence",
                description:
                  "Proven strategies that drive results and increase brand visibility.",
                icon: (
                  <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                ),
              },
            ].map((service, index) => (
              <Card key={index} className="hover-lift bg-white">
                <div className="w-14 h-14 bg-[#0B0B0B] rounded-2xl flex items-center justify-center text-[#F2C94C] mb-6">
                  {service.icon}
                </div>
                <h3 className="text-2xl font-bold text-[#0B0B0B] mb-3">
                  {service.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {service.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Join Section - Two Column */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-[#0B0B0B] mb-6">
              Why Join Nalah?
            </h2>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Nalah Consultation & Entertainment is a premier agency dedicated
              to connecting brands with exceptional talent. We don&apos;t just
              fill positions — we build careers.
            </p>
            <div className="space-y-4">
              {[
                "Consistent, quality opportunities",
                "Professional development support",
                "Transparent communication",
                "Competitive compensation",
              ].map((benefit, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-[#F2C94C] rounded-full flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-4 h-4 text-[#0B0B0B]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <span className="text-[#0B0B0B] font-medium">{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {[
              {
                label: "Years Experience",
                value: "7+",
                color: "bg-[#F2C94C]",
              },
              {
                label: "Active Promoters",
                value: activeCount.toString(),
                color: "bg-[#0B0B0B]",
              },
              {
                label: "Events Completed",
                value: "20+",
                color: "bg-[#0B0B0B]",
              },
              {
                label: "Client Satisfaction",
                value: "98%",
                color: "bg-[#F2C94C]",
              },
            ].map((stat, index) => (
              <Card key={index} className="text-center hover-lift">
                <div
                  className={`text-4xl font-black mb-2 ${stat.color === "bg-[#F2C94C]" ? "text-[#F2C94C]" : "text-[#0B0B0B]"}`}
                >
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 font-semibold uppercase tracking-wide">
                  {stat.label}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - Strong & Clear */}
      <section className="bg-[#0B0B0B] py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-gray-300 mb-10 leading-relaxed">
            Join our network of professional promoters and take the next step in
            your career.
          </p>
          <Button href="/apply" size="lg" className="shadow-xl">
            Apply as a Promoter
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
