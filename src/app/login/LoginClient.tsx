"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useState, useEffect, useRef } from "react";
import { authApi } from "@/services/auth.service";
import { LoginRequest } from "@/types/auth";
import {
  generateGoogleAuthUrl,
  generateLinkedinAuthUrl,
  generateGithubAuthUrl,
} from "@/utils/oauthUtils";
import TwoFactorModal from "@/components/auth/TwoFactorModal";
import { useAuth } from "@/contexts/AuthContext";
import { passkeyApi } from "@/services/passkey.service";
import { authenticatePasskey } from "@/services/webauthn";
import { Button } from "@/components/ui/button";
import {
  Key,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { Turnstile } from "@marsidev/react-turnstile";
import type { TurnstileInstance } from "@marsidev/react-turnstile";

type LoginFormData = LoginRequest;

const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "1x00000000000000000000AA";

export default function LoginClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setAuthFromLogin } = useAuth();
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(false);
  const [isPasskeyLoading, setIsPasskeyLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [showTwoFactorModal, setShowTwoFactorModal] = useState(false);
  const [userEmail, setUserEmail] = useState<string>("");
  const [userId, setUserId] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const turnstileRef = useRef<TurnstileInstance | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginFormData>({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const navigateAfterLogin = (authorities?: string[]) => {
    const isAdmin = authorities?.includes("ADMIN");
    if (isAdmin) {
      router.push("/admin");
      return;
    }

    const urlParams =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    let target = urlParams?.get("redirect") || urlParams?.get("callbackUrl");
    if (!target && typeof window !== "undefined") {
      try {
        target = sessionStorage.getItem("auth_redirect");
      } catch {}
    }

    if (target && target.startsWith("/")) {
      try {
        sessionStorage.removeItem("auth_redirect");
      } catch {}
      router.push(target);
      return;
    }

    router.push("/");
  };

  const handlePasskeyLogin = async () => {
    setError("");
    setIsPasskeyLoading(true);

    try {
      const email = getValues("email");
      const optionsResponse = await passkeyApi.getLoginOptions(email || null);
      if (optionsResponse.code !== 200 || !optionsResponse.data) {
        throw new Error(optionsResponse.message || t("auth.passkeyFetchFailed"));
      }

      const credential = await authenticatePasskey(optionsResponse.data);

      const loginResult = await passkeyApi.loginPasskey(credential);
      if (loginResult.code === 200 && loginResult.data?.accessToken) {
        setAuthFromLogin(loginResult.data);
        await queryClient.invalidateQueries({ queryKey: ["currentUser"] });
        navigateAfterLogin(loginResult.data?.authorities);
      } else {
        throw new Error(loginResult.message || t("auth.passkeyLoginFailed"));
      }
    } catch (err) {
      const errorObj = err as Error;
      console.error("Passkey login failed:", errorObj);
      if (errorObj.name !== "NotAllowedError" && errorObj.name !== "AbortError") {
        setError(errorObj.message || t("auth.passkeyLoginFailedTryAgain"));
      }
    } finally {
      setIsPasskeyLoading(false);
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const redirectParam =
      urlParams.get("redirect") || urlParams.get("callbackUrl");
    if (redirectParam && redirectParam.startsWith("/")) {
      try {
        sessionStorage.setItem("auth_redirect", redirectParam);
      } catch {}
    }

    const message = urlParams.get("message");
    if (message === "registration-success") {
      setSuccessMessage(t("auth.registrationSuccess"));
    } else if (message === "password-reset-success") {
      setSuccessMessage(t("auth.resetPasswordSuccess"));
    }
  }, [t]);

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      setError("");
      setSuccessMessage("");

      const result = await authApi.login({
        email: data.email,
        password: data.password,
        turnstileToken,
      });

      if (result.code === 200) {
        if (result.data?.mftEnable && result.data?.userId) {
          setUserEmail(data.email);
          setUserId(result.data.userId);
          setShowTwoFactorModal(true);
        } else if (result.data?.accessToken) {
          setAuthFromLogin(result.data);
          await queryClient.invalidateQueries({ queryKey: ["currentUser"] });
          navigateAfterLogin(result.data?.authorities);
        }
      } else {
        setError(result.message || t("auth.loginFailed"));
        turnstileRef.current?.reset();
        setTurnstileToken("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth.loginFailed"));
      turnstileRef.current?.reset();
      setTurnstileToken("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTwoFactorSuccess = async (data?: {
    authorities?: string[];
    accessToken?: string;
    userId?: string;
  }) => {
    setShowTwoFactorModal(false);
    if (data) {
      setAuthFromLogin(data);
    }
    await queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    navigateAfterLogin(data?.authorities);
  };

  return (
    <div className="min-h-dvh bg-background flex items-center justify-center px-4 py-3 sm:py-4 transition-colors duration-300">
      <div className="w-full max-w-[420px]">
        <div className="bg-surface rounded-2xl border border-border shadow-sm px-5 py-5 sm:px-6 sm:py-5 transition-colors duration-300">
          {/* Header */}
          <div className="text-center mb-4">
            <div className="flex justify-center mb-2.5">
              <Link href="/" className="inline-flex items-center gap-1.5 hover:opacity-85 transition-opacity">
                <Image
                  src="/logos/java-logo.png"
                  alt="JavaBuilder"
                  width={26}
                  height={26}
                  className="object-contain"
                />
                <span className="text-xs font-extrabold text-foreground tracking-wider uppercase leading-none">
                  JavaBuilder
                </span>
              </Link>
            </div>

            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
              {t("auth.welcomeBack")}
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t("auth.loginSubtitle")}
            </p>
          </div>

          {/* Alerts */}
          {successMessage && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-950/30 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-error-border bg-error-soft px-3.5 py-2.5 text-xs font-medium text-error"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form
            noValidate
            className="space-y-2.5"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-foreground mb-1"
              >
                {t("profilePage.profileTab.email")}
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                enterKeyHint="next"
                disabled={isLoading}
                placeholder="name@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "login-email-error" : undefined}
                className={`flex h-9.5 w-full rounded-xl border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  errors.email
                    ? "border-error focus:border-error focus:ring-error/15"
                    : "border-border focus:border-primary focus:ring-primary/15"
                }`}
                {...register("email", {
                  required: t("auth.emailRequired"),
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: t("auth.emailInvalid"),
                  },
                })}
              />
              {errors.email && (
                <p
                  id="login-email-error"
                  className="mt-1 flex items-center gap-1.5 text-xs text-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.email.message}</span>
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-foreground"
                >
                  {t("userMenu.password")}
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  {t("auth.forgotPasswordLink")}
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  disabled={isLoading}
                  placeholder="••••••••"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "login-password-error" : undefined
                  }
                  className={`flex h-9.5 w-full rounded-xl border bg-background px-3 pr-9 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    errors.password
                      ? "border-error focus:border-error focus:ring-error/15"
                      : "border-border focus:border-primary focus:ring-primary/15"
                  }`}
                  {...register("password", {
                    required: t("auth.passwordRequired"),
                    minLength: {
                      value: 6,
                      message: t("auth.passwordMinLength"),
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p
                  id="login-password-error"
                  className="mt-1 flex items-center gap-1.5 text-xs text-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.password.message}</span>
                </p>
              )}
            </div>

            <div className="flex justify-center items-center h-[54px] overflow-hidden">
              <div className="scale-[0.85] origin-center">
                <Turnstile
                  ref={turnstileRef}
                  siteKey={TURNSTILE_SITE_KEY}
                  onSuccess={(token) => setTurnstileToken(token)}
                  onExpire={() => {
                    setTurnstileToken("");
                    turnstileRef.current?.reset();
                  }}
                  onError={() => {
                    setTurnstileToken("");
                    setTimeout(() => {
                      turnstileRef.current?.reset();
                    }, 500);
                  }}
                  options={{
                    refreshExpired: "auto",
                    retry: "auto",
                    retryInterval: 1000,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Button
                type="submit"
                variant="primary"
                loading={isLoading}
                disabled={isLoading || isPasskeyLoading || !turnstileToken}
                className="w-full h-9.5 font-semibold"
              >
                {isLoading ? t("auth.loggingIn") : t("auth.loginBtn")}
              </Button>

              <Button
                type="button"
                variant="secondary"
                loading={isPasskeyLoading}
                disabled={isLoading || isPasskeyLoading}
                onClick={handlePasskeyLogin}
                className="w-full h-8.5 text-xs font-medium"
              >
                {!isPasskeyLoading && <Key className="w-3.5 h-3.5 text-primary" />}
                {isPasskeyLoading ? t("auth.authenticating") : t("auth.loginWithPasskey")}
              </Button>
            </div>
          </form>

          {/* Divider */}
          <div className="relative my-3.5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-surface text-muted-foreground font-medium">
                {t("auth.or")}
              </span>
            </div>
          </div>

          {/* Social Login */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isLoading}
              onClick={() => (window.location.href = generateGoogleAuthUrl())}
              className="h-8.5 text-xs font-medium"
            >
              <Image
                src="/social/google.webp"
                alt="Google"
                width={15}
                height={15}
                className="w-3.5 h-3.5 object-contain"
              />
              <span>Google</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isLoading}
              onClick={() => (window.location.href = generateGithubAuthUrl())}
              className="h-8.5 text-xs font-medium"
            >
              <Image
                src="/social/github.png"
                alt="GitHub"
                width={15}
                height={15}
                className="w-3.5 h-3.5 object-contain dark:invert"
              />
              <span>GitHub</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isLoading}
              onClick={() => (window.location.href = generateLinkedinAuthUrl())}
              className="h-8.5 text-xs font-medium"
            >
              <Image
                src="/social/linkedin.webp"
                alt="LinkedIn"
                width={15}
                height={15}
                className="w-3.5 h-3.5 object-contain"
              />
              <span>LinkedIn</span>
            </Button>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-3.5">
            {t("auth.dontHaveAccount")}{" "}
            <Link
              href="/register"
              className="font-semibold text-primary hover:underline"
            >
              {t("auth.registerNow")}
            </Link>
          </p>
        </div>
      </div>

      <TwoFactorModal
        isOpen={showTwoFactorModal}
        onClose={() => setShowTwoFactorModal(false)}
        email={userEmail}
        userId={userId}
        identityProvider="USERNAME_PASSWORD"
        onSuccess={handleTwoFactorSuccess}
      />
    </div>
  );
}
