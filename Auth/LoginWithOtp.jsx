import React, { useEffect, useRef, useState } from "react";
import { Phone } from "lucide-react";
import { InlineLoader } from "../src/components/GlobalLoader";
import { sendOtpAPI, verifyOtpApi } from "../Api/hrms";
import { toast } from "react-toastify";
import OtpInput from "react-otp-input";
import { useAuth } from "../hook/AuthContext";
import { useNavigate } from "react-router-dom";

const LoginWithOtp = () => {
  const navigate = useNavigate();

  // =====================================================
  // AUTH CONTEXT
  // =====================================================

  // Only get deviceInfo.
  // Do NOT get setToken / setUser because AuthContext
  // is not being modified.
  const { deviceInfo } = useAuth();

  // =====================================================
  // STATE
  // =====================================================

  const [step, setStep] = useState("username");
  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpLength, setOtpLength] = useState(6);

  const [sendingOtp, setSendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const [error, setError] = useState("");

  // Prevent duplicate automatic OTP verification
  const verificationStarted = useRef(false);

  // =====================================================
  // SEND OTP
  // =====================================================

  const handleSendOtp = async () => {
    if (mobileNumber.length !== 10) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }

    if (sendingOtp) return;

    setSendingOtp(true);
    setError("");

    try {
      console.log("Sending OTP to:", mobileNumber);

      const response = await sendOtpAPI(mobileNumber);

      console.log("Send OTP response:", response);

      if (response?.status === 1) {
        toast.success(
          response?.message || "OTP sent successfully"
        );

        const length = Number(response?.otpLength) || 6;

        setOtpLength(length);
        setOtp("");

        verificationStarted.current = false;

        setStep("otp");
      } else {
        setError(
          response?.message || "Failed to send OTP"
        );
      }
    } catch (error) {
      console.error("Send OTP error:", error);

      console.log(
        "Send OTP status:",
        error?.response?.status
      );

      console.log(
        "Send OTP backend response:",
        error?.response?.data
      );

      const message =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.response?.data?.error ||
        "Network error. Please try again.";

      setError(message);
      toast.error(message);
    } finally {
      setSendingOtp(false);
    }
  };

  // =====================================================
  // VERIFY OTP
  // =====================================================

  const handleVerifyOtp = async () => {
    if (isVerifying) return;

    if (
      !mobileNumber ||
      !otp ||
      otp.length !== otpLength
    ) {
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      // =================================================
      // PAYLOAD
      // =================================================

      const payload = {
        contactNo: mobileNumber,
        otp: otp,

        ipAddress: deviceInfo?.ipAddress || "",
        deviceName: deviceInfo?.deviceName || "",
        deviceType: deviceInfo?.deviceType || "",
        browserName: deviceInfo?.browserName || "",
        operatingSystem: deviceInfo?.operatingSystem || "",
      };

      console.log(
        "VERIFY OTP PAYLOAD:",
        JSON.stringify(payload, null, 2)
      );
      const response = await verifyOtpApi(payload);
      console.log("VERIFY OTP RESPONSE:", response);
      if (response?.status === 1) {
        toast.success(
          response?.message || "Login successful!"
        );

        if (response?.token) {
          localStorage.setItem("token", response.token);
          console.log("Token saved successfully");
        }

        if (response?.data) {
          localStorage.setItem("user", JSON.stringify(response.data));
          console.log("User saved successfully");
        }
        navigate('/admin-dashboard', { replace: true });
      } else {
        const message = response?.message || "Invalid OTP. Please try again.";
        setError(message);
        toast.error(message);
        setOtp("");
        verificationStarted.current = false;
      }
    } catch (error) {
      console.error("Verify OTP error:", error);
      console.log("Verify OTP status:", error?.response?.status);
      console.log("VERIFY OTP BACKEND RESPONSE:", error?.response?.data);
      console.log("VERIFY OTP HEADERS:", error?.response?.headers);

      let message =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.response?.data?.error;

      // ASP.NET validation errors
      if (
        !message &&
        error?.response?.data?.errors
      ) {
        const errors =
          error.response.data.errors;

        message = Object.values(errors)
          .flat()
          .join(" ");
      }

      if (!message) {
        message =
          "Verification failed. Please try again.";
      }

      setError(message);

      toast.error(message);

      setOtp("");

      verificationStarted.current = false;
    } finally {
      setIsVerifying(false);
    }
  };

  // =====================================================
  // AUTO VERIFY OTP
  // =====================================================

  useEffect(() => {
    if (
      step === "otp" &&
      otpLength > 0 &&
      otp.length === otpLength &&
      !verificationStarted.current &&
      !isVerifying
    ) {
      console.log(
        "All OTP digits entered. Starting verification..."
      );

      verificationStarted.current = true;

      handleVerifyOtp();
    }
  }, [
    otp,
    otpLength,
    step,
    isVerifying,
  ]);

  // =====================================================
  // RESEND OTP
  // =====================================================

  const handleResendOtp = async () => {
    if (
      sendingOtp ||
      isVerifying
    ) {
      return;
    }

    setOtp("");
    setError("");

    verificationStarted.current = false;

    await handleSendOtp();
  };

  // =====================================================
  // BACK TO MOBILE
  // =====================================================

  const handleBackToMobile = () => {
    setStep("username");

    setOtp("");

    setError("");

    setOtpLength(6);

    verificationStarted.current = false;
  };

  // =====================================================
  // VERIFIED SCREEN
  // =====================================================

  if (step === "verified") {
    return (
      <div className="flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 text-center">

          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-10 h-10 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Login Successful!
          </h2>

          <p className="text-gray-500 mb-6">
            Welcome back!
          </p>

          <button
            onClick={handleBackToMobile}
            className="w-full py-3 px-4 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-all duration-300"
          >
            Logout
          </button>

        </div>
      </div>
    );
  }

  // =====================================================
  // MAIN UI
  // =====================================================

  return (
    <div className="flex items-center justify-center p-4">

      <div className="w-full max-w-md">

        {/* =================================================
            ERROR MESSAGE
        ================================================= */}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">

            <svg
              className="w-5 h-5 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>

            <span>
              {error}
            </span>

          </div>
        )}

        {/* =================================================
            MOBILE NUMBER
        ================================================= */}

        {step === "username" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendOtp();
            }}
            className="space-y-5"
          >

            <div className="relative">

              <Phone
                size={21}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#164280]"
              />

              <input
                value={mobileNumber}
                onChange={(e) => {
                  const value =
                    e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10);

                  setMobileNumber(value);

                  if (error) {
                    setError("");
                  }
                }}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="Enter your mobile number"
                className="inputBox w-full pl-12 pr-12"
              />

            </div>

            <button
              type="submit"
              disabled={
                sendingOtp ||
                mobileNumber.length !== 10
              }
              className="submitButton w-full py-3 px-4 text-white font-semibold rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >

              {sendingOtp ? (
                <InlineLoader
                  message="Sending OTP..."
                />
              ) : (
                "Send OTP"
              )}

            </button>

          </form>
        )}

        {/* =================================================
            OTP
        ================================================= */}

        {step === "otp" && (
          <div className="space-y-5">

            <div className="text-center mb-4">

              <p className="text-gray-600 text-sm">

                Enter the{" "}

                <span className="font-semibold">
                  {otpLength}
                </span>

                -digit OTP sent to{" "}

                <span className="font-semibold">
                  {mobileNumber}
                </span>

              </p>

            </div>

            {/* OTP INPUT */}

            <div className="w-full">

              <OtpInput
                value={otp}
                onChange={(value) => {
                  setOtp(value);

                  if (error) {
                    setError("");
                  }
                }}
                numInputs={otpLength}
                shouldAutoFocus
                inputType="tel"
                renderSeparator={
                  <span className="mx-1 text-gray-400">
                    -
                  </span>
                }
                containerStyle="w-full flex items-center"
                renderInput={(props) => (
                  <input
                    {...props}
                    disabled={isVerifying}
                    className="inputBox flex-1 min-w-0 w-full h-14 text-center text-xl font-semibold"
                  />
                )}
              />

            </div>

            {/* VERIFY LOADER */}

            {isVerifying && (
              <div className="text-center">

                <InlineLoader
                  message="Verifying OTP..."
                />

              </div>
            )}

            {/* BACK / RESEND */}

            <div className="flex gap-3 mt-4">

              <button
                type="button"
                onClick={handleBackToMobile}
                disabled={
                  isVerifying ||
                  sendingOtp
                }
                className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Back
              </button>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={
                  isVerifying ||
                  sendingOtp
                }
                className="flex-1 py-3 px-4 bg-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:bg-indigo-700 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              >

                {sendingOtp ? (
                  <InlineLoader
                    message="Resending..."
                  />
                ) : (
                  "Resend OTP"
                )}

              </button>

            </div>

          </div>
        )}

      </div>

    </div>
  );
};

export default LoginWithOtp;