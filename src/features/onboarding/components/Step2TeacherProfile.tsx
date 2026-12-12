import React, { useState, useRef } from "react";
import {
  FaCheckCircle,
  FaArrowRight,
  FaShieldAlt,
  FaUserTie,
  FaIdCard,
  FaGraduationCap,
  FaCloudUploadAlt,
  FaFileAlt,
  FaLock,
  FaCheck,
  FaCamera,
  FaClock,
} from "react-icons/fa";
import { AuthAlert } from "@/components/auth";
import { onboardingService, onboardingPayloads, getErrorMessage } from "@/services/onboardingService";

export interface Step2TeacherProfileProps {
  registrationData?: any;
  onNext?: ((data?: any) => void) | null;
}

/**
 * Step 2 — Teacher Professional Identity & Legal KYC (Figma 39:673).
 * No Back to Step 1 control; enforces KYC evidence without implying submission equals approval.
 */
const Step2TeacherProfile: React.FC<Step2TeacherProfileProps> = ({
  registrationData = null,
  onNext = null,
}) => {
  const savedData = (() => {
    try {
      const stored = typeof window !== "undefined" ? sessionStorage.getItem("teacherKycData") : null;
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  const [headshotPreview, setHeadshotPreview] = useState<any>(savedData?.headshot || null);
  const headshotInputRef = useRef<HTMLInputElement | null>(null);

  const defaultFullName =
    savedData?.fullName ||
    (registrationData?.first_name
      ? `${registrationData.first_name} ${registrationData.last_name || ""}`.trim()
      : "");
  const [fullName, setFullName] = useState(defaultFullName);
  const [idType, setIdType] = useState(savedData?.idType || "Kenyan National ID");
  const [idNumber, setIdNumber] = useState(
    savedData?.idNumber ||
      registrationData?.id_number ||
      registrationData?.national_identity_number ||
      "",
  );

  const existingIdUrl: string | null = savedData?.national_identity_card_url || null;
  const existingLicenseUrl: string | null = savedData?.teacher_license_certificate_url || null;

  const [frontIdDoc, setFrontIdDoc] = useState<any>(
    savedData?.frontDocName || existingIdUrl
      ? { name: savedData?.frontDocName || "Uploaded National ID", uploaded: true, file: null }
      : null,
  );
  const [backIdDoc, setBackIdDoc] = useState<any>(
    savedData?.backDocName
      ? { name: savedData.backDocName, uploaded: true, file: null }
      : null,
  );
  const [licenseCertDoc, setLicenseCertDoc] = useState<any>(
    savedData?.licenseCertName || existingLicenseUrl
      ? { name: savedData?.licenseCertName || "Uploaded TSC / Teaching Credential", uploaded: true, file: null }
      : null,
  );

  const frontInputRef = useRef<HTMLInputElement | null>(null);
  const backInputRef = useRef<HTMLInputElement | null>(null);
  const licenseInputRef = useRef<HTMLInputElement | null>(null);

  const [tscNumber, setTscNumber] = useState(
    savedData?.tscNumber || registrationData?.tsc_number || "",
  );
  const [experienceYears, setExperienceYears] = useState(
    savedData?.experienceYears || "1–3 yrs",
  );
  const [institution, setInstitution] = useState(
    savedData?.institution || registrationData?.school || "",
  );

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleHeadshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage("Headshot photo exceeds 5MB limit. Please choose a smaller image.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setHeadshotPreview(uploadEvent.target?.result);
        setSuccessMessage("Educator headshot uploaded successfully.");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDocChange = (side: "front" | "back" | "license", e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (side === "front") {
        setFrontIdDoc({ name: file.name, uploaded: true, file });
        setSuccessMessage(`Front of ID (${file.name}) attached.`);
      } else if (side === "license") {
        setLicenseCertDoc({ name: file.name, uploaded: true, file });
        setSuccessMessage(`TSC / Teaching Credential (${file.name}) attached.`);
      } else {
        setBackIdDoc({ name: file.name, uploaded: true, file });
        setSuccessMessage(`Back of ID (${file.name}) attached.`);
      }
    }
  };

  const handleProceed = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loading) return;

    if (!fullName.trim()) {
      setErrorMessage("Please enter your full legal name as per your ID document.");
      return;
    }
    if (!idNumber.trim()) {
      setErrorMessage("Please enter your National ID or Passport Number.");
      return;
    }
    if (!tscNumber.trim()) {
      setErrorMessage("Please provide your TSC Registration Number.");
      return;
    }
    if (!frontIdDoc?.uploaded && !backIdDoc?.uploaded && !existingIdUrl) {
      setErrorMessage("Please upload your Government ID / Passport scan (KYC).");
      return;
    }
    if (!licenseCertDoc?.uploaded && !existingLicenseUrl) {
      setErrorMessage("Please upload your TSC Certificate or Teaching License document.");
      return;
    }

    if (frontIdDoc?.file && frontIdDoc.file.size > 5 * 1024 * 1024) {
      setErrorMessage("Front ID card document exceeds maximum allowed limit of 5MB.");
      return;
    }
    if (backIdDoc?.file && backIdDoc.file.size > 5 * 1024 * 1024) {
      setErrorMessage("Back ID card document exceeds maximum allowed limit of 5MB.");
      return;
    }
    if (licenseCertDoc?.file && licenseCertDoc.file.size > 5 * 1024 * 1024) {
      setErrorMessage("TSC / Teaching credential exceeds maximum allowed limit of 5MB.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const kycData = {
        fullName: fullName.trim(),
        idType,
        idNumber: idNumber.trim(),
        tscNumber: tscNumber.trim(),
        experienceYears,
        institution: institution.trim(),
        headshot: headshotPreview,
        frontDocName: frontIdDoc?.name || null,
        backDocName: backIdDoc?.name || null,
        licenseCertName: licenseCertDoc?.name || null,
        national_identity_card_url: existingIdUrl,
        teacher_license_certificate_url: existingLicenseUrl,
      };
      sessionStorage.setItem("teacherKycData", JSON.stringify(kycData));

      if (onboardingService.enabled) {
        const idCardFile = frontIdDoc?.file || backIdDoc?.file || null;
        const licenseFile = licenseCertDoc?.file || null;
        let expNum = parseInt(experienceYears, 10);
        if (isNaN(expNum)) expNum = 2;

        const formData = onboardingPayloads.teacherStep2FormData({
          national_identity_number: idNumber.trim(),
          tsc_number: tscNumber.trim(),
          experience: expNum,
          national_identity_card: idCardFile,
          teacher_license_certificate: licenseFile,
          bio: "",
        });

        try {
          await onboardingService.step2(formData, { multipart: true });
        } catch (apiErr: any) {
          console.warn("Teacher step2 API error:", apiErr);
          const msg = getErrorMessage(apiErr, "Failed to submit teacher KYC verification data.");
          setErrorMessage(msg);
          setLoading(false);
          return;
        }
      }

      if (typeof onNext === "function") {
        onNext();
      }
    } catch {
      setErrorMessage("An unexpected error occurred while saving your KYC profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-between space-y-6 sm:space-y-8 animate-fadeIn" data-node-id="39:673">
      {/* Hidden File Inputs */}
      <input
        ref={headshotInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleHeadshotChange}
      />
      <input
        ref={frontInputRef}
        type="file"
        accept=".pdf,image/png,image/jpeg"
        className="hidden"
        onChange={(e) => handleDocChange("front", e)}
      />
      <input
        ref={backInputRef}
        type="file"
        accept=".pdf,image/png,image/jpeg"
        className="hidden"
        onChange={(e) => handleDocChange("back", e)}
      />
      <input
        ref={licenseInputRef}
        type="file"
        accept=".pdf,image/png,image/jpeg"
        className="hidden"
        onChange={(e) => handleDocChange("license", e)}
      />

      {/* Top Header Block */}
      <div className="space-y-6">
        <div className="space-y-2.5">
          <h1 className="text-3xl sm:text-4xl font-lilita text-[#001E2D] tracking-tight">
            Professional Identity &amp; Legal KYC
          </h1>
          <p className="font-josefin text-[#40484D] text-sm sm:text-base leading-relaxed max-w-2xl">
            Confirm your legal identity and teaching accreditation to unlock classroom hosting, syllabus creation, and student bookings.
          </p>
        </div>

        {errorMessage && (
          <AuthAlert
            variant="error"
            message={errorMessage}
            onDismiss={() => setErrorMessage("")}
          />
        )}
        {successMessage && (
          <AuthAlert
            variant="success"
            message={successMessage}
            onDismiss={() => setSuccessMessage("")}
          />
        )}

        {/* Form Card Container */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-8">
          {/* Section 1: Professional Educator Headshot */}
          <div className="pb-6 border-b border-slate-200/80 space-y-4">
            <div className="flex items-center gap-2">
              <FaUserTie className="w-4 h-4 text-[#00658C]" />
              <h3 className="font-lilita text-lg text-[#001E2D]">
                1. Professional Educator Headshot
              </h3>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pt-1">
              <div className="relative shrink-0">
                {headshotPreview ? (
                  <img
                    src={headshotPreview}
                    alt="Educator Headshot"
                    className="w-24 h-24 rounded-full object-cover border-2 border-[#00658C] shadow-md"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 shadow-inner">
                    <FaUserTie className="w-9 h-9 text-slate-300" />
                  </div>
                )}
                {headshotPreview && (
                  <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#10B981] border-2 border-white flex items-center justify-center text-white shadow-sm">
                    <FaCheck className="w-3 h-3" />
                  </div>
                )}
              </div>

              <div className="space-y-2 text-center sm:text-left flex-1 font-josefin">
                <button
                  type="button"
                  onClick={() => headshotInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D2ECFF] text-[#001E2D] hover:bg-[#b9e2fe] transition-all font-bold text-xs shadow-sm cursor-pointer"
                >
                  <FaCamera className="w-3.5 h-3.5 text-[#00658C]" />
                  <span>Upload New Headshot</span>
                </button>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Must be a clear, front-facing studio photo against a neutral background. Max file size 5MB (JPG, PNG).
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Legal Identity & Government ID */}
          <div className="pb-6 border-b border-slate-200/80 space-y-5">
            <div className="flex items-center gap-2">
              <FaIdCard className="w-4 h-4 text-[#00658C]" />
              <h3 className="font-lilita text-lg text-[#001E2D]">
                2. Legal Identity &amp; Government ID
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-josefin">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                  <span>Full Legal Name</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-semibold focus:outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20 transition-all pr-10"
                    placeholder="Enter full legal name"
                  />
                  {fullName.trim() && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#10B981]">
                      <FaShieldAlt className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Identification Type
                </label>
                <select
                  value={idType}
                  onChange={(e) => setIdType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-semibold focus:outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20 transition-all"
                >
                  <option value="Kenyan National ID">Kenyan National ID</option>
                  <option value="Kenyan Passport">Kenyan Passport</option>
                  <option value="Alien ID / Work Permit">Alien ID / Work Permit</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                  <span>National ID Number</span>
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-semibold focus:outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20 transition-all"
                  placeholder="e.g. 32849102"
                />
              </div>
            </div>

            {/* Document Uploads (Front & Back) */}
            <div className="space-y-2 pt-2 font-josefin">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                <span>Government ID Documents (Front &amp; Back)</span>
                <span className="text-red-500">*</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  onClick={() => frontInputRef.current?.click()}
                  className={`rounded-xl p-4 flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    frontIdDoc?.uploaded
                      ? "bg-emerald-50/40 border-2 border-[#10B981] hover:bg-emerald-50/70"
                      : "bg-[#EAF5FF] border-2 border-slate-300 border-dashed hover:border-[#01B0F1]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#00658C]/10 flex items-center justify-center text-[#00658C] shrink-0">
                      {frontIdDoc?.uploaded ? (
                        <FaFileAlt className="w-5 h-5 text-[#10B981]" />
                      ) : (
                        <FaCloudUploadAlt className="w-5 h-5 text-[#00658C]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-xs text-slate-900 truncate">
                        {frontIdDoc?.name || "Upload Front of National ID"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {frontIdDoc?.uploaded
                          ? "Uploaded — pending admin review"
                          : "Drag and drop or browse files"}
                      </p>
                    </div>
                  </div>
                  {frontIdDoc?.uploaded ? (
                    <FaCheckCircle className="w-5 h-5 text-[#10B981] shrink-0" />
                  ) : (
                    <span className="text-xs font-bold text-[#00658C] bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-sm shrink-0">
                      Browse
                    </span>
                  )}
                </div>

                <div
                  onClick={() => backInputRef.current?.click()}
                  className={`rounded-xl p-4 flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    backIdDoc?.uploaded
                      ? "bg-emerald-50/40 border-2 border-[#10B981] hover:bg-emerald-50/70"
                      : "bg-[#EAF5FF] border-2 border-slate-300 border-dashed hover:border-[#01B0F1]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#00658C]/10 flex items-center justify-center text-[#00658C] shrink-0">
                      {backIdDoc?.uploaded ? (
                        <FaFileAlt className="w-5 h-5 text-[#10B981]" />
                      ) : (
                        <FaCloudUploadAlt className="w-5 h-5 text-[#00658C]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-xs text-slate-900 truncate">
                        {backIdDoc?.name || "Upload Back of National ID"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {backIdDoc?.uploaded
                          ? "Uploaded — pending admin review"
                          : "Drag and drop or browse files"}
                      </p>
                    </div>
                  </div>
                  {backIdDoc?.uploaded ? (
                    <FaCheckCircle className="w-5 h-5 text-[#10B981] shrink-0" />
                  ) : (
                    <span className="text-xs font-bold text-[#00658C] bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-sm shrink-0">
                      Browse
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Professional Teaching Accreditation & Experience */}
          <div className="pb-6 border-b border-slate-200/80 space-y-5">
            <div className="flex items-center gap-2">
              <FaGraduationCap className="w-4 h-4 text-[#00658C]" />
              <h3 className="font-lilita text-lg text-[#001E2D]">
                3. Professional Teaching Accreditation &amp; Experience
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-josefin">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                  <span>TSC Registration Number</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={tscNumber}
                    onChange={(e) => setTscNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-semibold focus:outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20 transition-all pr-10"
                    placeholder="e.g. TSC/849201"
                  />
                  {tscNumber.trim() && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#00658C]">
                      <FaCheckCircle className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Years of Active Classroom Experience
                </label>
                <select
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-semibold focus:outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20 transition-all"
                >
                  <option value="1–3 yrs">1–3 yrs</option>
                  <option value="4–7 yrs">4–7 yrs</option>
                  <option value="8–12 yrs">8–12 yrs</option>
                  <option value="13+ yrs">13+ yrs</option>
                </select>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Current/Recent Educational Institution
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-semibold focus:outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20 transition-all"
                  placeholder="e.g. Nairobi Academy - Karen Campus"
                />
              </div>

              {/* TSC Certificate / Teaching Credential Upload */}
              <div className="space-y-2 md:col-span-2 pt-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                  <span>TSC Certificate / Teaching Credential (PDF/JPG/PNG)</span>
                  <span className="text-red-500">*</span>
                </label>
                <div
                  onClick={() => licenseInputRef.current?.click()}
                  className={`rounded-xl p-4 flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    licenseCertDoc?.uploaded
                      ? "bg-emerald-50/40 border-2 border-[#10B981] hover:bg-emerald-50/70"
                      : "bg-[#EAF5FF] border-2 border-slate-300 border-dashed hover:border-[#01B0F1]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#00658C]/10 flex items-center justify-center text-[#00658C] shrink-0">
                      {licenseCertDoc?.uploaded ? (
                        <FaFileAlt className="w-5 h-5 text-[#10B981]" />
                      ) : (
                        <FaCloudUploadAlt className="w-5 h-5 text-[#00658C]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-xs text-slate-900 truncate">
                        {licenseCertDoc?.name || "Upload TSC Certificate / Teaching License"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {licenseCertDoc?.uploaded
                          ? "Uploaded — ready for admin verification"
                          : "Drag and drop or browse PDF, JPG, or PNG (max 5MB)"}
                      </p>
                    </div>
                  </div>
                  {licenseCertDoc?.uploaded ? (
                    <FaCheckCircle className="w-5 h-5 text-[#10B981] shrink-0" />
                  ) : (
                    <span className="text-xs font-bold text-[#00658C] bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-sm shrink-0">
                      Browse
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Pending Verification Expectation Notice (Figma 39:673) */}
            <div className="bg-[#FFF7ED] border border-[#FED7AA] rounded-xl p-4 flex items-start gap-3 font-josefin">
              <FaClock className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" />
              <p className="text-xs text-[#7C2D12] leading-relaxed">
                Your account will start in <strong className="font-bold">Pending Verification</strong> status. You can explore your Educator Dashboard while our team reviews your TSC/KYC documents before public marketplace approval.
              </p>
            </div>
          </div>

          {/* Section 4: Security Compliance Card */}
          <div className="bg-[#D2ECFF]/40 border border-[#00658C]/20 rounded-xl p-4 sm:p-5 flex items-start gap-3.5 font-josefin">
            <div className="w-8 h-8 rounded-lg bg-[#00658C]/15 flex items-center justify-center text-[#00658C] shrink-0 mt-0.5">
              <FaLock className="w-3.5 h-3.5" />
            </div>
            <div className="space-y-1 text-xs sm:text-sm">
              <p className="font-bold text-slate-900">
                Kenya Data Protection Act 2019 Compliance
              </p>
              <p className="text-slate-600 leading-relaxed text-xs">
                Your personal identification data, professional credentials, and identity scans are encrypted and processed strictly for regulatory vetting purposes under ODPC guidelines.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Action Footer — No Back to Step 1 on Step 2 */}
      <div className="pt-4 pb-2 border-t border-slate-200/90 flex items-center justify-end font-josefin mt-auto">
        <button
          type="button"
          onClick={handleProceed}
          disabled={loading}
          className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-lilita text-base tracking-wide text-white bg-[#003D55] hover:bg-[#015575] hover:shadow-lg transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <svg
                className="animate-spin h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Saving KYC Data...
            </span>
          ) : (
            <>
              <span>Save &amp; Continue to Qualifications</span>
              <FaArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default Step2TeacherProfile;