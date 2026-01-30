"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applicationSubmitSchema } from "@/lib/validation";
import type { ApplicationSubmitData } from "@/lib/validation";
import { submitApplication } from "@/app/actions/auth";
import { signIn } from "@/lib/firebase/auth";
import { useRateLimit } from "@/lib/hooks/useRateLimit";
import { useAuth } from "@/lib/hooks/useAuth";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { motion, AnimatePresence } from "framer-motion";

type FormStep = 1 | 2 | 3;

export default function ApplyPage() {
  const router = useRouter();
  const { user, isAdminUser, loading: authLoading } = useAuth();
  const [isRateLimited, checkRateLimit] = useRateLimit(5000);
  const [currentStep, setCurrentStep] = useState<FormStep>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors, isValid, isDirty },
  } = useForm<ApplicationSubmitData>({
    resolver: zodResolver(applicationSubmitSchema),
    mode: "onChange",
    defaultValues: {
      fullName: "",
      email: "",
      idNumber: "",
      city: "",
      address: "",
      phone: "",
      altPhone: "",
      password: "",
      confirmPassword: "",
      consentGiven: false,
    },
  });

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      // User is already authenticated, redirect to appropriate dashboard
      if (isAdminUser) {
        router.replace('/admin');
      } else {
        router.replace('/promoter');
      }
    }
  }, [user, isAdminUser, authLoading, router]);

  // Don't render the form if user is already authenticated
  if (authLoading || user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0b0b0b] via-[#1a1a1a] to-[#2a2a2a] flex items-center justify-center">
        <div className="text-[#f2c94c] text-lg">Loading...</div>
      </div>
    );
  }

  const onSubmit = async (data: ApplicationSubmitData) => {
    if (!checkRateLimit()) {
      toast.error("Please wait before submitting again");
      return;
    }

    if (isSubmitting) return; // Prevent duplicate submissions
    
    setIsSubmitting(true);
    try {
      const result = await submitApplication(data);

      if (!result.success) {
        throw new Error(result.error);
      }

      // Auto-login the user after successful registration
      await signIn(data.email, data.password);

      toast.success(
        "Account created! Now complete your profile by uploading photos."
      );
      
      // Small delay to ensure Firebase auth state is fully synced
      await new Promise(resolve => setTimeout(resolve, 500));
      router.replace("/complete-profile");
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message.includes("email-already-in-use") ||
          error.message.includes("already exists")
        ) {
          toast.error(
            "An application with this ID number already exists. Please log in instead."
          );
        } else if (error.message.includes("network")) {
          toast.error(
            "Network error. Please check your connection and try again."
          );
        } else {
          toast.error("Failed to submit application. Please try again.");
        }
      } else {
        toast.error("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = async () => {
    let fieldsToValidate: (keyof ApplicationSubmitData)[] = [];

    if (currentStep === 1) {
      fieldsToValidate = ["fullName", "email", "idNumber"];
    } else if (currentStep === 2) {
      fieldsToValidate = ["city", "address", "phone", "altPhone"];
    }

    const isStepValid = await trigger(fieldsToValidate);

    if (isStepValid && !isSubmitting) {
      setCurrentStep((prev) => Math.min(3, prev + 1) as FormStep);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1) as FormStep);
  };

  const progress = (currentStep / 3) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto py-16 px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#F2C94C] rounded-2xl shadow-lg mb-6">
            <svg
              className="w-8 h-8 text-[#0B0B0B]"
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
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[#0B0B0B] mb-4">
            Join Our Team
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Complete the application below to become part of our professional
            promoter network
          </p>
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-8"
        >
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Step {currentStep} of 3
            </span>
            <span className="text-sm font-medium text-gray-700">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-[#F2C94C] h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="flex justify-between mt-3">
            <span
              className={`text-xs ${currentStep >= 1 ? "text-[#0B0B0B] font-semibold" : "text-gray-400"}`}
            >
              Personal Info
            </span>
            <span
              className={`text-xs ${currentStep >= 2 ? "text-[#0B0B0B] font-semibold" : "text-gray-400"}`}
            >
              Contact Details
            </span>
            <span
              className={`text-xs ${currentStep >= 3 ? "text-[#0B0B0B] font-semibold" : "text-gray-400"}`}
            >
              Security & Consent
            </span>
          </div>
        </motion.div>

        {/* Privacy Notice */}
        <Card className="mb-10 !bg-blue-50 !border-2 !border-blue-200">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
            </div>
            <div>
              <h3 className="font-bold text-[#0B0B0B] mb-2 text-lg">
                Your privacy matters
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                Your information is used solely for verification and profile
                management. Your profile will only be public after admin
                approval and activation.
              </p>
            </div>
          </div>
        </Card>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <AnimatePresence mode="wait">
            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="!shadow-lg">
                  <h3 className="text-2xl font-bold text-[#0B0B0B] mb-8 flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#F2C94C] rounded-xl flex items-center justify-center text-[#0B0B0B] font-bold text-lg">
                      1
                    </div>
                    Personal Information
                  </h3>

                  <div className="space-y-6">
                    <Controller
                      name="fullName"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          label="Full Name"
                          placeholder="Enter your full name"
                          required
                          error={errors.fullName?.message}
                        />
                      )}
                    />

                    <Controller
                      name="email"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          type="email"
                          label="Email Address"
                          placeholder="Enter your email address"
                          required
                          helperText="Used for login and password reset"
                          error={errors.email?.message}
                        />
                      )}
                    />

                    <Controller
                      name="idNumber"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          label="ID Number"
                          placeholder="Enter your 13-digit SA ID number"
                          required
                          helperText="For verification purposes only"
                          error={errors.idNumber?.message}
                        />
                      )}
                    />
                  </div>
                </Card>
              </motion.div>
            )}

            {/* Step 2: Contact Details */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="!shadow-lg">
                  <h3 className="text-2xl font-bold text-[#0B0B0B] mb-8 flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#F2C94C] rounded-xl flex items-center justify-center text-[#0B0B0B] font-bold text-lg">
                      2
                    </div>
                    Contact Details
                  </h3>

                  <div className="space-y-6">
                    <Controller
                      name="city"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          label="City / Town"
                          placeholder="Enter your city or town"
                          required
                          error={errors.city?.message}
                        />
                      )}
                    />

                    <Controller
                      name="address"
                      control={control}
                      render={({ field }) => (
                        <Textarea
                          {...field}
                          label="Home Address"
                          placeholder="Enter your full home address"
                          rows={3}
                          required
                          error={errors.address?.message}
                        />
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Controller
                        name="phone"
                        control={control}
                        render={({ field }) => (
                          <Input
                            {...field}
                            type="tel"
                            label="Phone Number"
                            placeholder="0XX XXX XXXX"
                            required
                            error={errors.phone?.message}
                          />
                        )}
                      />

                      <Controller
                        name="altPhone"
                        control={control}
                        render={({ field }) => (
                          <Input
                            {...field}
                            type="tel"
                            label="Alternative Number"
                            placeholder="0XX XXX XXXX"
                            required
                            error={errors.altPhone?.message}
                          />
                        )}
                      />
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}

            {/* Step 3: Security & Consent */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="!shadow-lg mb-6">
                  <h3 className="text-2xl font-bold text-[#0B0B0B] mb-8 flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#F2C94C] rounded-xl flex items-center justify-center text-[#0B0B0B] font-bold text-lg">
                      3
                    </div>
                    Security & Consent
                  </h3>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Controller
                        name="password"
                        control={control}
                        render={({ field }) => (
                          <Input
                            {...field}
                            type="password"
                            label="Password"
                            placeholder="Create a secure password"
                            required
                            helperText="At least 8 characters, including uppercase, lowercase, and a number"
                            error={errors.password?.message}
                          />
                        )}
                      />

                      <Controller
                        name="confirmPassword"
                        control={control}
                        render={({ field }) => (
                          <Input
                            {...field}
                            type="password"
                            label="Confirm Password"
                            placeholder="Re-enter your password"
                            required
                            error={errors.confirmPassword?.message}
                          />
                        )}
                      />
                    </div>
                  </div>
                </Card>

                <Card className="!bg-gradient-to-br !from-blue-50 !to-white !border-2 !border-blue-100">
                  <Controller
                    name="consentGiven"
                    control={control}
                    render={({ field }) => (
                      <label className="flex items-start gap-4 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="mt-1 h-6 w-6 rounded-lg border-2 border-gray-300 text-[#F2C94C] focus:ring-2 focus:ring-[#F2C94C] cursor-pointer transition-all"
                        />
                        <span className="text-sm text-gray-700 group-hover:text-[#0B0B0B] transition-colors leading-relaxed">
                          <span className="font-bold text-[#0B0B0B] text-base block mb-1">
                            I consent
                          </span>
                          to the collection and storage of my personal
                          information for verification purposes and profile
                          management. I understand that my profile will only be
                          publicly visible if approved and activated by the
                          admin team.
                        </span>
                      </label>
                    )}
                  />
                  {errors.consentGiven && (
                    <p className="mt-3 text-sm text-red-600 flex items-center gap-2">
                      <svg
                        className="w-4 h-4 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {errors.consentGiven.message}
                    </p>
                  )}
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex gap-4 mt-8">
            {currentStep > 1 && (
              <Button
                type="button"
                onClick={handleBack}
                variant="secondary"
                size="lg"
                className="flex-1"
              >
                Back
              </Button>
            )}

            {currentStep < 3 ? (
              <Button
                type="button"
                onClick={handleNext}
                disabled={isSubmitting || !isDirty}
                size="lg"
                className="flex-1 shadow-xl"
              >
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSubmitting || !isValid || !isDirty || isRateLimited}
                loading={isSubmitting}
                size="lg"
                className="flex-1 shadow-xl"
              >
                {isSubmitting
                  ? "Creating Account..."
                  : isRateLimited
                    ? "Please wait..."
                    : "Continue to Photo Upload"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
