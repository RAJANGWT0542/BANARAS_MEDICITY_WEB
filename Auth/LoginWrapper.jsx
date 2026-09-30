import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Flame,
    ShieldCheck,
    Gauge,
    BarChart3,
    Users,
} from "lucide-react";
import logo from './../src/assets/RDLOGO.png'
import LoginForm from "./LoginForm";
import LoginWithOtp from "./LoginWithOtp";
import LoginGWTKaizen from './LoginGWT-Kaizen'
import { useAuth } from "../hook/AuthContext";

const LoginWrapper = () => {
    const [loginWithOtp, setLoginWithOtp] = useState(false);
    const [loginSystem, setLoginSystem] = useState('HRMS'); // null, 'HRMS', or 'GWT-Kaizen'
    const [isExpanded, setIsExpanded] = useState(true);
    const {hospitalName} = useAuth()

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
            setLoginSystem('HRMS');
            setIsExpanded(true);
            setLoginWithOtp(false); // Reset to password login by default
        }
    };

    return (
        <div className="min-h-screen bg-[#acd2e8] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <style>
                {`
                    @keyframes gradientFlow {
                        0% { background-position: 0% 50%; }
                        25% { background-position: 100% 0%; }
                        50% { background-position: 100% 100%; }
                        75% { background-position: 0% 100%; }
                        100% { background-position: 0% 50%; }
                    }
                    @keyframes floatOrb1 {
                        0%, 100% { transform: translate(0px, 0px) scale(1); }
                        25% { transform: translate(40px, -30px) scale(1.1); }
                        50% { transform: translate(-20px, 40px) scale(0.9); }
                        75% { transform: translate(30px, 20px) scale(1.05); }
                    }
                    @keyframes floatOrb2 {
                        0%, 100% { transform: translate(0px, 0px) scale(1); }
                        33% { transform: translate(-35px, -20px) scale(1.15); }
                        66% { transform: translate(25px, 35px) scale(0.85); }
                    }
                    @keyframes floatOrb3 {
                        0%, 100% { transform: translate(0px, 0px) scale(1) rotate(0deg); }
                        50% { transform: translate(20px, -25px) scale(1.2) rotate(180deg); }
                    }
                    @keyframes shimmer {
                        0% { transform: translateX(-100%) rotate(25deg); }
                        100% { transform: translateX(200%) rotate(25deg); }
                    }
                    .gemini-bg {
                        background: linear-gradient(135deg, #042E41, #053a4f, #042a3a, #063b4d, #042E41);
                        background-size: 400% 400%;
                        animation: gradientFlow 18s ease infinite;
                    }
                    .gemini-bg::after {
                        content: '';
                        position: absolute;
                        inset: 0;
                        background: radial-gradient(circle at 20% 80%, rgba(101, 214, 156, 0.08) 0%, transparent 60%),
                                    radial-gradient(circle at 80% 20%, rgba(58, 199, 139, 0.06) 0%, transparent 50%);
                        pointer-events: none;
                    }
                    .orb-1 {
                        animation: floatOrb1 12s ease-in-out infinite;
                    }
                    .orb-2 {
                        animation: floatOrb2 14s ease-in-out infinite;
                    }
                    .orb-3 {
                        animation: floatOrb3 10s ease-in-out infinite;
                    }
                    .shimmer-line {
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 60%;
                        height: 100%;
                        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.03), transparent);
                        transform: translateX(-100%) rotate(25deg);
                        animation: shimmer 8s ease-in-out infinite;
                        pointer-events: none;
                    }
                `}
            </style>
            <div className="w-full max-w-[1300px] min-h-[600px] lg:h-[calc(100vh-64px)] max-h-[900px] overflow-hidden rounded-[28px] bg-white shadow-2xl flex">

                {/* ================= LEFT SECTION ================= */}
                <div className="hidden lg:flex lg:w-[50%] relative overflow-hidden">

                    {/* Gemini-style animated background with #042E41 */}
                    <div className="absolute inset-0 gemini-bg" />
                    <div className="shimmer-line" />

                    {/* Floating orbs with adjusted colors to complement #042E41 */}
                    <div className="absolute top-[10%] left-[5%] w-[280px] h-[280px] rounded-full bg-[#65d69c]/15 blur-3xl orb-1" />
                    <div className="absolute bottom-[15%] right-[5%] w-[350px] h-[350px] rounded-full bg-[#3bc78b]/15 blur-3xl orb-2" />
                    <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-[#8ee0b7]/8 blur-3xl orb-3" />

                    {/* Decorative dots */}
                    <div className="absolute top-10 left-10 grid grid-cols-5 gap-3 opacity-20 z-10">
                        {Array.from({ length: 25 }).map((_, i) => (
                            <span
                                key={i}
                                className="w-1.5 h-1.5 bg-white rounded-full"
                            />
                        ))}
                    </div>

                    <div className="relative z-20 w-full px-12 xl:px-16 py-10 flex flex-col h-full">
                        {/* Logo */}
                        <div className="flex items-center gap-4">
                            <div className="">
                                <img src={logo} className="w-30 h-30" alt="" />
                            </div>
                            <div className="mt-2">
                                <h2 className="text-2xl font-bold tracking-wide text-white">
                                    {hospitalName}
                                </h2>
                                <p className="!text-white/60 text-xs mt-0.5">
                                    Smart Management Platform
                                </p>
                            </div>
                        </div>

                        {/* Animated Content Area - replaces laptop image */}
                        <div className="flex-1 flex items-center justify-center min-h-[260px] relative">
                            <div className="relative w-full max-w-[400px] mx-auto">
                                {/* Glow ring */}
                                <div className="absolute inset-0 bg-[#65d69c]/5 blur-2xl rounded-full scale-110" />

                                {/* Main content card */}
                                <div className="relative bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 shadow-2xl overflow-hidden">
                                    {/* Inner shimmer */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/5 pointer-events-none" />

                                    <div className="relative z-10 text-center">
                                        {/* Logo */}
                                        <motion.div
                                            className="mx-auto w-28 h-28 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-xl"
                                            whileHover={{ scale: 1.05 }}
                                            transition={{ type: "spring", stiffness: 400 }}
                                        >
                                            <img src={logo} alt="Gravity Technologies" className="w-20 h-20 object-contain" />
                                        </motion.div>

                                        <motion.h3
                                            className="mt-5 text-white font-semibold text-xl tracking-wide"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.3, duration: 0.5 }}
                                        >
                                            Welcome to {hospitalName}
                                        </motion.h3>

                                        <motion.p
                                            className="text-white/60 text-sm mt-1"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.4, duration: 0.5 }}
                                        >
                                            Select a system to get started
                                        </motion.p>

                                        {/* Animated status indicators */}
                                        <div className="flex items-center justify-center gap-3 mt-4">
                                            <span className="flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#65d69c] animate-pulse" />
                                                <span className="text-white/40 text-[10px]">Secure</span>
                                            </span>
                                            <span className="w-px h-3 bg-white/10" />
                                            <span className="flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#65d69c] animate-pulse delay-150" />
                                                <span className="text-white/40 text-[10px]">Fast</span>
                                            </span>
                                            <span className="w-px h-3 bg-white/10" />
                                            <span className="flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#65d69c] animate-pulse delay-300" />
                                                <span className="text-white/40 text-[10px]">Reliable</span>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Decorative floating elements */}
                                <motion.div
                                    className="absolute -top-3 -right-3 w-12 h-12 rounded-full bg-[#65d69c]/10 border border-white/5 backdrop-blur-sm flex items-center justify-center"
                                    animate={{ y: [0, -10, 0] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                >
                                    <span className="text-lg">✨</span>
                                </motion.div>
                                <motion.div
                                    className="absolute -bottom-3 -left-3 w-10 h-10 rounded-full bg-[#3bc78b]/10 border border-white/5 backdrop-blur-sm flex items-center justify-center"
                                    animate={{ y: [0, 10, 0] }}
                                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                >
                                    <span className="text-sm">🚀</span>
                                </motion.div>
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
                        <div className="mt-8 text-xs !text-white/50">
                            © 2026 {hospitalName}. All rights reserved.
                        </div>
                    </div>
                </div>

                {/* ================= RIGHT SECTION ================= */}
                <div className="w-full lg:w-[50%] flex items-center justify-center bg-[#fafcfb] px-6 sm:px-10 lg:px-12 xl:px-20 py-10 scrollbar-hide overflow-y-auto">
                    <div className="w-full max-w-[510px]">
                        {/* Mobile Logo */}
                        <div className="flex lg:hidden justify-start mb-8">
                            <div className="flex items-center gap-3">
                                <div className="w-20 h-20 rounded-full  flex items-center justify-center">
                                    <img src={logo} alt="" />
                                </div>
                                <span className="text-2xl font-bold mt-2 text-[#073e5c]">
                                    Gravity Web Technologies
                                </span>
                            </div>
                        </div>

                        {/* Start with us section */}
                        <div className="pt-6">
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

                                {/* GWT-Kaizen Option */}
                                {/* <motion.div
                                    className="flex items-center gap-2 cursor-pointer group relative"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleSystemSelect('GWT-Kaizen')}
                                 >
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${loginSystem === 'GWT-Kaizen'
                                            ? 'bg-[#65d69c] text-white'
                                            : 'bg-[#65d69c]/10 text-[#65d69c] group-hover:bg-[#65d69c]/20'
                                        }`}>
                                        <Gauge size={16} />
                                    </div>
                                    <span className={`text-sm font-medium transition-colors duration-300 ${loginSystem === 'GWT-Kaizen'
                                            ? 'text-[#65d69c]'
                                            : 'text-gray-700 group-hover:text-[#65d69c]'
                                        }`}>
                                        GWT-Kaizen
                                    </span>
                                    {loginSystem === 'GWT-Kaizen' && (
                                        <motion.div
                                            className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#65d69c]"
                                            layoutId="underline"
                                        />
                                    )}
                                </motion.div> */}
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
                                                            <LoginGWTKaizen />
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
            <h3 className="mt-3 text-sm font-semibold !text-white">
                {title}
            </h3>
            <p className="mt-1 text-xs !text-white/50">
                {description}
            </p>
        </div>
    );
};

export default LoginWrapper;