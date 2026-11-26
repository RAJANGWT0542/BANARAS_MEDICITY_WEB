import { useEffect, useState } from 'react'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import CryptoJS from 'crypto-js';
import { useAuth } from '../hook/AuthContext.jsx';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const REMEMBERED_CREDENTIALS_KEY = 'hrms.rememberedCredentials';

// AES-256 Key (32 characters) & IV (16 characters) matching backend CryptoHelper
export const ENCRYPTION_SECRET_KEY =
  import.meta.env.VITE_ENCRYPTION_KEY || 'SudhaHospitalKotaHRMSSecretKey32';
export const ENCRYPTION_IV =
  import.meta.env.VITE_ENCRYPTION_IV || 'SudhaHRMSInitIV1';

/**
 * Encrypts a text string using AES-256-CBC with PKCS7 padding
 * @param {string} text - Plain text to encrypt
 * @returns {string} - Base64 AES ciphertext string
 */
export const encryptValue = (text) => {
  if (!text) return '';
  const key = CryptoJS.enc.Utf8.parse(ENCRYPTION_SECRET_KEY);
  const iv = CryptoJS.enc.Utf8.parse(ENCRYPTION_IV);
  const encrypted = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(String(text)), key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
};

/**
 * Decrypts an AES encrypted ciphertext string
 * @param {string} cipherText - Base64 ciphertext to decrypt
 * @returns {string} - Decrypted plain text
 */
export const decryptValue = (cipherText) => {
  if (!cipherText) return '';
  try {
    const key = CryptoJS.enc.Utf8.parse(ENCRYPTION_SECRET_KEY);
    const iv = CryptoJS.enc.Utf8.parse(ENCRYPTION_IV);
    const decrypted = CryptoJS.AES.decrypt(cipherText, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (err) {
    console.error('Decryption error:', err);
    return '';
  }
};

const getRememberedCredentials = () => {
  try {
    const savedCredentials = localStorage.getItem(REMEMBERED_CREDENTIALS_KEY);
    return savedCredentials ? JSON.parse(savedCredentials) : null;
  } catch {
    localStorage.removeItem(REMEMBERED_CREDENTIALS_KEY);
    return null;
  }
};

function LoginForm() {
  const [savedCredentials] = useState(getRememberedCredentials);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(savedCredentials));
  const [userName, setUserName] = useState(savedCredentials?.userName || '');
  const [password, setPassword] = useState(savedCredentials?.password || '');
  const { login, logout, isAdminUser } = useAuth();
  const [logoutUserId, setLogoutUserId] = useState(null);
  const [loading,setLoading] = useState(false)

  useEffect(() => {
    if (rememberMe) {
      localStorage.setItem(
        REMEMBERED_CREDENTIALS_KEY,
        JSON.stringify({ userName, password })
      );
    } else {
      localStorage.removeItem(REMEMBERED_CREDENTIALS_KEY);
    }
  }, [rememberMe, userName, password]);


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      // Encrypt username and password before sending over network
      const encryptedUserName = encryptValue(userName);
      const encryptedPassword = encryptValue(password);

      const payload = {
        userName: encryptedUserName,
        password: encryptedPassword,
        ipAddress: "string",
        deviceName: "string",
        deviceType: "string",
        browserName: "string",
        operatingSystem: "string"
      };

      const response = await login(payload);
      console.log("Login Response:", response);
      if (response?.status === 1 && !isAdminUser(response.data)) {
        toast.error("Only admin users can access this dashboard.");
      } else if (response?.status === 0) {
        toast.error(
          response?.message || "Login Failed"
        );
        setLogoutUserId(response?.data?.UserId);
      } else if (response?.status === 1) {
        toast.success(
          response?.message || "Login Successfully"
        );
        navigate('/new-admin-dashboard', { replace: true });
      }
      else {
        toast.error(
          response?.message || "Login Failed"
        );
      }
    } catch (error) {
      console.error("Login Error:", error);

      toast.error(
        error?.message || "Something went wrong!"
      );
    }
    finally{
      setLoading(false)
    }
  };


  const handleLogout = async () => {
    try {
      const response = await logout(logoutUserId);
      console.log("Logout Response:", response);
      if (response?.status === 1) {
        toast.success(response?.message || "Logout Successfully");
        setLogoutUserId(null)
      } else {
        toast.error(response?.message || "Logout Failed");
      }
    } catch (error) {
      console.error("Logout Error:", error);
      toast.error(
        error?.message || "Something went wrong!"
      );
    }
  }
  
  return (
    <div>
      {loading && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/20 backdrop-blur-sm"
          role="status"
          aria-live="polite"
          aria-label="Logging in"
        >
          <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 shadow-xl">
            <span className="h-6 w-6 animate-spin rounded-full border-4 border-[#063b67]/20 border-t-[#063b67]" />
            <span className="font-semibold text-slate-800">Logging in...</span>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-10 space-y-6"
      >
        {/* Email */}
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">
            Username
          </label>
          <div className="relative">
            <Mail
              size={21}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#164280]"
            />
            <input
              type="text"
              placeholder="Enter your username"
              className=" inputBox  w-full  pl-12 pr-12 "
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">
            Password
          </label>

          <div className="relative">

            <Lock
              size={21}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#164b80]"
            />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className=" inputBox  w-full  pl-12 pr-12 "
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(!showPassword)
              }
              className="
                      absolute
                      right-4
                      top-1/2
                      -translate-y-1/2
                      text-gray-400
                      hover:text-[#083774]
                      transition
                    "
            >
              {showPassword ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </button>

          </div>
        </div>

        {/* Remember / Forgot */}
        <div className="flex items-center justify-between">

          <label className="flex items-center gap-2 cursor-pointer">

            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) =>
                setRememberMe(e.target.checked)
              }
              className="
                      w-4
                      h-4
                      accent-[#083574]
                      cursor-pointer
                    "
            />

            <span className="text-sm text-gray-600">
              Remember me
            </span>

          </label>

          <button
            type="button"
            className="
                    text-sm
                    font-medium
                    text-[#084274]
                    hover:text-[#064e3b]
                  "
          >
            Forgot your password?
          </button>

        </div>

        {/* Login */}
        {logoutUserId ? (
          <button
            type="button"
            onClick={handleLogout}
            className="logoutButton group w-full flex flex-row justify-center gap-4 items-center px-5 py-3 rounded-xl"
          >
            <span>Force Logout</span>

            <ArrowRight
              size={20}
              className="group-hover:translate-x-1 transition-transform duration-300"
            />
          </button>
        ) : (
          <button
            type="submit"
            disabled={loading}
            className="submitButton group w-full flex flex-row justify-center gap-4 items-center px-5 py-3 rounded-xl"
          >
            <span>{loading ? "Logging In..." : "LOG IN"}</span>

            <ArrowRight
              size={20}
              className="group-hover:translate-x-1 transition-transform duration-300"
            />
          </button>
        )}
      </form>
    </div>
  )
}

export default LoginForm
