import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLoginMutation, useVerifyMutation } from "../Features/Posts/postApi";
import toast, { Toaster } from "react-hot-toast";

const SignIn = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    isLogin: "true",
  });

  const [otpVerified, setOtpVerified] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const [sendOtp, { isLoading: sendingOtp }] = useLoginMutation();
  const [verifyOtp, { isLoading: verifyingOtp }] = useVerifyMutation();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSendOtp = async () => {
    if (!formData.email.trim()) {
      toast.error("Please enter your email address", {
        icon: '✉️',
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      toast.error("Please enter a valid email address", {
        icon: '❌',
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      return;
    }

    const toastId = toast.loading('Sending OTP to your email...', {
      style: {
        borderRadius: '10px',
        background: '#fff',
        color: '#333',
      },
    });

    try {
      await sendOtp({
        email: formData.email.trim(),
        isLogin: true,
      }).unwrap();

      toast.success('OTP sent successfully! Please check your inbox', {
        id: toastId,
        icon: '✅',
        duration: 4000,
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      setOtpSent(true);
    } catch (err) {
      console.error("Send OTP error:", err);
      toast.error(
        err.data?.message || "Please Signup first to get OTP.",
        {
          id: toastId,
          icon: '❌',
          style: {
            borderRadius: '10px',
            background: '#fff',
            color: '#333',
          },
        }
      );
    }
  };

  const handleVerifyOtp = async () => {
    if (!formData.otp.trim()) {
      toast.error("Please enter the OTP you received", {
        icon: '🔢',
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      return;
    }

    const toastId = toast.loading('Verifying OTP...', {
      style: {
        borderRadius: '10px',
        background: '#fff',
        color: '#333',
      },
    });

    try {
      await verifyOtp({
        email: formData.email.trim(),
        otp: formData.otp.trim(),
        isLogin: true,
      }).unwrap();

      toast.success('OTP verified successfully! Redirecting...', {
        id: toastId,
        icon: '✅',
        duration: 3000,
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      setOtpVerified(true);

      setTimeout(() => {
        navigate("/home");
      }, 1000);
    } catch (err) {
      console.error("OTP verification failed:", err);
      toast.error(
        err.data?.message || "Invalid OTP. Please check and try again.",
        {
          id: toastId,
          icon: '❌',
          style: {
            borderRadius: '10px',
            background: '#fff',
            color: '#333',
          },
        }
      );
    }
  };

  const handleSignIn = () => {
    if (!otpVerified) {
      toast.error("Please verify your OTP first", {
        icon: '⚠️',
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      return;
    }
    navigate("/home");
  };

  return (
    <div className="flex flex-col lg:flex-row h-auto lg:h-screen font-marathi">
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          className: '',
          duration: 4000,
          style: {
            background: '#ffffff',
            color: '#3A4374',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            padding: '16px 24px',
            fontSize: '15px',
            fontWeight: '500',
            maxWidth: '500px',
          },
        }}
      />

      {/* Left Section */}
      <div className="w-full lg:w-2/4 h-64 lg:h-full bg-green-300">
        <img
          src="./137172-fcsygzyjaw-1582609369 (1).png"
          className="h-full w-full object-cover"
          alt="Sign In Visual"
        />
      </div>

      {/* Right Section */}
      <div className="w-full lg:w-1/2 flex flex-col">
        <p className="mb-4 text-lg lg:text-xl text-end py-6 px-6 lg:py-8 lg:px-10 text-gray-500">
          Don't Have an Account?
          <span
            className="text-black cursor-pointer hover:underline"
            onClick={() => navigate("/signup")}
          >
            {" "}Sign Up
          </span>
        </p>

        <div className="px-6 lg:px-12 space-y-8">
          <h2 className="text-3xl lg:text-4xl text-center lg:text-left font-semibold">Sign In</h2>

          <form className="flex flex-col gap-6" onSubmit={(e) => e.preventDefault()}>
            {/* Email Field */}
            <div className="flex flex-col gap-y-2">
              <label className="text-gray-600">Email</label>
              <input
                name="email"
                type="email"
                className="p-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onChange={handleChange}
                placeholder=""
                disabled={otpSent}
              />
              <button
                type="button"
                className={`py-2 px-4 mt-2 text-white rounded-md text-sm w-32 ${otpSent
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-950 hover:bg-blue-900"
                  }`}
                onClick={handleSendOtp}
                disabled={sendingOtp || otpSent}
              >
                {sendingOtp ? "Sending..." : otpSent ? "OTP Sent" : "Send OTP"}
              </button>
            </div>

            {/* OTP Field */}
            {otpSent && (
              <div className="flex flex-col gap-y-2 relative">
                <label className="text-gray-600">OTP</label>
                <input
                  name="otp"
                  type="text"
                  className="p-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-32"
                  onChange={handleChange}
                  placeholder="Enter 4-digit OTP"
                />
                <button
                  type="button"
                  className={`absolute right-2 top-11 px-4 py-1 text-white text-sm rounded-full transition ${verifyingOtp || otpVerified
                      ? "bg-gray-400"
                      : "bg-green-600 hover:bg-green-700"
                    }`}
                  onClick={handleVerifyOtp}
                  disabled={verifyingOtp || otpVerified}
                >
                  {verifyingOtp
                    ? "Verifying..."
                    : otpVerified
                      ? "Verified"
                      : "Verify"}
                </button>
              </div>
            )}
            {/* Sign In Button */}
            {otpSent && (
              <button
                type="submit"
                className={`py-3 px-12 sm:px-16 rounded-md text-white self-start text-md ${otpVerified
                    ? ""
                    : "bg-blue-950 hover:bg-blue-900"
                  }`}
                onClick={otpVerified ? handleSignIn : handleVerifyOtp}
              >
                {otpVerified ? "" : "Sign In"}
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignIn;