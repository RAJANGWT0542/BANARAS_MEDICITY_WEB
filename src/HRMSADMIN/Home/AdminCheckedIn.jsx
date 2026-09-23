import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getAllEmployeeDetailsApi, adminCheckInApi, adminCheckOutApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";
import { FaCamera, FaCheckCircle, FaMapMarkerAlt, FaDesktop, FaNetworkWired, FaSync, FaSignOutAlt } from "react-icons/fa";

const getNowLocalDateTimeString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

function AdminCheckedIn({ isOpen, onClose, onSuccess, isCheckOut = false }) {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Geolocation & Device States
  const [locating, setLocating] = useState(false);

  // Camera States
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Form State matching requested payload
  const [form, setForm] = useState({
    employeeId: user?.EmployeeId || 0,
    checkInTime: getNowLocalDateTimeString(),
    checkOutTime: getNowLocalDateTimeString(),
    remarks: "",
    createdBy: user?.UserId || user?.EmployeeId || 0,
    modifiedBy: user?.UserId || user?.EmployeeId || 0,
    currentLatitude: 25.298803,
    currentLongitude: 82.958184,
    deviceName: "",
    deviceIP: "",
    address: "admin login address",
    selfieImage: "",
  });

  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (isOpen) {
      const now = getNowLocalDateTimeString();
      setForm((prev) => ({
        ...prev,
        checkInTime: now,
        checkOutTime: now,
        currentLatitude: 25.298803,
        currentLongitude: 82.958184,
        address: "admin login address",
      }));
      fetchEmployees();
      detectDeviceAndIP();
      getLocationAndAddress();
    } else {
      stopCamera();
    }
  }, [isOpen]);

  const fetchEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const res = await getAllEmployeeDetailsApi({ status: "AllEmployees" });
      if (res?.data && Array.isArray(res.data)) {
        setEmployees(res.data);
        if (!form.employeeId && res.data.length > 0) {
          setForm((prev) => ({ ...prev, employeeId: res.data[0].EmployeeId }));
        }
      }
    } catch (err) {
      console.error("Failed to fetch employees:", err);
    } finally {
      setLoadingEmployees(false);
    }
  };

  const detectDeviceAndIP = async () => {
    const platform = navigator.userAgentData?.platform || navigator.platform || "Web Device";
    let browser = "Browser";
    const ua = navigator.userAgent;
    if (ua.includes("Chrome")) browser = "Chrome";
    else if (ua.includes("Safari")) browser = "Safari";
    else if (ua.includes("Firefox")) browser = "Firefox";
    else if (ua.includes("Edg")) browser = "Edge";

    const devName = `${platform} - ${browser}`;
    setForm((prev) => ({ ...prev, deviceName: devName }));

    try {
      const res = await fetch("https://api.ipify.org?format=json");
      const data = await res.json();
      if (data?.ip) {
        setForm((prev) => ({ ...prev, deviceIP: data.ip }));
      }
    } catch (err) {
      console.log("Could not fetch IP:", err);
      setForm((prev) => ({ ...prev, deviceIP: "127.0.0.1" }));
    }
  };

  const getLocationAndAddress = () => {
    setLocating(true);

    if (!("geolocation" in navigator)) {
      setForm((prev) => ({
        ...prev,
        currentLatitude: 25.298803,
        currentLongitude: 82.958184,
        address: prev.address || "admin login address",
      }));
      setLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setForm((prev) => ({
          ...prev,
          currentLatitude: lat,
          currentLongitude: lng,
        }));

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          const data = await res.json();
          if (data?.display_name) {
            setForm((prev) => ({ ...prev, address: data.display_name }));
          } else {
            setForm((prev) => ({
              ...prev,
              address: prev.address || "admin login address",
            }));
          }
        } catch (err) {
          console.error("Geocoding error:", err);
          setForm((prev) => ({
            ...prev,
            address: prev.address || "admin login address",
          }));
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        console.warn("Location unavailable, defaulting to static coords & admin login address:", err);
        setForm((prev) => ({
          ...prev,
          currentLatitude: 25.298803,
          currentLongitude: 82.958184,
          address: prev.address || "admin login address",
        }));
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 4000, maximumAge: 60000 }
    );
  };

  // Camera Functions
  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setMessage({ type: "error", text: "Unable to access camera. Please check camera permissions." });
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const captureSelfie = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      setForm((prev) => ({ ...prev, selfieImage: dataUrl }));
      stopCamera();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm((prev) => ({ ...prev, selfieImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!form.employeeId) {
      setMessage({ type: "error", text: "Please select an employee." });
      return;
    }

    try {
      setSubmitting(true);

      if (isCheckOut) {
        const payload = {
          employeeId: Number(form.employeeId),
          checkOutTime: form.checkOutTime ? new Date(form.checkOutTime).toISOString() : new Date().toISOString(),
          remarks: form.remarks || "",
          modifiedBy: Number(user?.UserId || user?.EmployeeId || form.modifiedBy || 0),
          currentLatitude: 25.298803,
          currentLongitude: 82.958184,
          deviceName: form.deviceName || "",
          deviceIP: form.deviceIP || "",
          address: form.address || "admin login address",
          selfieImage: form.selfieImage || "",
        };

        console.log("Admin CheckOut Payload:", payload);
        const res = await adminCheckOutApi(payload);
        console.log("Admin CheckOut Response:", res);
        setMessage({ type: "success", text: "Employee check-out successful!" });
      } else {
        const payload = {
          employeeId: Number(form.employeeId),
          checkInTime: form.checkInTime ? new Date(form.checkInTime).toISOString() : new Date().toISOString(),
          remarks: form.remarks || "",
          createdBy: Number(user?.UserId || user?.EmployeeId || form.createdBy || 0),
          currentLatitude: 25.298803,
          currentLongitude: 82.958184,
          deviceName: form.deviceName || "",
          deviceIP: form.deviceIP || "",
          address: form.address || "admin login address",
          selfieImage: form.selfieImage || "",
        };

        console.log("Admin CheckIn Payload:", payload);
        const res = await adminCheckInApi(payload);
        console.log("Admin CheckIn Response:", res);
        setMessage({ type: "success", text: "Employee check-in successful!" });
      }

      setTimeout(() => {
        if (typeof onSuccess === "function") onSuccess();
        onClose();
      }, 1200);
    } catch (err) {
      console.error("CheckIn/Out error:", err);
      setMessage({
        type: "error",
        text: err?.response?.data?.message || err.message || `Failed to complete check-${isCheckOut ? "out" : "in"}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden my-6 border border-slate-100 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div
          className={`px-6 py-4 text-white flex items-center justify-between shrink-0 ${
            isCheckOut
              ? "bg-gradient-to-r from-rose-700 to-[#7f1d1d]"
              : "bg-gradient-to-r from-[#0A5878] to-[#063b67]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {isCheckOut ? (
              <FaSignOutAlt className="text-amber-300 text-lg" />
            ) : (
              <FaCheckCircle className="text-emerald-400 text-lg" />
            )}
            <div>
              <h3 className="text-base font-bold">
                {isCheckOut ? "Admin Employee Check-Out" : "Admin Employee Check-In"}
              </h3>
              <p className="text-[11px] text-sky-100">
                Capture location, selfie & details for check-{isCheckOut ? "out" : "in"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="text-white/80 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition text-sm"
          >
            ✕
          </button>
        </div>

        {/* Modal Content - Scrollable */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5 text-xs text-slate-700">
          {message.text && (
            <div
              className={`p-3 rounded-lg text-xs font-semibold ${
                message.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-rose-50 text-rose-700 border border-rose-200"
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Left Column: Details & Inputs */}
              <div className="space-y-4">
                {/* Employee Select */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Select Employee <span className="text-rose-500">*</span>
                  </label>
                  {loadingEmployees ? (
                    <div className="text-xs text-slate-400 py-1.5">Loading employees list…</div>
                  ) : (
                    <select
                      name="employeeId"
                      value={form.employeeId}
                      onChange={handleChange}
                      required
                      className="w-full inputBox px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-[#0A5878]"
                    >
                      <option value="">-- Select Employee --</option>
                      {employees.map((emp) => (
                        <option key={emp.EmployeeId} value={emp.EmployeeId}>
                          {emp.EmployeeName} ({emp.EmployeeCode}) - {emp.DepartmentName || "N/A"}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Check-In / Check-Out Time */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isCheckOut ? "Check-Out Date & Time" : "Check-In Date & Time"} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name={isCheckOut ? "checkOutTime" : "checkInTime"}
                    value={isCheckOut ? form.checkOutTime : form.checkInTime}
                    onChange={handleChange}
                    required
                    className="w-full inputBox px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-[#0A5878]"
                  />
                </div>

                {/* Device & IP Details */}
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div>
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 mb-0.5">
                      <FaDesktop className="text-[#0A5878]" /> Device Name
                    </span>
                    <span className="font-semibold text-slate-800 text-[11px] truncate block" title={form.deviceName}>
                      {form.deviceName || "Detecting…"}
                    </span>
                  </div>
                  <div>
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 mb-0.5">
                      <FaNetworkWired className="text-[#0A5878]" /> Device IP
                    </span>
                    <span className="font-semibold text-slate-800 text-[11px] truncate block" title={form.deviceIP}>
                      {form.deviceIP || "Fetching IP…"}
                    </span>
                  </div>
                </div>

                {/* Location & Address */}
                {/* <div className="bg-sky-50/50 p-3 rounded-xl border border-sky-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-sky-900">
                      <FaMapMarkerAlt className="text-rose-500" /> Current Location & Address
                    </span>
                    <button
                      type="button"
                      onClick={getLocationAndAddress}
                      disabled={locating}
                      className="flex items-center gap-1 text-[10px] font-semibold text-[#0A5878] hover:text-sky-900 hover:underline disabled:opacity-50"
                    >
                      <FaSync className={locating ? "animate-spin" : ""} /> Refresh
                    </button>
                  </div>

                  {locating ? (
                    <p className="text-[11px] text-sky-700 font-medium animate-pulse">
                      Detecting location & address…
                    </p>
                  ) : (
                    <div className="text-[11px] space-y-1">
                      <p className="text-slate-600">
                        <span className="font-bold text-slate-700">Coordinates:</span> Lat: {form.currentLatitude.toFixed(6)}, Lng: {form.currentLongitude.toFixed(6)}
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 mb-1">Formatted Address</label>
                    <textarea
                      name="address"
                      rows={2}
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Address…"
                      className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-white resize-none"
                    />
                  </div>
                </div> */}

                {/* Remarks */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isCheckOut ? "Check-Out Remarks" : "Check-In Remarks"}
                  </label>
                  <textarea
                    name="remarks"
                    rows={2}
                    value={form.remarks}
                    onChange={handleChange}
                    placeholder={`Enter optional check-${isCheckOut ? "out" : "in"} remarks…`}
                    className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-white resize-none"
                  />
                </div>
              </div>

              {/* Right Column: Selfie Image Capture */}
              <div className="space-y-4 flex flex-col">
                <label className="block text-[11px] font-bold text-slate-700">
                  Selfie Photo Capture
                </label>

                <div className="flex-1 min-h-[220px] bg-slate-900 rounded-xl border border-slate-200 overflow-hidden relative flex items-center justify-center">
                  {form.selfieImage ? (
                    <img src={form.selfieImage} alt="Captured Selfie" className="h-full w-full object-cover" />
                  ) : isCameraActive ? (
                    <video ref={videoRef} className="h-full w-full object-cover" autoPlay playsInline muted />
                  ) : (
                    <div className="text-center p-6 text-slate-400 space-y-2">
                      <FaCamera className="mx-auto text-3xl text-slate-500" />
                      <p className="text-xs font-medium text-slate-300">No Selfie Captured</p>
                      <p className="text-[10px] text-slate-500">Click below to open camera or upload a photo</p>
                    </div>
                  )}

                  <canvas ref={canvasRef} className="hidden" />
                </div>

                {/* Camera Buttons */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {!isCameraActive && !form.selfieImage && (
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-4 py-2 bg-[#0A5878] hover:bg-[#063b67] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
                    >
                      <FaCamera /> Open Camera
                    </button>
                  )}

                  {isCameraActive && (
                    <button
                      type="button"
                      onClick={captureSelfie}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
                    >
                      <FaCamera /> Capture Photo
                    </button>
                  )}

                  {form.selfieImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, selfieImage: "" }));
                        startCamera();
                      }}
                      className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
                    >
                      <FaCamera /> Retake Selfie
                    </button>
                  )}

                  <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium cursor-pointer transition">
                    Upload File
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            {/* Modal Footer / Submit Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  onClose();
                }}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`px-5 py-2 rounded-lg text-white text-xs font-bold transition shadow-md disabled:opacity-60 flex items-center gap-2 ${
                  isCheckOut
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {submitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>{isCheckOut ? "Submitting Check-Out…" : "Submitting Check-In…"}</span>
                  </>
                ) : (
                  <span>{isCheckOut ? "Confirm Check-Out" : "Confirm Check-In"}</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default AdminCheckedIn;  
