import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  ShieldCheck,
  Gauge,
  BarChart3,
  Users,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import logo from './../src/assets/login.jpg'
import LoginForm from "./LoginForm";
import LoginWithOtp from "./LoginWithOtp";
import LoginKyzen from "./LoginKyzen";

const LoginWrapper = () => {
  const [loginWithOtp, setLoginWithOtp] = useState(false);
  const [loginSystem, setLoginSystem] = useState(null); // null, 'HRMS', or 'Kyzen'
  const [isExpanded, setIsExpanded] = useState(false);

  // Animation variants
  const formVariants = {
    initial: (direction) => ({
      opacity: 0,
      x: direction === 'left' ? -50 : 50,
      scale: 0.95,
    }),
    animate: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: "easeInOut",
      },
    },
    exit: (direction) => ({
      opacity: 0,
      x: direction === 'left' ? 50 : -50,
      scale: 0.95,
      transition: {
        duration: 0.3,
        ease: "easeInOut",
      },
    }),
  };

  // Animation for expandable section
  const expandVariants = {
    collapsed: {
      height: 0,
      opacity: 0,
      transition: {
        duration: 0.3,
        ease: "easeInOut"
      }
    },
    expanded: {
      height: "auto",
      opacity: 1,
      transition: {
        duration: 0.4,
        ease: "easeInOut"
      }
    }
  };

  // Determine animation direction
  const getDirection = () => {
    return loginWithOtp ? 'left' : 'right';
  };

  const handleSystemSelect = (system) => {
    if (loginSystem === system) {
      setIsExpanded(!isExpanded);
    } else {
      setLoginSystem(system);
      setIsExpanded(true);
      setLoginWithOtp(false); // Reset to password login by default
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7f6] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-[1300px] min-h-[600px] lg:h-[calc(100vh-64px)] max-h-[900px] overflow-hidden rounded-[28px] bg-white shadow-2xl flex">

        {/* ================= LEFT SECTION ================= */}
        <div className="hidden lg:flex lg:w-[50%] relative overflow-hidden bg-gradient-to-br from-[#062e4e] via-[#073a5f] to-[#05253b] text-white">

          {/* Decorative circles */}
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full border border-white/5" />
          <div className="absolute -top-20 -left-20 w-[400px] h-[400px] rounded-full border border-white/5" />

          <div className="absolute top-10 left-10 grid grid-cols-5 gap-3 opacity-20">
            {Array.from({ length: 25 }).map((_, i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 bg-white rounded-full"
              />
            ))}
          </div>

          {/* Bottom decoration */}
          <div className="absolute -bottom-40 -left-20 w-[650px] h-[300px] rounded-[50%] bg-[#062e4e]/40 blur-2xl" />
          <div className="relative z-10 w-full px-12 xl:px-16 py-10 flex flex-col">
            {/* Logo */}
            <div className="flex items-center gap-4">
              <div className="">
                <img src={logo} className="w-30 h-16 " alt="" />
              </div>
              <div className=" mt-2">
                <h2 className="text-2xl font-bold tracking-wide">
                  Gravity<span className="font-normal">Technologies</span>
                </h2>
                <p className="text-white/60 text-xs mt-0.5">
                  Smart Management Platform
                </p>
              </div>
            </div>

            {/* Welcome */}

            {/* Illustration */}
            <div className="flex-1 flex items-center justify-center min-h-[260px]">
              <div className="relative">
                {/* Glow */}
                <div className="absolute inset-0 bg-[#65d69c]/10 blur-3xl rounded-full" />
                {/* Laptop */}
                <div className="relative w-[340px] xl:w-[390px]">

                  <div className="h-[210px] xl:h-[235px] bg-[#10272f] border border-white/10 rounded-t-2xl p-3 shadow-2xl">
                    <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#17374d] to-[#091f2d] flex items-center justify-center">
                      <div className="text-center">
                        <div className="mx-auto w-24 h-24 rounded-2xl bg-[#6596d6]/10 flex items-center justify-center">
                          <img src={logo} alt="" className="w-full h-full" />
                        </div>
                        <p className="mt-3 text-white/70 text-sm">
                          Gravity Technologies
                        </p>
                      </div>

                    </div>
                  </div>

                  {/* Laptop Base */}
                  <div className="h-5 bg-[#192e3d] rounded-b-xl border-x border-b border-white/10" />

                  <div className="mx-auto w-[430px] max-w-full h-3 bg-[#101f2f] rounded-b-[50%]" />
                </div>

                {/* Plant */}
                <div className="absolute -left-16 bottom-0">
                  <div className="text-5xl">🌿</div>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-5">

              <Feature
                icon={<ShieldCheck size={22} />}
                title="Secure Access"
                description="Your data is protected"
              />

              <Feature
                icon={<Gauge size={22} />}
                title="Fast & Reliable"
                description="Quick access to your dashboard"
              />

              <Feature
                icon={<BarChart3 size={22} />}
                title="Smart Management"
                description="Manage everything in one place"
              />

            </div>

            {/* Footer */}
            <div className="mt-8 text-xs text-white/40">
              © 2026 Gravity web technologies pvt ltd. All rights reserved.
            </div>

          </div>
        </div>

        {/* ================= RIGHT SECTION ================= */}
        <div className="w-full lg:w-[50%] flex items-center justify-center bg-[#fafcfb] px-6 sm:px-10 lg:px-12 xl:px-20 py-10 scrollbar-hide overflow-y-auto">
          <div className="w-full max-w-[510px]">
            {/* Mobile Logo */}
            <div className="flex lg:hidden justify-start mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#087443] flex items-center justify-center">
                  <Flame size={27} className="text-white" />
                </div>
                <span className="text-2xl font-bold text-[#075c40]">
                  blueflame
                </span>
              </div>
            </div>

            {/* Start with us section */}
            <div className=" pt-6">
              <p className="text-xl font-medium text-[#07435c] mb-4 text-center">
                Start with us
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                {/* Logo */}
                <motion.div
                  className="flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <img
                    src={logo}
                    alt="Gravity Technologies"
                    className="w-24 h-12 object-contain opacity-60 cursor-not-allowed"
                  />
                </motion.div>

                {/* Divider */}
                <div className="hidden sm:block w-px h-8 bg-gray-200/50" />
                <div className="sm:hidden w-16 h-px bg-gray-200/50" />

                {/* HRMS Option */}
                <motion.div
                  className="flex items-center gap-2 cursor-pointer group relative"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSystemSelect('HRMS')}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${loginSystem === 'HRMS'
                      ? 'bg-[#2567a8] text-white'
                      : 'bg-[#2567a8]/10 text-[#2567a8] group-hover:bg-[#2567a8]/20'
                    }`}>
                    <Users size={16} />
                  </div>
                  <span className={`text-sm font-medium transition-colors duration-300 ${loginSystem === 'HRMS'
                      ? 'text-[#2567a8]'
                      : 'text-gray-700 group-hover:text-[#2567a8]'
                    }`}>
                    HRMS
                  </span>
                  {loginSystem === 'HRMS' && (
                    <motion.div
                      className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#2567a8]"
                      layoutId="underline"
                    />
                  )}
                </motion.div>

                {/* Divider */}
                <div className="hidden sm:block w-px h-8 bg-gray-200/50" />
                <div className="sm:hidden w-16 h-px bg-gray-200/50" />

                {/* Kyzen Option */}
                <motion.div
                  className="flex items-center gap-2 cursor-pointer group relative"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSystemSelect('Kyzen')}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${loginSystem === 'Kyzen'
                      ? 'bg-[#65d69c] text-white'
                      : 'bg-[#65d69c]/10 text-[#65d69c] group-hover:bg-[#65d69c]/20'
                    }`}>
                    <Gauge size={16} />
                  </div>
                  <span className={`text-sm font-medium transition-colors duration-300 ${loginSystem === 'Kyzen'
                      ? 'text-[#65d69c]'
                      : 'text-gray-700 group-hover:text-[#65d69c]'
                    }`}>
                    Kyzen
                  </span>
                  {loginSystem === 'Kyzen' && (
                    <motion.div
                      className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#65d69c]"
                      layoutId="underline"
                    />
                  )}
                </motion.div>
              </div>

            </div>

            {/* Expandable Login Section */}
            <AnimatePresence>
              {isExpanded && loginSystem && (
                <motion.div
                  variants={expandVariants}
                  initial="collapsed"
                  animate="expanded"
                  exit="collapsed"
                  className="overflow-hidden"
                >
                  <div className="mt-2">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1, duration: 0.3 }}
                    >
                      

                      {/* Login Method Toggle */}
                      {loginSystem === 'HRMS' && <div className="flex gap-6 justify-center mt-2 mb-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="loginMethod"
                            checked={!loginWithOtp}
                            onChange={() => setLoginWithOtp(false)}
                            className="w-4 h-4 accent-[#2567a8] cursor-pointer"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            Login with Password
                          </span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="loginMethod"
                            checked={loginWithOtp}
                            onChange={() => setLoginWithOtp(true)}
                            className="w-4 h-4 accent-[#2567a8] cursor-pointer"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            Login with OTP
                          </span>
                        </label>
                      </div>}

                      {/* Animated Form */}
                      <div className="relative overflow-hidden">
                        <AnimatePresence mode="wait" custom={getDirection()}>
                          <motion.div
                            key={loginWithOtp ? 'otp' : 'password'}
                            custom={getDirection()}
                            variants={formVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                          >
                            {loginSystem === 'HRMS' ? (
                              loginWithOtp ? <LoginWithOtp /> : <LoginForm />
                            ) : (
                              <LoginKyzen />
                            )}
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================= FEATURE ================= */

const Feature = ({ icon, title, description }) => {
  return (
    <div className="text-center">

      <div className="mx-auto w-12 h-12 rounded-full bg-[#65d69c]/10 text-[#8ee0b7] flex items-center justify-center">
        {icon}
      </div>

      <h3 className="mt-3 text-sm font-semibold">
        {title}
      </h3>

      <p className="mt-1 text-xs text-white/50">
        {description}
      </p>

    </div>
  );
};

export default LoginWrapper;