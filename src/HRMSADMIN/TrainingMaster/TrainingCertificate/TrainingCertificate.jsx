
import React from "react";
import {
  Users,
  CalendarDays,
  Clock,
  UserRound,
  FileBadge,
  ChartNoAxesCombined,
  Hospital,
  Stethoscope,
  Award,
} from "lucide-react";

import { useEffect, useRef } from "react";
import html2pdf from "html2pdf.js";

const certificateData = {
  certificateNo: "GWT/TRN/2026/001",
  traineeName: "Vishal Maurya",
  trainingTitle: "HIMS Software Training",
  modules: ["OPD", "IPD", "Pharmacy", "Laboratory", "Billing and Reporting"],
  startDate: "2026-10-01",
  endDate: "2026-10-05",
  durationDays: 5,
  durationHours: 30,
  trainerName: "Ramesh Kumar",
  trainerDesignation: "Senior Trainer",
  trainingMode: "Offline (Classroom)",
  issueDate: "2026-10-05",
  hrHeadName: "Priya Singh",
  authorizedSignatory: "Shubham Kumar Maurya",
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const TrainingCertificate = ({ certificateData, onDownloaded }) => {
   const certificateRef = useRef(null);


   if (!certificateData) {
    return (
      <div className="p-6 text-center text-gray-500">
        Please select an approved training from Training Master
        to generate a certificate.
      </div>
    );
  }

  const data = {
       certificateNo:
      certificateData.certificateNo ||
      `GWT/TRN/${certificateData.id || "001"}`,
    traineeName:
      certificateData.traineeName ||
      certificateData.employeeName ||
      "Training Participant",
    trainingTitle: certificateData.title || "Training",
    modules: certificateData.modules || [],
    startDate: certificateData.startDate,
    endDate: certificateData.endDate,
    durationDays: certificateData.durationDays || "-",
    durationHours: certificateData.durationHours || "-",
    trainerName: certificateData.trainer || "-",
    trainerDesignation: certificateData.trainerDesignation || "Trainer",
    trainingMode: certificateData.mode || "-",
    issueDate: new Date().toISOString().slice(0, 10),
    hrHeadName: certificateData.hrHeadName || "HR Head",
    authorizedSignatory:
      certificateData.authorizedSignatory || "Authorized Signatory",
  };

useEffect(() => {
  if (!certificateRef.current) return;

  const downloadCertificate = async () => {
    try {
      await html2pdf()
        .set({
          margin: 0,
          filename: `Training_Certificate_${data.certificateNo}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
          },
          jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "landscape",
          },
        })
        .from(certificateRef.current)
        .save();

      onDownloaded?.();
    } catch (error) {
      console.error("Certificate download failed:", error);
    }
  };

  downloadCertificate();
}, [certificateData, onDownloaded]);


  return (
    // <div className="tc-page min-h-screen bg-gray-100 p-6">
    <div
  style={{
    position: "fixed",
    left: "-10000px",
    top: 0,
    width: "1122px",
    background: "#ffffff",
  }}
>
      
<style>{`
  * {
    box-sizing: border-box;
  }

  .tc-page {
    color: #102b4e;
    font-family: Arial, Helvetica, sans-serif;
  }

  .tc-certificate {
    position: relative;
    isolation: isolate;
    width: 100%;
    max-width: 1500px;
    min-width: 1000px;
    aspect-ratio: 1.5 / 1;
    margin: 0 auto;
    padding: 12px;
    overflow: hidden;
    border: 5px solid #e7bd54;
    background: radial-gradient(
      ellipse at 60% 45%,
      #fff 0%,
      #f8fbff 65%,
      #eaf5fc 100%
    );
    box-shadow: 0 8px 30px rgb(15 23 42 / 12%);
  }

  .tc-certificate::before {

     content: none;

  }

  .tc-inner {
    position: relative;
    height: 100%;
    overflow: hidden;
    border: 2px solid #e5bd58;
    padding: 2.2%;
  }

  .tc-inner::before,
  .tc-inner::after {
    position: absolute;
    z-index: 0;
    width: 34%;
    height: 42%;
    content: "";
    pointer-events: none;
  }

  .tc-inner::before {
    top: 0;
    left: 0;
    width: 25%;
    height: 30%;
    background:
      linear-gradient(
        145deg,
        #087dc7 0%,
        #087dc7 28%,
        #07529a 29%,
        #063a78 38%,
        #e8bb4d 39%,
        #f8f1d9 43%,
        transparent 44%
      );
    clip-path: polygon(0 0, 100% 0, 0 100%);
  }

.tc-inner::after {
  right: 0;
  bottom: 0;
  width: 36%;
  height: 24%;
  background: linear-gradient(
    325deg,
    #00376f,
    #087bc3 37%,
    #06498b 47%,
    #e7b949 48%,
    #f8f0d8 54%,
    transparent 55%
  );
  clip-path: polygon(100% 0, 100% 100%, 0 100%);
}


  /* Keep decorative gradients behind certificate content */
  .tc-header,
  .tc-main {
    position: relative;
    z-index: 2;
  }

  .tc-brand,
  .tc-company {
    position: relative;
    z-index: 3;
  }

  .tc-sidebar {
    z-index: 3;
  }

  .tc-content {
    z-index: 3;
  }

  /* HEADER */

  .tc-header {
    position: relative;
    z-index: 3;
    display: grid;
    grid-template-columns:
      minmax(0, 1.5fr)
      minmax(0, 1fr)
      minmax(65px, 0.38fr);
    align-items: center;
    gap: 14px;
    min-height: 17%;
  }


.tc-brand {
  position: relative;
  z-index: 5;
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 0;
  border-right: 1px solid #183d6a;
  background: transparent;
}

.tc-logo {
  position: relative;
  z-index: 6;
  flex-shrink: 0;
  color: #0878dc;
  font-size: clamp(36px, 4vw, 62px);
  font-weight: 900;
  line-height: 1;
  text-shadow: 7px 7px #12b85d;
}


  .tc-brand-name {
    color: #09284d;
    font-size: clamp(22px, 2.7vw, 42px);
    font-weight: 800;
    letter-spacing: -1.5px;
    white-space: nowrap;
  }

  .tc-brand-name span {
    color: #1169b4;
  }

  .tc-brand-subtitle {
    margin: 3px 0 9px;
    font-size: clamp(9px, 1vw, 14px);
  }

  .tc-tagline {
    margin: 0;
    padding-top: 7px;
    border-top: 1px solid #d2dbe5;
    color: #173b67;
    font-size: clamp(7px, 0.7vw, 10px);
    letter-spacing: 1.2px;
    white-space: nowrap;
  }

  .tc-company h3 {
    margin: 0 0 3px;
    font-size: clamp(10px, 1.1vw, 16px);
    line-height: 1.2;
    font-weight: 800;
  }

  .tc-company p {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 6px 0 0;
    font-size: clamp(8px, 0.8vw, 12px);
  }

  .tc-award {
    display: flex;
    align-self: stretch;
    justify-content: center;
    padding: 8px 4px 20px;
    background: linear-gradient(
      90deg,
      #022c57,
      #064c83,
      #02284f
    );
    clip-path: polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%);
  }

  .tc-award-medal {
    display: flex;
    width: clamp(65px, 7vw, 96px);
    height: clamp(65px, 7vw, 96px);
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-top: 18px;
    border: 5px double #e9bd4d;
    border-radius: 50%;
    outline: 2px solid #b88527;
    background: radial-gradient(circle, #124879, #03274b);
    color: #ffdf83;
    text-align: center;
    font-size: clamp(7px, 0.7vw, 10px);
  }

  /* MAIN LAYOUT */

  .tc-main {
    position: relative;
    z-index: 2;
    display: block;
    width: 100%;
    height: 79%;
    margin-top: 1%;
  }

  /* LEFT INFORMATION CARDS */

  .tc-sidebar {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 4;
    display: flex;
    width: 25%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    flex-direction: column;
    gap: 9px;
    padding: 2% 10px 0 0;
  }

  .tc-info-card {
    display: flex;
    min-width: 0;
    min-height: 54px;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border: 1px solid #d6e1eb;
    border-radius: 13px;
    background: rgb(255 255 255 / 90%);
  }

  .tc-info-icon {
    display: grid;
    width: 43px;
    height: 43px;
    flex-shrink: 0;
    place-items: center;
    border-radius: 50%;
    color: #fff;
  }

  .tc-info-text {
    min-width: 0;
  }

  .tc-info-text h4 {
    margin: 0 0 5px;
    font-size: clamp(10px, 0.95vw, 14px);
    font-weight: 700;
  }

  .tc-info-text p {
    margin: 0;
    font-size: clamp(9px, 0.85vw, 12px);
    line-height: 1.4;
    overflow-wrap: anywhere;
  }

  /* CENTER ALL CERTIFICATE CONTENT */

  .tc-content {
    position: absolute;
    top: 0;
    left: 15%;
    z-index: 3;
    display: flex;
    width: 70%;
    height: 100%;
    min-width: 0;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    padding: 0 2%;
    text-align: center;
  }

  .tc-title {
    width: 100%;
    margin: 0;
    color: #0b294e;
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(36px, 4.5vw, 66px);
    font-weight: 700;
    letter-spacing: 2px;
    line-height: 1.05;
    text-align: center;
  }

  .tc-subtitle {
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin: 4px 0 12px;
  }

  .tc-subtitle span {
    width: 42px;
    height: 3px;
    flex-shrink: 0;
    background: #c79b37;
  }

  .tc-subtitle h2 {
    margin: 0;
    color: #c39128;
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(17px, 1.9vw, 28px);
    letter-spacing: 4px;
  }

  .tc-certify {
    width: 100%;
    margin: 0;
    font-size: clamp(9px, 0.95vw, 14px);
    letter-spacing: 4px;
    text-align: center;
  }

  .tc-trainee {
    width: 100%;
    margin: 10px 0 3px;
    color: #102b4e;
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(28px, 3.5vw, 50px);
    font-style: italic;
    font-weight: 500;
    line-height: 1.1;
    text-align: center;
    overflow-wrap: anywhere;
  }

  .tc-name-line {
    width: 90%;
    height: 2px;
    flex-shrink: 0;
    margin: 0 auto;
    background: #c99d3c;
  }

  .tc-completion {
    width: 100%;
    margin: 11px 0 5px;
    font-size: clamp(10px, 1.1vw, 16px);
    text-align: center;
  }

  .tc-training-title {
    width: 100%;
    margin: 0;
    color: #145ca5;
    font-size: clamp(17px, 1.9vw, 27px);
    font-weight: 800;
    text-align: center;
    overflow-wrap: anywhere;
  }

  .tc-modules {
    width: 100%;
    margin: 3px 0 7px;
    color: #124b8a;
    font-size: clamp(9px, 1vw, 14px);
    font-weight: 700;
    text-align: center;
  }

  .tc-conducted {
    width: 100%;
    margin: 0 0 5px;
    font-size: clamp(9px, 0.95vw, 13px);
    text-align: center;
  }

  .tc-description {
    width: 100%;
    max-width: 660px;
    margin: 0 auto;
    color: #334155;
    font-size: clamp(9px, 0.9vw, 13px);
    line-height: 1.4;
    text-align: center;
  }

  /* DETAILS */

  .tc-details {
    display: grid;
    width: 100%;
    grid-template-columns:
      minmax(0, 1.2fr)
      minmax(0, 0.9fr)
      minmax(0, 1.15fr);
    gap: 9px;
    margin-top: 15px;
  }

  .tc-detail-card {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 8px;
    padding: 8px;
    border: 1px solid #d6e0e9;
    border-radius: 11px;
    background: rgb(255 255 255 / 92%);
    text-align: left;
  }

  .tc-detail-icon {
    display: grid;
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    place-items: center;
    border-radius: 5px;
    background: #1264a8;
    color: #fff;
  }

  .tc-detail-card h4 {
    margin: 0 0 4px;
    font-size: clamp(9px, 0.85vw, 12px);
  }

  .tc-detail-card p {
    margin: 0;
    font-size: clamp(8px, 0.8vw, 11px);
    line-height: 1.3;
    overflow-wrap: anywhere;
  }

  /* SIGNATURES */
.tc-signatures {
  position: relative;
  z-index: 10;
  display: grid;
  width: 100%;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
  margin-top: auto;
  padding: 16px 10px 10px;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}


.tc-signature {
  position: relative;
  z-index: 11;
  min-width: 0;
  background: transparent;
  text-align: center;
}


.tc-signature-space {
  display: flex;
  height: 28px;
  align-items: center;
  justify-content: center;
}

.tc-signature-line {
  height: 2px;
  margin-bottom: 7px;
  background: #c99d3c;
}

.tc-signature h4 {
  margin: 0 0 3px;
  color: #102b4e;
 font-size: clamp(12px, 1.1vw, 16px);
  font-weight: 700;
}

.tc-signature-name {
  margin: 0;
  color: #174b86;
 font-size: clamp(11px, 1vw, 14px);
  font-weight: 700;
  overflow-wrap: anywhere;
}

.tc-signature-designation {
  margin: 3px 0 0;
  color: #334155;
   font-size: clamp(10px, 0.9vw, 12px);
}

  /* COMPANY SEAL */

/* COMPANY SEAL */

.tc-seal {
  display: grid;
  width: 145px;
  height: 145px;
  flex-shrink: 0;
  align-self: center;
  place-items: center;
  margin-top: auto;
  margin-bottom: 8px;
  margin-left: -70px;
  border: 6px double #d3a02f;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    #ffe9a2 0%,
    #e8bf50 68%,
    #c99525 100%
  );
  box-shadow: 0 0 0 4px #f7df91;
  color: #4a3308;
}

.tc-seal-inner {
  display: flex;
  width: 90%;
  height: 90%;
  flex-direction: column;
  align-items: center;
  justify-content: space-evenly;
  padding: 10px 5px;
  border: 3px solid #9a7019;
  border-radius: 50%;
  text-align: center;
}

.tc-seal-inner span {
  max-width: 110px;
  font-size: 9px;
  font-weight: 800;
  line-height: 1.35;
  letter-spacing: 0.3px;
}

.tc-seal-inner strong {
  font-size: 48px;
  line-height: 1;
}

.tc-seal-inner small {
  font-size: 15px;
  letter-spacing: 2px;
}


  /* HOSPITAL ILLUSTRATION */

  .tc-hospital-art {
    position: absolute;
    z-index: 1;
    top: 31%;
    right: 0;
    width: 25%;
    height: 42%;
    overflow: hidden;
    opacity: 0.12;
    pointer-events: none;
  }

  .tc-hospital-building {
    position: absolute;
    right: 5%;
    bottom: 12%;
    width: 62%;
    height: 73%;
    border: 3px solid #4b9acb;
    background: repeating-linear-gradient(
      90deg,
      #7ab7df 0 12%,
      #e7f6ff 12% 19%
    );
    transform: skewY(-4deg);
  }

  .tc-hospital-wing {
    position: absolute;
    right: 50%;
    bottom: 12%;
    width: 35%;
    height: 48%;
    border: 3px solid #4b9acb;
    background: repeating-linear-gradient(
      0deg,
      #b9e0f7 0 10%,
      #fff 10% 15%
    );
  }

  .tc-hospital-label {
    position: absolute;
    z-index: 2;
    top: 14%;
    right: 10%;
    color: #0878c6;
    font-size: clamp(9px, 1.1vw, 16px);
    font-weight: 800;
    transform: rotate(-5deg);
  }

  .tc-hospital-cross {
    position: absolute;
    top: 2%;
    right: 23%;
    color: #1685cf;
    font-size: 35px;
  }

  .tc-hospital-windows {
    position: absolute;
    z-index: 2;
    right: 13%;
    bottom: 15%;
    width: 48%;
    height: 48%;
    background: repeating-linear-gradient(
      0deg,
      transparent 0 15%,
      #1685cf 15% 17%,
      transparent 17% 20%
    );
  }

  .tc-hospital-ground {
    position: absolute;
    right: 0;
    bottom: 8%;
    width: 100%;
    height: 4px;
    background: #369a68;
  }

  .tc-watermark {
    position: absolute;
    z-index: 0;
    color: #9bd4f3;
    opacity: 0.15;
    pointer-events: none;
  }

  .tc-watermark-left {
    top: 20%;
    left: 3%;
    font-size: 100px;
  }

  .tc-watermark-right {
    right: 4%;
    bottom: 12%;
    font-size: 90px;
  }

  /* PRINT */

  @page {
    size: A4 landscape;
    margin: 0;
  }

  @media print {
    html,
    body,
    #root {
      width: 100%;
      min-height: 0;
      margin: 0 !important;
      padding: 0 !important;
      background: white !important;
    }

    body * {
      visibility: hidden;
    }

    .tc-certificate,
    .tc-certificate * {
      visibility: visible;
    }

    .tc-page {
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      background: white !important;
    }

    .tc-page-header {
      display: none !important;
    }

    .tc-preview-wrapper {
      overflow: visible !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    .tc-certificate {
      position: absolute;
      top: 0;
      left: 0;
      width: 297mm;
      height: 210mm;
      max-width: none;
      min-width: 0;
      aspect-ratio: auto;
      margin: 0;
      padding: 8px;
      border-width: 3px;
      box-shadow: none;
      print-color-adjust: exact;
      -webkit-print-color-adjust: exact;
    }

    .tc-inner {
      padding: 2.2%;
    }

    .tc-main {
      display: block;
      height: 79%;
    }

    .tc-sidebar {
      position: absolute;
      left: 0;
      width: 25%;
      height: 100%;
    }

    .tc-content {
      position: absolute;
      left: 15%;
      width: 70%;
      height: 100%;
      padding: 0 2%;
    }

    .tc-signatures {
      padding-bottom: 8px;
      
    }
  }
    

  @media screen and (max-width: 768px) {
    .tc-certificate {
      width: 1000px;
    }
  }

`}</style>

      {/* PAGE HEADER */}
      <div className="tc-page-header mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#042e41]">
            Training Certificate
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Preview and generate employee training certificates.
          </p>
        </div>
      </div>

      {/* CERTIFICATE PREVIEW */}
      <div className="tc-preview-wrapper overflow-x-auto p-2">
        <article className="tc-certificate" ref={certificateRef}>
          <div className="tc-inner">
            {/* HEADER */}
            <header className="tc-header">
              <div className="tc-brand">
                <div className="tc-logo">✚</div>

                <div>
                  <div className="tc-brand-name">
                    Gravity <span>HIMS</span>
                  </div>

                  <p className="tc-brand-subtitle">
                    by Gravity Web Technologies Pvt. Ltd.
                  </p>

                  <p className="tc-tagline">
                    SMART HOSPITAL | BETTER CARE | BRIGHTER TOMORROW
                  </p>
                </div>
              </div>

              <div className="tc-company">
                <h3>GRAVITY WEB TECHNOLOGIES</h3>
                <h3>PRIVATE LIMITED</h3>

                <p>
                  <Hospital size={14} />
                  Hospital Management Software
                </p>

                <p>
                  <Stethoscope size={14} />
                  Healthcare IT Solutions
                </p>

                <p>
                  <Users size={14} />
                  Training &amp; Support
                </p>
              </div>

              <div className="tc-award">
                <div className="tc-award-medal">
                  <Award size={19} />
                  <strong>TRAINING</strong>
                  <strong>COMPLETED</strong>
                  <span>★ ★ ★</span>
                </div>
              </div>
            </header>

            <div className="tc-watermark tc-watermark-left">✚</div>

            {/* MAIN CONTENT */}
            <main className="tc-main">
              <aside className="tc-sidebar">
                <InfoCard
                  icon={<Users />}
                  color="#1873bd"
                  title="Training Title"
                  value={data.trainingTitle}
                />

                <InfoCard
                  icon={<CalendarDays />}
                  color="#0eae7a"
                  title="Training Dates"
                  value={`${formatDate(data.startDate)} to ${formatDate(
                    data.endDate
                  )}`}
                />

                <InfoCard
                  icon={<Clock />}
                  color="#7548ec"
                  title="Training Duration"
                  value={`${data.durationDays} Days (${data.durationHours} Hours)`}
                />

                <InfoCard
                  icon={<UserRound />}
                  color="#ff841b"
                  title="Trainer"
                  value={
                    <>
                      Mr. {data.trainerName}
                      <br />
                      ({data.trainerDesignation})
                    </>
                  }
                />

                <div className="tc-seal">
                  <div className="tc-seal-inner">
                    <span>GRAVITY WEB TECHNOLOGIES PVT. LTD.</span>
                    <strong>✚</strong>
                    <small>★ ★ ★</small>
                  </div>
                </div>
              </aside>

              {/* CENTERED CERTIFICATE FIELDS */}
              <section className="tc-content">
                <h1 className="tc-title">CERTIFICATE</h1>

                <div className="tc-subtitle">
                  <span />
                  <h2>OF TRAINING</h2>
                  <span />
                </div>

                <p className="tc-certify">THIS IS TO CERTIFY THAT</p>

                <h2 className="tc-trainee">{data.traineeName}</h2>

                <div className="tc-name-line" />

                <p className="tc-completion">
                  has successfully completed the training program on
                </p>

                <h3 className="tc-training-title">{data.trainingTitle}</h3>

                <p className="tc-modules">
                  ({data.modules.join(", ")})
                </p>

                <p className="tc-conducted">
                  conducted by{" "}
                  <strong>
                    Gravity Web Technologies Private Limited.
                  </strong>
                </p>

                <p className="tc-description">
                  The training covered system usage, workflows, data
                  management, reporting and best practices in hospital
                  operations.
                </p>

                {/* CERTIFICATE DETAILS */}
                <div className="tc-details">
                  <DetailCard
                    icon={<FileBadge />}
                    title="Certificate No."
                    value={data.certificateNo}
                  />

                  <DetailCard
                    icon={<CalendarDays />}
                    title="Issue Date"
                    value={formatDate(data.issueDate)}
                  />

                  <DetailCard
                    icon={<ChartNoAxesCombined />}
                    title="Training Mode"
                    value={data.trainingMode}
                  />
                </div>

                {/* SIGNATURES */}
                <div className="tc-signatures">
                  <SignatureBlock
                    name={data.trainerName}
                    title="Trainer"
                    designation={data.trainerDesignation}
                  />

                  <SignatureBlock
                    name={data.hrHeadName}
                    title="HR Head"
                    designation="Human Resources"
                  />

                  <SignatureBlock
                    name={data.authorizedSignatory}
                    title="Authorized Signatory"
                    designation="Director"
                  />
                </div>
              </section>
            </main>

            {/* HOSPITAL ARTWORK PLACEHOLDER */}
            <div className="tc-hospital-art">
              <div className="tc-hospital-cross">✚</div>
              <div className="tc-hospital-label">✚ HOSPITAL</div>
              <div className="tc-hospital-windows" />
              <div className="tc-hospital-building" />
              <div className="tc-hospital-wing" />
              <div className="tc-hospital-ground" />
            </div>

            <div className="tc-watermark tc-watermark-right">✚</div>
          </div>
        </article>
      </div>
    </div>
  );
};

const InfoCard = ({ icon, color, title, value }) => (
  <div className="tc-info-card">
    <div className="tc-info-icon" style={{ backgroundColor: color }}>
      {React.cloneElement(icon, {
        size: 22,
        strokeWidth: 2.2,
      })}
    </div>

    <div className="tc-info-text">
      <h4>{title}</h4>
      <p>{value}</p>
    </div>
  </div>
);

const DetailCard = ({ icon, title, value }) => (
  <div className="tc-detail-card">
    <div className="tc-detail-icon">
      {React.cloneElement(icon, { size: 24 })}
    </div>

    <div>
      <h4>{title}</h4>
      <p>{value}</p>
    </div>
  </div>
);

const SignatureBlock = ({ name, title, designation }) => (
  <div className="tc-signature">
    <div className="tc-signature-space">
      {/* Add the approved signature image here when available. */}
    </div>

    <div className="tc-signature-line" />

    <h4>{title}</h4>
    <p className="tc-signature-name">{name}</p>
    <p className="tc-signature-designation">{designation}</p>
  </div>
);

export default TrainingCertificate;
