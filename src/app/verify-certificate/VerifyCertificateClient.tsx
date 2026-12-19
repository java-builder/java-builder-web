"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import {
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  Search,
  Share2,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  Check,
  Lock,
  QrCode,
  FileCheck2,
  X,
} from "lucide-react";
import { certificateApi } from "@/services/certificate.service";
import { CertificateDetailResponse } from "@/types/certificate";
import { Button } from "@/components/ui/button";
import { CountUp } from "@/components/ui/count-up";
import toast from "react-hot-toast";

const SAMPLE_CODES = ["JB-SEC-2026-892", "CERT-2026-SPRING88", "JB-DEV-2026-102"];

export default function VerifyCertificateClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const codeParam = searchParams.get("code") || "";

  const [inputCode, setInputCode] = useState(codeParam);
  const [cert, setCert] = useState<CertificateDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const [showShareMenu, setShowShareMenu] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  const fetchCertificate = useCallback(async (codeToSearch: string) => {
    if (!codeToSearch.trim()) {
      setCert(null);
      setError("");
      setHasSearched(false);
      return;
    }
    setIsLoading(true);
    setError("");
    setHasSearched(true);
    try {
      const response = await certificateApi.getCertificateByCode(codeToSearch.trim());
      if (response && response.data) {
        setCert(response.data);
      } else {
        setCert(null);
        setError("Không tìm thấy thông tin chứng chỉ với mã tra cứu này.");
      }
    } catch (err: unknown) {
      console.error("Error verifying certificate:", err);
      setCert(null);
      setError("Mã tra cứu không tồn tại hoặc chứng chỉ đã bị xóa khỏi hệ thống.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (codeParam) {
      setInputCode(codeParam);
      fetchCertificate(codeParam);
    }
  }, [codeParam, fetchCertificate]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputCode.trim();
    if (!trimmed) {
      toast.error("Vui lòng nhập mã chứng chỉ cần tra cứu");
      return;
    }
    router.push(`/verify-certificate?code=${encodeURIComponent(trimmed)}`);
    fetchCertificate(trimmed);
  };

  const handleSampleClick = (code: string) => {
    const trimmed = code.trim();
    setInputCode(trimmed);
    router.push(`/verify-certificate?code=${encodeURIComponent(trimmed)}`);
    fetchCertificate(trimmed);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    try {
      return new Date(dateStr).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const getVerifyUrl = () => {
    if (cert?.verifyUrl) return cert.verifyUrl;
    if (typeof window !== "undefined") {
      const code = cert?.certificateCode || inputCode;
      return `${window.location.origin}/verify-certificate?code=${encodeURIComponent(code)}`;
    }
    return "";
  };

  const handleCopyLink = () => {
    const url = getVerifyUrl();
    navigator.clipboard.writeText(url);
    setLinkCopied(true);
    toast.success("Đã sao chép liên kết tra cứu!");
    setTimeout(() => setLinkCopied(false), 2000);
    setShowShareMenu(false);
  };

  const handleCopyCode = () => {
    if (cert?.certificateCode) {
      navigator.clipboard.writeText(cert.certificateCode);
      setCodeCopied(true);
      toast.success("Đã sao chép mã chứng chỉ!");
      setTimeout(() => setCodeCopied(false), 2000);
    }
  };

  const handlePrint = async () => {
    if (cert?.certificateUrl) {
      try {
        const response = await fetch(cert.certificateUrl);
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = `${cert.certificateCode || "certificate"}.pdf`;
        document.body.appendChild(link);
        link.click();
        window.URL.revokeObjectURL(blobUrl);
        document.body.removeChild(link);
        return;
      } catch (err) {
        console.warn("Blob fetch failed, opening direct URL", err);
        window.open(cert.certificateUrl, "_blank");
        return;
      }
    }
    window.print();
  };

  return (
    <main className="min-h-screen bg-background pb-16">
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          body { background: white !important; color: black !important; }
          .no-print-area { display: none !important; }
          .print-certificate-box {
            display: block !important;
            box-shadow: none !important;
            border: 2px solid #cbd5e1 !important;
            margin: 0 auto !important;
            width: 100% !important;
            max-width: 1000px !important;
          }
        }
      `}} />

      {/* System Hero Banner */}
      <section className="relative overflow-hidden border-b border-border bg-surface no-print-area">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d0d7de_1px,transparent_1px)] dark:bg-[radial-gradient(#30363d_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000_20%,transparent_100%)] opacity-55"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            {/* Left: Heading & Verification Search */}
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                Hệ Thống Xác Thực Chứng Chỉ
              </p>

              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Xác Thực Chứng Chỉ{" "}
                <span className="text-primary">JavaBuilder</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                Nhập mã tra cứu bảo chứng để kiểm tra tính hợp lệ và thông tin chứng chỉ được phát hành chính thức bởi JavaBuilder Authority.
              </p>

              <form
                onSubmit={handleSearch}
                className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-xl"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    placeholder="Nhập mã chứng chỉ (VD: JB-SEC-2026-892)..."
                    className="h-10 w-full rounded-xl border border-border bg-background pl-10 pr-9 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15 transition-all"
                  />
                  {inputCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setInputCode("");
                        setCert(null);
                        setError("");
                        setHasSearched(false);
                      }}
                      aria-label="Xóa mã tra cứu"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <Button
                  type="submit"
                  size="md"
                  className="h-10 px-5 shrink-0"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Đang tra cứu...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      <span>Tra cứu</span>
                    </>
                  )}
                </Button>
              </form>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
                <span className="text-muted-foreground font-medium mr-0.5">Mã mẫu:</span>
                {SAMPLE_CODES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSampleClick(code)}
                    className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary cursor-pointer"
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Metrics Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-background/80 backdrop-blur-xs p-5 shadow-2xs">
                <div className="grid grid-cols-3 divide-x divide-border text-center">
                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      <CountUp value={100} suffix="%" />
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Chính thức
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      QR
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Quét tức thì
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      24/7
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Đối soát mở
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
        {error && !isLoading && (
          <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-8 sm:p-12 text-center no-print-area">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-muted/50 text-muted-foreground">
              <Search className="h-5 w-5" />
            </div>

            <h3 className="mt-4 text-base font-bold text-foreground">
              Không Tìm Thấy Chứng Chỉ
            </h3>

            <p className="mx-auto mt-1.5 max-w-md text-xs sm:text-sm leading-relaxed text-muted-foreground">
              Hệ thống không tìm thấy chứng chỉ chính thức nào khớp với mã{" "}
              {inputCode ? (
                <code className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold text-foreground">
                  {inputCode}
                </code>
              ) : (
                "đã nhập"
              )}
              . Vui lòng kiểm tra lại mã tra cứu.
            </p>
          </div>
        )}

        {!hasSearched && !isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 no-print-area">
            <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-primary">
                <Lock className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-bold text-foreground">Bảo Chứng Định Danh</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Mỗi chứng chỉ được cấp duy nhất một mã tra cứu định danh để chống giả mạo bằng cấp.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-primary">
                <QrCode className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-bold text-foreground">Quét Mã QR Tức Thì</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Quét mã QR trực tiếp trên bằng cấp để xem bản chính thức được xác nhận từ máy chủ.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-primary">
                <FileCheck2 className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-bold text-foreground">Chia Sẻ Nhà Tuyển Dụng</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Nhúng liên kết xác thực vào Hồ sơ xin việc, LinkedIn giúp nhà tuyển dụng dễ dàng đối soát.
              </p>
            </div>
          </div>
        )}

        {cert && !isLoading && (
          <div className="mx-auto max-w-5xl space-y-4">
          <div className="no-print-area">
            {cert.status === "ISSUED" ? (
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm font-medium">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Chứng chỉ hợp lệ — Xác nhận bởi <strong>JavaBuilder Certification Authority</strong></span>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  Hoạt động
                </span>
              </div>
            ) : cert.status === "EXPIRED" ? (
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs sm:text-sm font-medium">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Chứng chỉ này đã hết hạn sử dụng</span>
                </div>
                <span className="hidden sm:inline-flex text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  Hết hạn
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-400 text-xs sm:text-sm font-medium">
                <div className="flex items-center gap-2.5">
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Chứng chỉ đã bị thu hồi hoặc không còn hiệu lực</span>
                </div>
                <span className="hidden sm:inline-flex text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                  Thu hồi
                </span>
              </div>
            )}
          </div>

          <div className="print-certificate-box bg-white dark:bg-surface border border-slate-200/80 dark:border-border rounded-2xl p-6 sm:p-10 md:p-12 shadow-xl relative overflow-hidden text-center space-y-6 sm:space-y-8 select-none">
            <div className="absolute inset-0 bg-radial from-amber-500/5 via-transparent to-transparent opacity-80 pointer-events-none" />

            <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 w-3.5 h-3.5 sm:w-5 sm:h-5 border-t-2 border-l-2 border-amber-500/35 rounded-tl-md pointer-events-none" />
            <div className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 w-3.5 h-3.5 sm:w-5 sm:h-5 border-t-2 border-r-2 border-amber-500/35 rounded-tr-md pointer-events-none" />
            <div className="absolute bottom-2.5 left-2.5 sm:bottom-3.5 sm:left-3.5 w-3.5 h-3.5 sm:w-5 sm:h-5 border-b-2 border-l-2 border-amber-500/35 rounded-bl-md pointer-events-none" />
            <div className="absolute bottom-2.5 right-2.5 sm:bottom-3.5 sm:right-3.5 w-3.5 h-3.5 sm:w-5 sm:h-5 border-b-2 border-r-2 border-amber-500/35 rounded-br-md pointer-events-none" />

            <div className="flex items-center justify-between border-b border-slate-100 dark:border-border/80 pb-4 relative z-10">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="relative w-8 h-8 sm:w-9 sm:h-9 shrink-0">
                  <Image
                    src="/logos/java-logo.png"
                    alt="JavaBuilder Logo"
                    width={36}
                    height={36}
                    className="object-contain"
                  />
                </div>
                <div className="text-left leading-tight">
                  <h3 className="text-sm sm:text-base md:text-lg font-black tracking-widest text-slate-900 dark:text-white uppercase font-sans">
                    JAVABUILDER
                  </h3>
                  <p className="text-[9px] sm:text-[10px] font-semibold text-amber-600 dark:text-amber-400 tracking-wider uppercase">
                    Official Online Certification
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right text-xs font-mono hidden sm:block">
                  <p className="uppercase tracking-widest text-[9px] text-slate-400 font-semibold">Credential ID</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{cert.certificateCode}</p>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>VERIFIED OFFICIAL</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-6 relative z-10 py-3 sm:py-6">
              <div>
                <p className="text-xs sm:text-sm md:text-base font-bold tracking-[0.2em] sm:tracking-[0.25em] text-amber-600 dark:text-amber-400 uppercase">
                  CERTIFICATE OF ACHIEVEMENT
                </p>
                <div className="w-16 sm:w-24 h-0.5 bg-gradient-to-r from-transparent via-amber-500 to-transparent mx-auto mt-2 opacity-80" />
              </div>

              <div className="space-y-1">
                <p className="text-xs sm:text-sm text-slate-400 font-medium">
                  This is proudly presented to:
                </p>
                <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-serif tracking-tight py-1">
                  {cert.studentName || "Student"}
                </h2>
              </div>

              <div className="space-y-1.5 max-w-xl mx-auto">
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                  For successfully completing the comprehensive programming assessment &amp; certification program:
                </p>
                <h3 className="text-base sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white leading-snug tracking-tight">
                  {cert.courseName}
                </h3>
              </div>
            </div>

            <div className="pt-6 sm:pt-8 border-t border-slate-100 dark:border-border/80 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center relative z-10">
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-2 pl-1 sm:pl-2">
                <div className="flex justify-center sm:justify-start gap-6">
                  <div>
                    <p className="text-[9px] sm:text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Date of Issuance</p>
                    <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">{formatDate(cert.issuedDate)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] sm:text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Expiration Date</p>
                    <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">{cert.expiryDate ? formatDate(cert.expiryDate) : "Lifetime"}</p>
                  </div>
                </div>

                <div className="pt-1">
                  <p className="text-[9px] sm:text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Credential ID</p>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer mt-0.5"
                  >
                    <span>{cert.certificateCode}</span>
                    {codeCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center space-y-1.5">
                <div className="relative flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 border-double border-red-600/85 dark:border-rose-500/85 bg-red-500/5 dark:bg-rose-500/10 text-red-600 dark:text-rose-400 shadow-xs -rotate-6 select-none transition-transform hover:rotate-0">
                  <div className="absolute inset-0.5 rounded-full border border-dashed border-red-500/50 dark:border-rose-400/50 pointer-events-none" />

                  <div className="flex flex-col items-center justify-center text-center p-1">
                    <ShieldCheck className="w-5 h-5 sm:w-7 sm:h-7 text-red-600 dark:text-rose-400 stroke-[2.2]" />
                    <span className="text-[6px] sm:text-[7.5px] font-black tracking-tighter uppercase text-red-700 dark:text-rose-400 leading-none mt-0.5 font-sans">
                      OFFICIAL
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-xs font-black text-red-700 dark:text-rose-400 uppercase tracking-wider font-sans">
                    JavaBuilder Authority
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-center sm:items-end justify-center pr-1 sm:pr-2 space-y-1">
                <div className="p-1.5 bg-white rounded-lg border border-slate-200 shadow-2xs">
                  <QRCodeSVG
                    value={typeof window !== "undefined" ? window.location.href : ""}
                    size={72}
                    level="H"
                    includeMargin={false}
                    className="w-14 h-14 sm:w-18 sm:h-18"
                  />
                </div>
                <span className="text-[9px] sm:text-[10px] font-medium text-slate-400 mt-1.5 text-center sm:text-right">
                  Scan QR code for public verification
                </span>
              </div>
            </div>
          </div>

          <div className="no-print-area flex items-center justify-end gap-2 pt-1">
            <div className="relative">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowShareMenu(!showShareMenu)}
                className="gap-1.5 cursor-pointer font-medium h-9"
              >
                <Share2 className="w-3.5 h-3.5 text-amber-500" />
                <span>Chia sẻ</span>
              </Button>

              {showShareMenu && (
                <div className="absolute right-0 bottom-full mb-2 w-52 bg-card border border-border shadow-2xl rounded-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 text-left">
                  <button
                    type="button"
                    onClick={() => {
                      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(getVerifyUrl())}`, "_blank");
                      setShowShareMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-foreground hover:bg-muted rounded-lg transition-colors text-left cursor-pointer"
                  >
                    <svg className="w-4 h-4 fill-[#0A66C2]" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                    Chia sẻ lên LinkedIn
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getVerifyUrl())}`, "_blank");
                      setShowShareMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-foreground hover:bg-muted rounded-lg transition-colors text-left cursor-pointer"
                  >
                    <svg className="w-4 h-4 fill-[#1877F2]" viewBox="0 0 24 24">
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H7.5v-3H10V9.69c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 3h-2.33v6.8c4.56-.93 8-4.96 8-9.8z" />
                    </svg>
                    Chia sẻ lên Facebook
                  </button>
                  <div className="my-1 border-t border-border" />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-foreground hover:bg-muted rounded-lg transition-colors text-left cursor-pointer"
                  >
                    {linkCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
                    {linkCopied ? "Đã sao chép link!" : "Sao chép liên kết"}
                  </button>
                </div>
              )}
            </div>

            <Button
              type="button"
              size="sm"
              onClick={handlePrint}
              className="gap-1.5 h-9"
            >
              <Download className="w-3.5 h-3.5" />
              <span>In / Tải PDF</span>
            </Button>
          </div>
        </div>
        )}
      </div>
    </main>
  );
}
