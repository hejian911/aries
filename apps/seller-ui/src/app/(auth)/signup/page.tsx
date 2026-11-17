'use client';
import React, { useState } from 'react';
import SignupForm, { SignupFormData } from '@/components/form/signupForm';
import OtpVerificationForm from '@/components/form/otpVerificationForm';

const Signup = () => {
  const [activeStep] = useState(1);
  const [showOtp, setShowOtp] = useState(false);
  const [userData, setUserData] = useState<SignupFormData | null>(null);

  return (
    <div className="w-full flex flex-col items-center pt-10 min-h-screen">
      <div className="flex items-center justify-between w-full md:w-[50%] mb-8">
        {[1, 2, 3].map((step) => (
          <div
            key={step}
            className="flex-1 relative flex flex-col items-center"
          >
            {step < 3 && (
              <div
                className={`absolute top-5 left-1/2 w-full h-1 -translate-y-1/2 -z-10 ${
                  step < activeStep ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            )}
            <div
              className={`w-10 h-10 flex items-center justify-center rounded-full text-white font-bold relative z-10 ${
                step <= activeStep ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              {step}
            </div>
            <span className="text-sm mt-2 text-center font-medium">
              {step === 1
                ? 'Create Account'
                : step === 2
                  ? 'Setup Shop'
                  : 'Setup Payment'}
            </span>
          </div>
        ))}
      </div>
      {/*Strps Content*/}
      <div className="md:w-120 p-8 bg-gray-100 shadow rounded-lg">
        {activeStep === 1 && (
          <>
            {!showOtp ? (
              <SignupForm
                onSuccess={(data) => {
                  setUserData(data);
                  setShowOtp(true);
                }}
              />
            ) : (
              <OtpVerificationForm userData={userData} />
            )}
          </>
        )}
      </div>

      {/*   <div className="w-full py-10 min-h-[85vh] bg-[#f1f1f1] items-center justify-center">
        <h1 className="text-4xl font-poppins font-semibold text-black text-center">
          Signup
        </h1>
        <p className="text-center text-lg font-medium py-3 text-[#00000099]">
          Home . Signup
        </p>

        <div className="w-full flex justify-center">
          <div className="md:w-120 p-8 bg-white shadow rounded-lg">
            <h3 className="text-3xl font-semibold text-center mb-2">
              Signup Here
            </h3>
            <p className="text-center text-lg font-medium py-3 text-gray-500 mb-4">
              Welcome, please enter your credentials to access your account.
              Already have an account?{' '}
              <Link href="/login" className="text-blue-500">
                Login here
              </Link>
            </p>

            <GoogleButton />
            <div className="flex items-center my-5 text-gray-400 text-sm">
              <div className="flex-1 border-t border-gray-300" />
              <span className="mx-2">Or Sign in with Email</span>
              <div className="flex-1 border-t border-gray-300" />
            </div>

            {!showOtp ? (
              <SignupForm
                onSuccess={(data) => {
                  setUserData(data);
                  setShowOtp(true);
                }}
              />
            ) : (
              <OtpVerificationForm userData={userData} />
            )}
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default Signup;
