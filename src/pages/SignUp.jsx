import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRegisterMutation, useVerifyMutation } from '../Features/Posts/postApi';
import toast, { Toaster } from 'react-hot-toast';

const SignUp = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    Name: '',
    contactNo: '',
    email: '',
    address: '',
    otp: '',
  });

  const [showOtpField, setShowOtpField] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [userExists, setUserExists] = useState(false);

  const [register, { isLoading: loadingRegister }] = useRegisterMutation();
  const [verify, { isLoading: loadingVerify }] = useVerifyMutation();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Reset userExists state when email changes
    if (e.target.name === 'email') {
      setUserExists(false);
    }
  };

  const validateForm = () => {
    if (!formData.Name.trim()) {
      toast.error('Please enter your full name', {
        icon: '👤',
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      return false;
    }

   if (!formData.contactNo.trim()) {
  toast.error('Please enter your contact number', {
    icon: '📱',
    style: {
      borderRadius: '10px',
      background: '#fff',
      color: '#333',
    },
  });
  return false;
}

const contactNumber = formData.contactNo.trim();

// Check if it's all digits and exactly 10 digits
if (!/^\d{10}$/.test(contactNumber)) {
  toast.error('Contact number must be 10 digits', {
    icon: '❌',
    style: {
      borderRadius: '10px',
      background: '#fff',
      color: '#333',
    },
  });
  return false;
}

    if (!formData.email.trim()) {
      toast.error('Please enter your email address', {
        icon: '✉️',
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      toast.error('Please enter a valid email address', {
        icon: '❌',
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      return false;
    }

    if (!formData.address.trim()) {
      toast.error('Please enter your address', {
        icon: '🏠',
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      return false;
    }

    return true;
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    // Immediately show toast if we know user exists
    if (userExists) {
      showExistingUserToast();
      return;
    }

    const toastId = toast.loading('Checking email availability...', {
      style: {
        borderRadius: '10px',
        background: '#fff',
        color: '#333',
      },
    });

    try {
      await register({
        Name: formData.Name,
        contactNo: formData.contactNo,
        email: formData.email,
        address: formData.address,
      }).unwrap();
      
      toast.success('OTP sent successfully! Check your email', {
        id: toastId,
        icon: '✅',
        duration: 4000,
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      setShowOtpField(true);
    } catch (err) {
      console.error('Registration error:', err?.data || err);
      
      const errorMessage = err?.data?.message || 'Failed to send OTP. Please try again.';
      const isExistingUser = errorMessage.toLowerCase().includes('already exists') || 
                           errorMessage.toLowerCase().includes('already registered');

      if (isExistingUser) {
        setUserExists(true);
        showExistingUserToast(toastId);
      } else {
        toast.error(errorMessage, {
          id: toastId,
          icon: '❌',
          style: {
            borderRadius: '10px',
            background: '#fff',
            color: '#333',
          },
        });
      }
    }
  };

  const showExistingUserToast = (existingToastId = null) => {
    const toastOptions = {
      icon: '⚠️',
      duration: 5000,
      style: {
        borderRadius: '10px',
        background: '#fff',
        color: '#333',
      },
      action: (
        <button 
          className="px-3 py-1 bg-blue-100 text-blue-600 rounded-md hover:bg-blue-200 transition"
          onClick={() => navigate('/signin')}
        >
          Go to Sign In
        </button>
      )
    };

    if (existingToastId) {
      toast.error('This email is already registered. Please sign in instead.', {
        id: existingToastId,
        ...toastOptions
      });
    } else {
      toast.error('This email is already registered. Please sign in instead.', toastOptions);
    }
  };

  const handleVerifyOtp = async () => {
    if (!formData.otp.trim()) {
      toast.error('Please enter the OTP you received', {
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
      const payload = {
        email: formData.email,
        otp: formData.otp.trim(),
      };
      await verify(payload).unwrap();
      
      toast.success('Account created successfully! Redirecting to login...', {
        id: toastId,
        icon: '🎉',
        duration: 3000,
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      setOtpVerified(true);
      
      setTimeout(() => {
        navigate('/signin');
      }, 1000);
    } catch (err) {
      console.error('OTP verification failed:', err?.data || err);
      toast.error(
        err?.data?.message || 'user already exists.',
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

  const handleFinalSignUp = () => {
    if (!otpVerified) {
      toast.error('Please verify your OTP first', {
        icon: '⚠️',
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
      return;
    }
    navigate('/signin');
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

      {/* Left Side */}
      <div className="bg-green-300 w-full lg:w-2/4 h-64 lg:h-full">
        <img
          src="./137172-fcsygzyjaw-1582609369 (1).png"
          className="h-full w-full object-cover"
          alt="Sign In Visual"
        />
      </div>

      {/* Right Side */}
      <div className="w-full lg:w-1/2 flex flex-col">
        <p className="mb-4 text-lg lg:text-xl text-end py-4 lg:py-8 px-6 lg:px-10 text-gray-500">
          Already Have An Account?
          <span
            className="text-black cursor-pointer hover:underline"
            onClick={() => navigate('/signin')}
          >
            {' '}Sign In
          </span>
        </p>

        <div className="px-6 lg:px-12 space-y-4 pb-8">
          <h2 className="text-3xl lg:text-4xl font-semibold">Sign Up</h2>

          <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
            <div className="flex flex-col gap-y-2">
              <label className="text-gray-600">Name</label>
              <input
                name="Name"
                type="text"
                className="p-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onChange={handleChange}
                placeholder=""
              />
            </div>

            <div className="flex flex-col gap-y-2">
              <label className="text-gray-600">Contact No</label>
              <input
                name="contactNo"
                type="text"
                className="p-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onChange={handleChange}
                placeholder=""
              />
            </div>

            <div className="flex flex-col gap-y-2">
              <label className="text-gray-600">Email</label>
              <input
                name="email"
                type="email"
                className={`p-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  userExists ? 'border-red-300 bg-red-50' : ''
                }`}
                onChange={handleChange}
                placeholder=""
              />
              {userExists && (
                <p className="text-red-500 text-sm">
                  This email is already registered. Please sign in instead.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-y-2">
              <label className="text-gray-600">Address</label>
              <input
                name="address"
                type="text"
                className="p-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onChange={handleChange}
                placeholder=""
              />
              <button
                type="button"
                className={`py-3 px-12 lg:px-16 rounded-md text-white self-start text-md ${
                  showOtpField
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-950 hover:bg-blue-900'
                }`}
                onClick={handleSendOtp}
                disabled={loadingRegister || showOtpField}
              >
                {loadingRegister ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </div>

            {showOtpField && (
              <>
                <div className="flex flex-col gap-y-2 relative">
                  <label className="text-gray-600">OTP</label>
                  <input
                    name="otp"
                    type="text"
                    className="p-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-32"
                    onChange={handleChange}
                    placeholder="Enter 6-digit OTP"
                  />
                  <button
                    type="button"
                    className={`absolute right-2 top-11 px-4 py-1 text-white text-sm rounded-full transition ${
                      loadingVerify || otpVerified
                        ? 'bg-gray-400'
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                    onClick={handleVerifyOtp}
                    disabled={loadingVerify || otpVerified}
                  >
                    {loadingVerify
                      ? 'Verifying...'
                      : otpVerified
                      ? 'Verified'
                      : 'Verify'}
                  </button>
                </div>

                <button
                  type="button"
                  className={`py-3 px-10 lg:px-16 rounded-md text-white self-start text-md ${
                    otpVerified
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-blue-950 hover:bg-blue-900'
                  }`}
                  onClick={otpVerified ? handleFinalSignUp : handleVerifyOtp}
                >
                  {otpVerified ? 'Complete Sign Up' : ' Sign Up'}
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUp;