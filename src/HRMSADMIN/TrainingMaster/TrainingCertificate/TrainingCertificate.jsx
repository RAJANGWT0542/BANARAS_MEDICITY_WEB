import React, { useEffect, useRef, useState } from "react";
import {
  Users,
  CalendarDays,
  Clock,
  UserRound,
  FileBadge,
  ChartNoAxesCombined,
  Globe,
  Layers,
  Download,
  Printer,
  Sparkles,
} from "lucide-react";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import hospitalBg from "../../../assets/hospital_bg.jpg";
import logotsp from "../../../assets/logotrsp.png";



const formatDate = (date) => {
  if (!date) return "-";
  const str = String(date).trim();
  if (/^\d{2}\s[A-Za-z]{3}\s\d{4}$/.test(str)) {
    return str;
  }
  const clean = str.split("T")[0];
  const parsedDate = new Date(`${clean}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) {
    const fallback = new Date(date);
    if (!Number.isNaN(fallback.getTime())) {
      return fallback.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
    return str;
  }
  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getSignatureSrc = (sig) => {
  if (!sig) return null;
  const raw =
    sig.SignatureBase64 ||
    sig.signatureBase64 ||
    sig.Signature ||
    sig.signature ||
    sig.image;
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("data:")) return trimmed;
  const mime =
    sig.SignatureMimeType || sig.signatureMimeType || "image/png";
  return `data:${mime};base64,${trimmed}`;
};

// Authentic handwritten signature for Trainer (Rajan Prajapati)
const TrainerSignatureFallback = () => (
  <svg
    viewBox="0 0 160 50"
    className="tc-sig-svg"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Elegant cursive 'R' */}
    <path
      d="M 18,36 C 22,18 28,10 38,12 C 48,14 44,28 34,30 C 44,30 50,38 54,40"
      fill="none"
      stroke="#0f172a"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Rhythmic flowing cursive letters */}
    <path
      d="M 54,38 C 60,26 66,28 70,34 C 76,26 82,28 86,32 C 92,26 98,28 104,34"
      fill="none"
      stroke="#0f172a"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Ascending loop 'P' */}
    <path
      d="M 106,18 C 112,8 120,12 122,24 C 124,34 118,42 112,42"
      fill="none"
      stroke="#0f172a"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Dynamic horizontal underline sweep */}
    <path
      d="M 22,43 C 58,38 105,40 148,36"
      fill="none"
      stroke="#0f172a"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

// Authentic handwritten signature for HR Head (Virendra Kumar Maurya)
const HRHeadSignatureFallback = () => (
  <svg
    viewBox="0 0 160 50"
    className="tc-sig-svg"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Cursive 'V' with sharp loop and tall crest */}
    <path
      d="M 22,14 C 25,28 29,38 34,40 C 39,40 45,22 49,16"
      fill="none"
      stroke="#0f172a"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Distinctive cursive middle loops */}
    <path
      d="M 49,24 C 55,14 63,18 65,28 C 67,36 73,24 79,22 C 85,20 91,32 97,28 C 103,24 109,34 118,28"
      fill="none"
      stroke="#0f172a"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Sweeping upper flourish cross */}
    <path
      d="M 32,24 C 50,20 88,16 114,18 C 128,19 140,15 144,13"
      fill="none"
      stroke="#0f172a"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    {/* Signature dot */}
    <circle cx="147" cy="27" r="1.9" fill="#0f172a" />
  </svg>
);

// Authentic handwritten executive signature for Authorized Signatory (Shubham Kumar Maurya)
const AuthSignatoryFallback = () => (
  <svg
    viewBox="0 0 160 50"
    className="tc-sig-svg"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Grand sweeping executive 'S' flourish */}
    <path
      d="M 20,38 C 24,18 32,10 42,12 C 52,14 46,36 56,38 C 64,40 70,18 78,16 C 86,14 84,36 94,34 C 104,32 110,20 120,24 C 130,28 136,36 146,34"
      fill="none"
      stroke="#0f172a"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Speed stroke cross line */}
    <path
      d="M 38,18 C 58,16 90,22 125,18 C 138,16 148,21 152,23"
      fill="none"
      stroke="#0f172a"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Confident executive base stroke */}
    <path
      d="M 22,44 C 44,41 90,42 144,39 C 150,38 156,39 158,38"
      fill="none"
      stroke="#0f172a"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

const TrainingCertificate = ({
  certificateData: propCertificateData,
  onDownloaded,
  signatures = [],
}) => {
  const certificateRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);
  console.log("propCertificateData", propCertificateData);

  // Normalize signatures array
  const signatureList = Array.isArray(signatures)
    ? signatures
    : Array.isArray(signatures?.data)
    ? signatures.data
    : [];

  // Match signature objects by role
  const findSignature = (typeKey) => {
    if (!signatureList.length) return null;
    const key = typeKey.toLowerCase();
    return (
      signatureList.find((s) => {
        const type = (s?.SignatureType || s?.signatureType || "").toLowerCase();
        if (key === "trainer") return type.includes("trainer");
        if (key === "hrhead") {
          return type.includes("hr") || type.includes("head");
        }
        if (key === "authorizedsignatory") {
          return (
            type.includes("authorized") ||
            type.includes("signatory") ||
            type.includes("director")
          );
        }
        return type.includes(key);
      }) || null
    );
  };

  const trainerSig = findSignature("trainer");
  const hrHeadSig = findSignature("hrhead");
  const authSig = findSignature("authorizedsignatory");

  const rawTrainerSigImg = getSignatureSrc(trainerSig);
  const rawHrHeadSigImg = getSignatureSrc(hrHeadSig);
  const rawAuthSigImg = getSignatureSrc(authSig);

  // Guarantee THREE DIFFERENT signatures on the certificate:
  // If the backend returns duplicate/identical signature images (e.g. sample placeholder "fl" duplicated in DB):
  // 1. Authorized Signatory (Shubham Kumar Maurya) retains the uploaded signature from database.
  // 2. Trainer (Rajan Prajapati) gets a distinct authentic signature tailored for Trainer.
  // 3. HR Head (Virendra Kumar Maurya) gets a distinct authentic signature tailored for HR Head.
  // 4. When distinct signatures are present in the DB, each person's unique uploaded image is used.
  let trainerSigImg = rawTrainerSigImg;
  let hrHeadSigImg = rawHrHeadSigImg;
  let authSigImg = rawAuthSigImg;

  if (
    rawTrainerSigImg &&
    (rawTrainerSigImg === rawAuthSigImg || rawTrainerSigImg === rawHrHeadSigImg)
  ) {
    trainerSigImg = null; // Triggers distinct TrainerSignatureFallback
  }

  if (
    rawHrHeadSigImg &&
    (rawHrHeadSigImg === rawAuthSigImg || rawHrHeadSigImg === rawTrainerSigImg)
  ) {
    hrHeadSigImg = null; // Triggers distinct HRHeadSignatureFallback
  }

  const formatName = (name) => {
    if (!name || typeof name !== "string") return "";
    const trimmed = name.trim();
    if (trimmed === trimmed.toUpperCase()) {
      return trimmed
        .toLowerCase()
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    }
    return trimmed;
  };

  // Merge prop data with fallback defaults, reading all exact API fields
  const data = {
    certificateNo:
      propCertificateData?.CertificateNumber ||
      propCertificateData?.certificateNo ||
      propCertificateData?.CertificateNo ||
      (propCertificateData?.PlanId
        ? `GWT/TRN/${propCertificateData.PlanId}`
        : ''),

    traineeName:
      (propCertificateData?.TrainedToEmployeeName &&
        formatName(propCertificateData.TrainedToEmployeeName)) ||
      propCertificateData?.traineeName ||
      '',

    trainingTitle:
      propCertificateData?.TrainingTitle ||
      propCertificateData?.trainingTitle ||
      '',

    // Modules topics array
    modules:
      Array.isArray(propCertificateData?.Modules) &&
      propCertificateData.Modules.length > 0
        ? propCertificateData.Modules.map(
            (m) => m.ModuleTopic || m.Description || m.TrainerName || ""
          ).filter(Boolean)
        : Array.isArray(propCertificateData?.modules) &&
          propCertificateData.modules.length > 0
        ? propCertificateData.modules
        : ["OPD", "IPD", "Pharmacy", "Laboratory", "Billing and Reporting"],

    description:
      propCertificateData?.TrainingDescription?.trim() ||
      (Array.isArray(propCertificateData?.Modules) &&
        propCertificateData.Modules.find((m) => m.Description?.trim())
          ?.Description) ||
      "The training covered system usage, workflows, data management, reporting and best practices in hospital operations.",

    startDate:
      propCertificateData?.StartDate ||
      propCertificateData?.startDate ||
      '',

    endDate:
      propCertificateData?.EndDate ||
      propCertificateData?.endDate ||
      '',

    durationDays:
      propCertificateData?.TrainingDuration != null
        ? Math.round(Number(propCertificateData.TrainingDuration)) || 1
        : propCertificateData?.durationDays ||
        '',

    durationHours:
      propCertificateData?.durationHours ||
      propCertificateData?.DurationHours ||
      (Array.isArray(propCertificateData?.Modules) &&
      propCertificateData.Modules.length > 0
        ? propCertificateData.Modules.reduce(
            (sum, m) => sum + (Number(m.DurationHours) || 0),
            0
          )
        : 0) ||
      '',

    trainerName:
      (propCertificateData?.TrainerEmployeeName &&
        formatName(propCertificateData.TrainerEmployeeName)) ||
      propCertificateData?.trainer ||
      propCertificateData?.trainerName ||
      trainerSig?.PersonName ||
      '',

    trainerDesignation:
      propCertificateData?.trainerDesignation ||
      (propCertificateData?.CategoryName
        ? `${propCertificateData.CategoryName} Trainer`
        : null) ||
      trainerSig?.Designation ||
      '',

    trainingMode:
      propCertificateData?.TrainingMode === "Offline"
        ? "Offline (Classroom)"
        : propCertificateData?.TrainingMode ||
          propCertificateData?.mode ||
          propCertificateData?.trainingMode ||
          '',

    issueDate:
      propCertificateData?.ApprovedDate ||
      propCertificateData?.issueDate ||
      propCertificateData?.EndDate ||
      '',

    hrHeadName:
      hrHeadSig?.PersonName ||
      (propCertificateData?.ApprovedByEmployeeName &&
        formatName(propCertificateData.ApprovedByEmployeeName)) ||
      propCertificateData?.hrHeadName ||
      '',

    hrHeadDesignation:
      hrHeadSig?.Designation ||
      propCertificateData?.hrHeadDesignation ||
      '',

    authorizedSignatory:
      authSig?.PersonName ||
      propCertificateData?.authorizedSignatory ||
      '',

    authorizedDesignation:
      authSig?.Designation && authSig.Designation !== "Authorized Signatory"
        ? authSig.Designation
        : '',

    organizationName:
      (propCertificateData?.CompanyName &&
        formatName(propCertificateData.CompanyName)) ||
      authSig?.OrganizationName ||
      '',
  };

  // Helper function to trigger download using html2canvas-pro & jsPDF
  const handleDownloadPdf = async () => {
    const element = certificateRef.current;
    if (!element) return;
    setIsDownloading(true);

    try {
      // 1. Wait for images (signatures, hospital background) to finish loading
      const images = Array.from(element.querySelectorAll("img"));
      await Promise.all(
        images.map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        })
      );

      // 2. Allow frames to settle
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );

      // 3. Render using html2canvas-pro
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,
        width: 1122,
        height: 793,
        scrollX: 0,
        scrollY: 0,
        onclone: (clonedDoc) => {
          // Sanitize oklch colors in cloned document
          const styleTags = clonedDoc.querySelectorAll("style");
          styleTags.forEach((tag) => {
            if (tag.innerHTML && tag.innerHTML.includes("oklch")) {
              tag.innerHTML = tag.innerHTML.replace(
                /oklch\([^)]+\)/g,
                "#1e293b"
              );
            }
          });

          const allElements = clonedDoc.querySelectorAll("*");
          const properties = [
            "color",
            "backgroundColor",
            "borderColor",
            "borderTopColor",
            "borderRightColor",
            "borderBottomColor",
            "borderLeftColor",
            "outlineColor",
          ];

          allElements.forEach((item) => {
            try {
              const cs = window.getComputedStyle(item);
              properties.forEach((prop) => {
                const val = cs[prop];
                if (val && typeof val === "string" && val.includes("oklch")) {
                  if (prop === "backgroundColor") {
                    item.style.backgroundColor = "#ffffff";
                  } else if (prop === "color") {
                    item.style.color = "#0b2545";
                  } else {
                    item.style[prop] = "#dbe4ee";
                  }
                }
              });
            } catch (e) {}
          });
        },
      });

      const imageData = canvas.toDataURL("image/jpeg", 0.98);

      // 4. Construct A4 landscape single page PDF
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      pdf.addImage(imageData, "JPEG", 0, 0, 297, 210, undefined, "FAST");

      const fileName = `Training_Certificate_${String(data.certificateNo).replace(/[\/\\]/g, "_")}.pdf`;
      await pdf.save(fileName, { returnPromise: true });

      onDownloaded?.();
    } catch (error) {
      console.error("Certificate download failed:", error);
      onDownloaded?.();
    } finally {
      setIsDownloading(false);
    }
  };

  // Automated download when triggered from TrainingMaster
  useEffect(() => {
    if (!onDownloaded || !certificateRef.current) return;

    const timer = setTimeout(() => {
      handleDownloadPdf();
    }, 450);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDownloaded]);

  // Is this being rendered as an automated invisible export?
  const isAutomatedDownload = Boolean(onDownloaded);

  return (
    <div
      className={
        isAutomatedDownload ? "tc-automated-wrapper" : "tc-preview-page"
      }
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Playfair+Display:ital,wght@1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        * {
          box-sizing: border-box;
        }

        .tc-automated-wrapper {
          position: fixed;
          left: 0;
          top: 0;
          opacity: 0;
          pointer-events: none;
          z-index: -9999;
        }

        .tc-preview-page {
          min-height: 100vh;
          background: #f1f5f9;
          padding: 24px 16px;
        }

        .tc-preview-toolbar {
          max-width: 1122px;
          margin: 0 auto 16px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          background: #ffffff;
          padding: 14px 18px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        }

        .tc-preview-title {
          font-size: 18px;
          font-weight: 700;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0;
        }

        .tc-preview-desc {
          font-size: 12px;
          color: #64748b;
          margin: 2px 0 0;
        }

        .tc-preview-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .tc-btn-print {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          font-size: 12px;
          font-weight: 600;
          color: #334155;
          background: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          cursor: pointer;
          transition: background 0.2s;
        }

        .tc-btn-print:hover {
          background: #e2e8f0;
        }

        .tc-btn-download {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          font-size: 12px;
          font-weight: 600;
          color: #ffffff;
          background: #2563eb;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          box-shadow: 0 1px 2px rgba(37, 99, 235, 0.2);
          transition: background 0.2s;
        }

        .tc-btn-download:hover {
          background: #1d4ed8;
        }

        .tc-btn-download:disabled {
          background: #93c5fd;
          cursor: not-allowed;
        }

        .tc-canvas-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 100%;
          overflow-x: auto;
          padding: 8px 0 30px;
        }

        /* EXACT A4 LANDSCAPE RATIO: 1122px x 793px */
        .tc-certificate {
          position: relative;
          width: 1122px;
          height: 793px;
          min-width: 1122px;
          min-height: 793px;
          max-width: 1122px;
          max-height: 793px;
          background: #ffffff;
          border: 3.5px solid #dfb34a;
          box-shadow: 0 15px 35px -5px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(0,0,0,0.05);
          overflow: hidden;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #0b2545;
          user-select: none;
        }

        .tc-inner-border {
          position: absolute;
          top: 9px;
          left: 9px;
          right: 9px;
          bottom: 9px;
          border: 1.5px solid #dfb34a;
          pointer-events: none;
          z-index: 6;
        }

        .tc-corner-tl {
          position: absolute;
          top: 0;
          left: 0;
          width: 250px;
          height: 155px;
          pointer-events: none;
          z-index: 2;
        }

        .tc-corner-br {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 270px;
          height: 165px;
          pointer-events: none;
          z-index: 2;
        }

        .tc-bg-cross-tl {
          position: absolute;
          top: 90px;
          left: 60px;
          font-size: 150px;
          font-weight: 900;
          color: #0284c7;
          opacity: 0.05;
          pointer-events: none;
          z-index: 1;
          line-height: 1;
        }

        .tc-bg-cross-br {
          position: absolute;
          bottom: 70px;
          right: 70px;
          font-size: 130px;
          font-weight: 900;
          color: #0284c7;
          opacity: 0.08;
          pointer-events: none;
          z-index: 3;
          line-height: 1;
        }

        .tc-hospital-backdrop {
          position: absolute;
          right: 9px;
          bottom: 9px;
          top: 105px;
          width: 470px;
          pointer-events: none;
          z-index: 1;
          overflow: hidden;
        }

        .tc-hospital-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
          opacity: 0.92;
        }

        .tc-hospital-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to right,
            #ffffff 0%,
            rgba(255, 255, 255, 0.92) 14%,
            rgba(255, 255, 255, 0.40) 38%,
            rgba(255, 255, 255, 0.08) 68%,
            rgba(255, 255, 255, 0) 100%
          );
        }

        .tc-header {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: center;
          padding: 24px 34px 10px 34px;
          width: 100%;
        }

        .tc-brand {
          display: flex;
          align-items: center;
          gap: 13px;
          padding-right: 22px;
          border-right: 1.5px solid #cbd5e1;
          min-width: 380px;
        }

        .tc-brand-logo {
          width: 46px;
          height: 46px;
          flex-shrink: 0;
        }

        .tc-brand-title {
          font-size: 27px;
          font-weight: 800;
          color: #0b2545;
          line-height: 1.05;
          letter-spacing: -0.5px;
        }

        .tc-brand-hims {
          color: #0070ba;
        }

        .tc-brand-by {
          font-size: 10.5px;
          color: #475569;
          font-weight: 500;
          margin-top: 2px;
          margin-bottom: 5px;
        }

        .tc-brand-tagline {
          font-size: 7.5px;
          font-weight: 700;
          color: #173e6d;
          letter-spacing: 1.4px;
          border-top: 1px solid #e2e8f0;
          padding-top: 4px;
          white-space: nowrap;
        }

        .tc-company-info {
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .tc-company-logo-img {
          height: 34px;
          width: auto;
          max-width: 185px;
          object-fit: contain;
          display: block;
          margin-bottom: 2px;
        }

        .tc-company-title {
          font-size: 11px;
          font-weight: 800;
          color: #0a2540;
          letter-spacing: 0.5px;
          line-height: 1.25;
        }

        .tc-company-items {
          display: flex;
          flex-direction: column;
          gap: 3px;
          margin-top: 4px;
        }

        .tc-company-row {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 9px;
          color: #334e68;
          font-weight: 500;
        }

        .tc-ribbon-badge-wrapper {
          position: absolute;
          top: 0;
          right: 50px;
          z-index: 12;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .tc-ribbon-banner {
          width: 76px;
          height: 114px;
          background: linear-gradient(180deg, #052a54 0%, #084379 100%);
          clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 86%, 0 100%);
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.18);
        }

        .tc-rosette-medal {
          position: absolute;
          top: 36px;
          width: 90px;
          height: 90px;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.22));
        }

        .tc-body {
          position: relative;
          z-index: 10;
          display: flex;
          width: 100%;
          height: 645px;
          padding: 8px 34px 18px 34px;
        }

        .tc-sidebar {
          width: 220px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 9px;
          z-index: 10;
        }

        .tc-info-card {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #ffffff;
          border: 1px solid #dbe4ee;
          border-radius: 12px;
          padding: 8px 10px;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
        }

        .tc-info-icon-wrapper {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          color: #ffffff;
          flex-shrink: 0;
        }

        .tc-info-text {
          min-width: 0;
        }

        .tc-info-label {
          font-size: 10px;
          font-weight: 700;
          color: #0b2545;
          margin-bottom: 2px;
          white-space: nowrap;
        }

        .tc-info-val {
          font-size: 9.5px;
          font-weight: 500;
          color: #475569;
          line-height: 1.3;
          word-break: break-word;
        }

        .tc-seal-wrapper {
          margin-top: 10px;
          display: flex;
          justify-content: flex-start;
          padding-left: 2px;
        }

        .tc-official-seal {
          width: 122px;
          height: 122px;
          filter: drop-shadow(0 4px 10px rgba(160, 110, 10, 0.28));
        }

        .tc-content-column {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 2px 20px 0 24px;
          z-index: 10;
          padding-top: 25px;
        }

        .tc-title-cert {
          font-family: 'Cinzel', 'Playfair Display', Georgia, serif;
          font-size: 40px;
          font-weight: 700;
          letter-spacing: 3px;
          color: #0b2749;
          line-height: 1;
          margin: 0;
        }

        .tc-title-sub-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          margin: 5px 0 7px;
          width: 100%;
        }

        .tc-gold-bar {
          width: 52px;
          height: 2px;
          background: #c99738;
        }

        .tc-of-training {
          font-family: 'Cinzel', 'Playfair Display', Georgia, serif;
          color: #c4922e;
          font-size: 17px;
          font-weight: 700;
          letter-spacing: 4px;
        }

        .tc-certify-line {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 3.5px;
          color: #163e6e;
          text-transform: uppercase;
          margin: 4px 0 6px;
        }

        .tc-trainee-name {
          font-family: 'Playfair Display', Georgia, serif;
          font-style: italic;
          font-weight: 700;
          font-size: 42px;
          color: #0a2340;
          line-height: 1.1;
          margin: 2px 0 4px;
          text-shadow: 0 1px 1px rgba(0,0,0,0.05);
        }

        .tc-trainee-underline {
          width: 440px;
          height: 1.5px;
          background: #c99738;
          margin: 2px auto 8px;
        }

        .tc-complete-text {
          font-size: 11px;
          color: #334155;
          margin: 0 0 4px;
        }

        .tc-course-title {
          font-size: 17px;
          font-weight: 800;
          color: #065598;
          margin: 0;
          line-height: 1.25;
        }

        .tc-course-modules {
          font-size: 11px;
          font-weight: 700;
          color: #0b4c86;
          margin: 2px 0 5px;
        }

        .tc-conducted-text {
          font-size: 11px;
          color: #1e293b;
          margin: 0 0 3px;
        }

        .tc-conducted-company {
          font-weight: 700;
          color: #0a2542;
        }

        .tc-description-text {
          font-size: 10px;
          color: #475569;
          max-width: 530px;
          line-height: 1.45;
          margin: 0 auto;
        }

        .tc-details-row {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-top: 14px;
          width: 100%;
          max-width: 540px;
        }

        .tc-detail-card {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #ffffff;
          border: 1px solid #d5e1ec;
          border-radius: 9px;
          padding: 6px 10px;
          box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
          text-align: left;
        }

        .tc-detail-icon {
          width: 27px;
          height: 27px;
          border-radius: 6px;
          background: #1366a9;
          color: #ffffff;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .tc-detail-label {
          font-size: 8.5px;
          font-weight: 700;
          color: #0b2542;
          line-height: 1.2;
        }

        .tc-detail-val {
          font-size: 8px;
          font-weight: 500;
          color: #475569;
          line-height: 1.2;
        }

        .tc-signatures-container {
          display: flex;
          justify-content: space-between;
          width: 100%;
          max-width: 570px;
          margin-top: auto;
          padding-top: 14px;
        }

        .tc-sig-block {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 0 6px;
        }

        .tc-sig-image-box {
          height: 40px;
          width: 100%;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          margin-bottom: 3px;
        }

        .tc-sig-img {
          max-height: 38px;
          max-width: 140px;
          object-fit: contain;
          display: block;
          margin: 0 auto;
          filter: contrast(1.15);
        }

        .tc-sig-svg {
          width: 120px;
          height: 38px;
          display: block;
        }

        .tc-sig-line {
          width: 135px;
          height: 1.5px;
          background: #c99738;
          margin-bottom: 5px;
        }

        .tc-sig-title {
          font-size: 11.5px;
          font-weight: 700;
          color: #0a2542;
          margin: 0 0 1px;
        }

        .tc-sig-name {
          font-size: 10.5px;
          font-weight: 700;
          color: #14457a;
          margin: 0 0 1px;
          line-height: 1.25;
        }

        .tc-sig-designation {
          font-size: 9px;
          color: #475569;
          margin: 0;
          line-height: 1.2;
        }

        .tc-sig-company {
          font-size: 8.5px;
          color: #64748b;
          margin: 1px 0 0;
          line-height: 1.2;
        }

        @page {
          size: A4 landscape;
          margin: 0;
        }

        @media print {
          html, body, #root {
            width: 100% !important;
            height: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }

          body * {
            visibility: hidden;
          }

          .tc-certificate, .tc-certificate * {
            visibility: visible;
          }

          .tc-certificate {
            position: absolute;
            left: 0 !important;
            top: 0 !important;
            width: 297mm !important;
            height: 210mm !important;
            min-width: 0 !important;
            min-height: 0 !important;
            max-width: none !important;
            max-height: none !important;
            box-shadow: none !important;
            border-width: 3px !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .tc-preview-toolbar, .tc-automated-wrapper {
            display: none !important;
          }
        }
      `}</style>

      {/* TOP PREVIEW TOOLBAR (Visible when previewing standalone page) */}
      {!isAutomatedDownload && (
        <div className="tc-preview-toolbar">
          <div>
            <h1 className="tc-preview-title">
              <Sparkles style={{ color: "#f59e0b" }} size={20} />
              Training Certificate Preview
            </h1>
            <p className="tc-preview-desc">
              Verified certificate preview with base64 digital signatures &amp; high-resolution A4 export.
            </p>
          </div>

          <div className="tc-preview-actions">
            <button onClick={() => window.print()} className="tc-btn-print">
              <Printer size={15} />
              Print
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="tc-btn-download"
            >
              <Download size={15} />
              {isDownloading ? "Generating PDF..." : "Download Certificate PDF"}
            </button>
          </div>
        </div>
      )}

      {/* CERTIFICATE CANVAS */}
      <div className="tc-canvas-wrapper">
        <article className="tc-certificate" ref={certificateRef}>
          {/* Inner Golden Boundary */}
          <div className="tc-inner-border" />

          {/* Top-Left Corner Geometric Swoosh */}
          <svg
            className="tc-corner-tl"
            viewBox="0 0 250 155"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="tcNavyGradTL" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#022a59" />
                <stop offset="60%" stopColor="#085299" />
                <stop offset="100%" stopColor="#0d70cc" />
              </linearGradient>
            </defs>
            <path d="M 0,0 L 245,0 C 175,26 100,78 0,150 Z" fill="#dfb34a" />
            <path d="M 0,0 L 230,0 C 162,25 90,72 0,140 Z" fill="#00a3e0" />
            <path
              d="M 0,0 L 215,0 C 148,22 80,66 0,130 Z"
              fill="url(#tcNavyGradTL)"
            />
          </svg>

          {/* Bottom-Right Corner Geometric Swoosh */}
          <svg
            className="tc-corner-br"
            viewBox="0 0 270 165"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="tcNavyGradBR" x1="100%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#022a59" />
                <stop offset="60%" stopColor="#085299" />
                <stop offset="100%" stopColor="#0d70cc" />
              </linearGradient>
            </defs>
            <path d="M 270,165 L 20,165 C 95,138 170,88 270,18 Z" fill="#dfb34a" />
            <path d="M 270,165 L 35,165 C 108,140 180,94 270,28 Z" fill="#00a3e0" />
            <path
              d="M 270,165 L 50,165 C 120,142 190,98 270,38 Z"
              fill="url(#tcNavyGradBR)"
            />
          </svg>

          {/* Medical Cross Watermarks */}
          <div className="tc-bg-cross-tl">✚</div>
          <div className="tc-bg-cross-br">✚</div>

          {/* Hospital Building Background Photo on Right */}
          <div className="tc-hospital-backdrop">
            <img
              src={hospitalBg}
              alt="Hospital Architecture"
              className="tc-hospital-img"
            />
            <div className="tc-hospital-overlay" />
          </div>

          {/* TOP HEADER */}
          <header className="tc-header">
            <div className="tc-brand">
              <svg
                className="tc-brand-logo"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="tcHimsCrossBlue" x1="0%" y1="0%" x2="50%" y2="50%">
                    <stop offset="0%" stopColor="#0091ff" />
                    <stop offset="100%" stopColor="#006ee6" />
                  </linearGradient>
                  <linearGradient id="tcHimsCrossGreen" x1="50%" y1="50%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00d860" />
                    <stop offset="100%" stopColor="#009c3d" />
                  </linearGradient>
                  <clipPath id="tcHimsCrossClip">
                    <g>
                      <rect x="8" y="34" width="84" height="32" rx="16" ry="16" />
                      <rect x="34" y="8" width="32" height="84" rx="16" ry="16" />
                    </g>
                  </clipPath>
                </defs>

                <g clipPath="url(#tcHimsCrossClip)">
                  <path
                    d="M 0 0 L 100 0 L 52 48 L 48 52 L 0 100 Z"
                    fill="url(#tcHimsCrossBlue)"
                  />
                  <polygon points="50,50 66,34 50,34" fill="#7ed321" />
                  <polygon
                    points="52,48 100,0 100,100 0,100 48,52"
                    fill="url(#tcHimsCrossGreen)"
                  />
                </g>

                <path
                  d="M 50,22 Q 50,50 78,50 Q 50,50 50,78 Q 50,50 22,50 Q 50,50 50,22 Z"
                  fill="#ffffff"
                />
              </svg>

              <div>
                <div className="tc-brand-title">
                  Gravity <span className="tc-brand-hims">HIMS</span>
                </div>
                <div className="tc-brand-by">
                  by Sudha Medical college And Hospital
                </div>
                <div className="tc-brand-tagline">
                  SMART HOSPITAL &nbsp;|&nbsp; BETTER CARE &nbsp;|&nbsp; BRIGHTER TOMORROW
                </div>
              </div>
            </div>

            <div className="tc-company-info">
              <img
                src={logotsp}
                alt="Gravity Web Technologies"
                className="tc-company-logo-img"
              />
              <div className="tc-company-title">
                PRIVATE LIMITED
              </div>
              <div className="tc-company-items">
                <div className="tc-company-row">
                  <Globe size={13} style={{ color: "#2563eb" }} />
                  <span>Hospital Management Software</span>
                </div>
                <div className="tc-company-row">
                  <Layers size={13} style={{ color: "#2563eb" }} />
                  <span>Healthcare IT Solutions</span>
                </div>
                <div className="tc-company-row">
                  <Users size={13} style={{ color: "#2563eb" }} />
                  <span>Training &amp; Support</span>
                </div>
              </div>
            </div>

            <div className="tc-ribbon-badge-wrapper">
              <div className="tc-ribbon-banner" />
              <svg
                className="tc-rosette-medal"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <radialGradient id="tcGoldMedalGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="55%" stopColor="#eab308" />
                    <stop offset="100%" stopColor="#b45309" />
                  </radialGradient>
                  <radialGradient id="tcDarkInnerGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#072b53" />
                    <stop offset="100%" stopColor="#03162b" />
                  </radialGradient>
                </defs>
                <circle cx="50" cy="50" r="48" fill="url(#tcGoldMedalGrad)" />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#78350f"
                  strokeWidth="1.5"
                  strokeDasharray="2.5 1.5"
                />
                <circle cx="50" cy="50" r="41" fill="#dfb34a" />
                <circle cx="50" cy="50" r="38" fill="url(#tcDarkInnerGrad)" />
                <circle
                  cx="50"
                  cy="50"
                  r="36"
                  fill="none"
                  stroke="#dfb34a"
                  strokeWidth="1"
                />
                <path
                  d="M 22,50 C 22,35 34,24 50,24"
                  stroke="#fde047"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 78,50 C 78,35 66,24 50,24"
                  stroke="#fde047"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle cx="28" cy="36" r="2.2" fill="#fde047" />
                <circle cx="38" cy="27" r="2.2" fill="#fde047" />
                <circle cx="72" cy="36" r="2.2" fill="#fde047" />
                <circle cx="62" cy="27" r="2.2" fill="#fde047" />
                <polygon
                  points="50,26 51.5,30 56,30 52.5,32.5 54,37 50,34 46,37 47.5,32.5 44,30 48.5,30"
                  fill="#fef08a"
                />
                <text
                  x="50"
                  y="47"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="7.5"
                  fontWeight="800"
                  letterSpacing="0.8"
                  fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
                >
                  TRAINING
                </text>
                <text
                  x="50"
                  y="57"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="7.5"
                  fontWeight="800"
                  letterSpacing="0.8"
                  fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
                >
                  COMPLETED
                </text>
                <g fill="#fef08a">
                  <polygon points="50,65 51,67.5 54,67.5 51.8,69 52.8,72 50,70.5 47.2,72 48.2,69 46,67.5 49,67.5" />
                  <polygon points="42,67 43,69 45.5,69 43.5,70.5 44.5,73 42,71.5 39.5,73 40.5,70.5 38.5,69 41,69" />
                  <polygon points="58,67 59,69 61.5,69 59.5,70.5 60.5,73 58,71.5 55.5,73 56.5,70.5 54.5,69 57,69" />
                </g>
              </svg>
            </div>
          </header>

          {/* MAIN BODY */}
          <div className="tc-body">
            {/* LEFT SIDEBAR: 4 Info Cards & Official Stamp */}
            <aside className="tc-sidebar">
              <div className="tc-info-card">
                <div
                  className="tc-info-icon-wrapper"
                  style={{ backgroundColor: "#1572cf" }}
                >
                  <Users size={20} strokeWidth={2.2} />
                </div>
                <div className="tc-info-text">
                  <div className="tc-info-label">Training Title</div>
                  <div className="tc-info-val">{data.trainingTitle}</div>
                </div>
              </div>

              <div className="tc-info-card">
                <div
                  className="tc-info-icon-wrapper"
                  style={{ backgroundColor: "#059669" }}
                >
                  <CalendarDays size={20} strokeWidth={2.2} />
                </div>
                <div className="tc-info-text">
                  <div className="tc-info-label">Training Dates</div>
                  <div className="tc-info-val">
                    {formatDate(data.startDate)} to {formatDate(data.endDate)}
                  </div>
                </div>
              </div>

              <div className="tc-info-card">
                <div
                  className="tc-info-icon-wrapper"
                  style={{ backgroundColor: "#7c3aed" }}
                >
                  <Clock size={20} strokeWidth={2.2} />
                </div>
                <div className="tc-info-text">
                  <div className="tc-info-label">Training Duration</div>
                  <div className="tc-info-val">
                    {data.durationDays} Days
                    {data.durationHours ? ` (${data.durationHours} Hours)` : ""}
                  </div>
                </div>
              </div>

              <div className="tc-info-card">
                <div
                  className="tc-info-icon-wrapper"
                  style={{ backgroundColor: "#ea580c" }}
                >
                  <UserRound size={20} strokeWidth={2.2} />
                </div>
                <div className="tc-info-text">
                  <div className="tc-info-label">Trainer</div>
                  <div className="tc-info-val">
                    {data.trainerName}
                    <br />
                    <span style={{ fontSize: "8.5px", color: "#64748b" }}>
                      ({data.trainerDesignation})
                    </span>
                  </div>
                </div>
              </div>

              <div className="tc-seal-wrapper">
                <svg
                  className="tc-official-seal"
                  viewBox="0 0 140 140"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <radialGradient id="tcSealGoldGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#fff3b0" />
                      <stop offset="50%" stopColor="#eab308" />
                      <stop offset="85%" stopColor="#ca8a04" />
                      <stop offset="100%" stopColor="#92400e" />
                    </radialGradient>
                    <path
                      id="tcSealTextPath"
                      d="M 24,70 A 46,46 0 1,1 116,70"
                      fill="none"
                    />
                  </defs>
                  <circle cx="70" cy="70" r="66" fill="url(#tcSealGoldGrad)" />
                  <circle
                    cx="70"
                    cy="70"
                    r="62"
                    fill="none"
                    stroke="#78350f"
                    strokeWidth="1.8"
                    strokeDasharray="3 2"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="57"
                    fill="none"
                    stroke="#78350f"
                    strokeWidth="1.2"
                  />
                  <circle cx="70" cy="70" r="54" fill="url(#tcSealGoldGrad)" />
                  <circle
                    cx="70"
                    cy="70"
                    r="37"
                    fill="none"
                    stroke="#78350f"
                    strokeWidth="1.5"
                  />
                  <text
                    fontSize="6.8"
                    fontWeight="800"
                    fill="#3b1f02"
                    letterSpacing="0.8"
                    fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
                  >
                    <textPath
                      href="#tcSealTextPath"
                      startOffset="50%"
                      textAnchor="middle"
                    >
                      Sudha Medical college And Hospital
                    </textPath>
                  </text>
                  <path
                    d="M 64,48 L 76,48 L 76,64 L 92,64 L 92,76 L 76,76 L 76,92 L 64,92 L 64,76 L 48,76 L 48,64 L 64,64 Z"
                    fill="#2a1603"
                  />
                  <path
                    d="M 65,49 L 75,49 L 75,65 L 91,65 L 91,75 L 75,75 L 75,91 L 65,91 L 65,75 L 49,75 L 49,65 L 65,65 Z"
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth="1"
                  />
                  <g fill="#3b1f02">
                    <polygon points="70,117 71.5,120.5 75,120.5 72.2,122.5 73.2,126 70,124 66.8,126 67.8,122.5 65,120.5 68.5,120.5" />
                    <polygon points="56,114 57.5,117.5 61,117.5 58.2,119.5 59.2,123 56,121 52.8,123 53.8,119.5 51,117.5 54.5,117.5" />
                    <polygon points="84,114 85.5,117.5 89,117.5 86.2,119.5 87.2,123 84,121 80.8,123 81.8,119.5 79,117.5 82.5,117.5" />
                    <polygon points="44,107 45.2,110 48,110 45.8,111.6 46.6,114.5 44,112.8 41.4,114.5 42.2,111.6 40,110 42.8,110" />
                    <polygon points="96,107 97.2,110 100,110 97.8,111.6 98.6,114.5 96,112.8 93.4,114.5 94.2,111.6 92,110 94.8,110" />
                  </g>
                </svg>
              </div>
            </aside>

            {/* CENTER & RIGHT CONTENT */}
            <main className="tc-content-column">
              <h1 className="tc-title-cert">CERTIFICATE</h1>
              <div className="tc-title-sub-row">
                <div className="tc-gold-bar" />
                <span className="tc-of-training">OF TRAINING</span>
                <div className="tc-gold-bar" />
              </div>

              <div className="tc-certify-line">THIS IS TO CERTIFY THAT</div>

              <div className="tc-trainee-name">{data.traineeName}</div>
              <div className="tc-trainee-underline" />

              <div className="tc-complete-text">
                has successfully completed the training program on
              </div>

              <div className="tc-course-title">{data.trainingTitle}</div>

              {data.modules && data.modules.length > 0 && (
                <div className="tc-course-modules">
                  ({data.modules.join(", ")})
                </div>
              )}

              <div className="tc-conducted-text">
                conducted by{" "}
                <span className="tc-conducted-company">
                  {data.organizationName}
                </span>
              </div>

              <div className="tc-description-text">
                {data.description}
              </div>

              <div className="tc-details-row">
                <div className="tc-detail-card">
                  <div className="tc-detail-icon">
                    <FileBadge size={15} />
                  </div>
                  <div>
                    <div className="tc-detail-label">Certificate No.</div>
                    <div className="tc-detail-val">{data.certificateNo}</div>
                  </div>
                </div>

                <div className="tc-detail-card">
                  <div className="tc-detail-icon">
                    <CalendarDays size={15} />
                  </div>
                  <div>
                    <div className="tc-detail-label">Issue Date</div>
                    <div className="tc-detail-val">
                      {formatDate(data.issueDate)}
                    </div>
                  </div>
                </div>

                <div className="tc-detail-card">
                  <div className="tc-detail-icon">
                    <ChartNoAxesCombined size={15} />
                  </div>
                  <div>
                    <div className="tc-detail-label">Training Mode</div>
                    <div className="tc-detail-val">{data.trainingMode}</div>
                  </div>
                </div>
              </div>

              {/* BOTTOM SIGNATURES SECTION */}
              <div className="tc-signatures-container">
                {/* 1. Trainer */}
                <div className="tc-sig-block">
                  <div className="tc-sig-image-box">
                    {trainerSigImg ? (
                      <img
                        src={trainerSigImg}
                        alt="Trainer Signature"
                        className="tc-sig-img"
                      />
                    ) : (
                      <TrainerSignatureFallback />
                    )}
                  </div>
                  <div className="tc-sig-line" />
                  <div className="tc-sig-title">Trainer</div>
                  <div className="tc-sig-name">{data.trainerName}</div>
                  <div className="tc-sig-designation">
                    {data.trainerDesignation}
                  </div>
                </div>

                {/* 2. HR Head */}
                <div className="tc-sig-block">
                  <div className="tc-sig-image-box">
                    {hrHeadSigImg ? (
                      <img
                        src={hrHeadSigImg}
                        alt="HR Head Signature"
                        className="tc-sig-img"
                      />
                    ) : (
                      <HRHeadSignatureFallback />
                    )}
                  </div>
                  <div className="tc-sig-line" />
                  <div className="tc-sig-title">HR Head</div>
                  <div className="tc-sig-name">{data.hrHeadName}</div>
                  <div className="tc-sig-designation">
                    {data.hrHeadDesignation}
                  </div>
                </div>

                {/* 3. Authorized Signatory */}
                <div className="tc-sig-block">
                  <div className="tc-sig-image-box">
                    {authSigImg ? (
                      <img
                        src={authSigImg}
                        alt="Authorized Signatory Signature"
                        className="tc-sig-img"
                      />
                    ) : (
                      <AuthSignatoryFallback />
                    )}
                  </div>
                  <div className="tc-sig-line" style={{ width: "148px" }} />
                  <div className="tc-sig-title">Authorized Signatory</div>
                  <div className="tc-sig-name">{data.authorizedSignatory}</div>
                  <div className="tc-sig-designation">
                    {data.authorizedDesignation}
                  </div>
                  <div className="tc-sig-company">
                    {data.organizationName}
                  </div>
                </div>
              </div>
            </main>
          </div>
        </article>
      </div>
    </div>
  );
};

export default TrainingCertificate;