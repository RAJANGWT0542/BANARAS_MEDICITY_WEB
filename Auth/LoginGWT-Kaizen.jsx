import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import { InlineLoader } from '../src/components/GlobalLoader';
import { loginApi } from '../Api/kaizen';
import { toast } from 'react-toastify';
import { useKAuth } from '../hook/KAuthContext';
import { useNavigate } from 'react-router-dom';

function LoginGWTKaizen() {
  const navigate = useNavigate();
  const { login } = useKAuth();
  const [formData, setFormData] = useState({
    email: 'subham.sharma@gravitywebtechnologies.com',
    password: '123456',
    rememberMe: false      // Added rememberMe
  });

  const [errors, setErrors] = useState({
    email: '',              // Changed from username to email
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Animation variants for the form
  const formItemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.3,
        ease: "easeOut"
      }
    })
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      email: '',     // Changed from username to email
      password: ''
    };

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
      isValid = false;
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      try {
        const response = await loginApi(formData);
        console.log("login res:", response);
        if (response?.isSuccess) {
          const { token } = response;
          login(token);  
          toast.success("Login success");
          navigate('/kaizen/user-dashboard', { replace: true });
        } else {
          toast.error('Login failed');
        }
      } catch (error) {
        console.log("login error:", error.response);
        toast.error('Login failed');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="w-full max-w-md mx-auto space-y-5"
      initial="hidden"
      animate="visible"
    >
      {/* Email Field */}
      <motion.div
        className="space-y-1.5"
        custom={0}
        variants={formItemVariants}
      >
        <label className="block text-sm font-medium text-gray-700">
          Email <span className="text-red-500">*</span>
        </label>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail size={18} className="text-gray-400" />
          </div>

          <input
            type="text"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            className="inputBox w-full pl-12 pr-12"
          />

          {errors.email && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <AlertCircle size={18} className="text-red-500" />
            </div>
          )}
        </div>

        {errors.email && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-red-500 flex items-center gap-1.5"
          >
            <AlertCircle size={14} />
            {errors.email}
          </motion.p>
        )}
      </motion.div>

      {/* Password Field */}
      <motion.div
        className="space-y-1.5"
        custom={1}
        variants={formItemVariants}
      >
        <label className="block text-sm font-medium text-gray-700">
          Password <span className="text-red-500">*</span>
        </label>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock size={18} className="text-gray-400" />
          </div>

          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className="inputBox w-full pl-12 pr-12"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>

          {errors.password && (
            <div className="absolute inset-y-0 right-10 pr-3 flex items-center">
              <AlertCircle size={18} className="text-red-500" />
            </div>
          )}
        </div>

        {errors.password && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-red-500 flex items-center gap-1.5"
          >
            <AlertCircle size={14} />
            {errors.password}
          </motion.p>
        )}
      </motion.div>

      {/* Remember Me & Forgot Password */}
      <motion.div
        className="flex items-center justify-between"
        custom={2}
        variants={formItemVariants}
      >
        <label className="flex items-center gap-2 cursor-pointer group">
          <div className="relative">
            <input
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              className="sr-only"
            />
            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${formData.rememberMe
              ? 'bg-[#083365] border-[#083365]'
              : 'border-gray-300'
              }`}>
              {formData.rememberMe && <CheckCircle size={14} className="text-white" />}
            </div>
          </div>
          <span className="text-sm text-gray-600 group-hover:text-gray-800 transition-colors">
            Remember me
          </span>
        </label>

        <motion.a
          href="#"
          className="text-sm text-[#083365] hover:text-[#07435c] font-medium transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Forgot password?
        </motion.a>
      </motion.div>

      {/* Sign In Button */}
      <motion.div
        custom={3}
        variants={formItemVariants}
      >
        <motion.button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 px-4 submitButton text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {isLoading ? (
            <InlineLoader message="Signing in..." />
          ) : (
            'Sign In'
          )}
        </motion.button>
      </motion.div>

    </motion.form>
  );
}

export default LoginGWTKaizen;