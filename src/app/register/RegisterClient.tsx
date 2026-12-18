"use client";

import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { userApi } from "@/services/user.service";
import { CreateUserRequest } from "@/types/user";
import toast from "react-hot-toast";
import {
  generateGoogleAuthUrl,
  generateLinkedinAuthUrl,
  generateGithubAuthUrl,
} from "@/utils/oauthUtils";
import { useI18n } from "@/contexts/I18nContext";
import { Turnstile } from "@marsidev/react-turnstile";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, AlertCircle } from "lucide-react";

type RegisterFormData = CreateUserRequest;

const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "1x00000000000000000000AA";

export default function RegisterClient() {
  const router = useRouter();
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const turnstileRef = useRef<TurnstileInstance | null>(null);
  const [redirectParam, setRedirectParam] = useState<string>("");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const redirect = urlParams.get("redirect") || urlParams.get("callbackUrl");
    if (redirect && redirect.startsWith("/")) {
      setRedirectParam(redirect);
      try {
        sessionStorage.setItem("auth_redirect", redirect);
      } catch {}
    }
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setIsLoading(true);
      setError("");

      const result = await userApi.create({
        username: data.username,
        email: data.email,
        password: data.password,
        turnstileToken,
      });

      if (result.code === 201) {
        toast.success(t("auth.registrationSuccess"));
        const targetLogin = redirectParam
          ? `/login?message=registration-success&redirect=${encodeURIComponent(redirectParam)}`
          : "/login?message=registration-success";
        router.push(targetLogin);
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : t("auth.registerFailed");
      toast.error(errorMessage);
      setError(errorMessage);
      turnstileRef.current?.reset();
      setTurnstileToken("");
    } finally {
      setIsLoading(false);
    }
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
              {t("auth.createAccount")}
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t("auth.registerSubtitle")}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-error-border bg-error-soft px-3.5 py-2.5 text-xs font-medium text-error"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Social Sign up */}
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

          {/* Divider */}
          <div className="relative my-3.5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-surface text-muted-foreground font-medium">
                {t("auth.orRegisterWithEmail")}
              </span>
            </div>
          </div>

          {/* Form */}
          <form
            noValidate
            className="space-y-2.5"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-semibold text-foreground mb-1"
              >
                {t("auth.usernamePlaceholder")}
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                enterKeyHint="next"
                disabled={isLoading}
                placeholder="nguyenvana"
                aria-invalid={Boolean(errors.username)}
                aria-describedby={
                  errors.username ? "register-username-error" : undefined
                }
                className={`flex h-9.5 w-full rounded-xl border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  errors.username
                    ? "border-error focus:border-error focus:ring-error/15"
                    : "border-border focus:border-primary focus:ring-primary/15"
                }`}
                {...register("username", {
                  required: t("auth.usernameRequired"),
                  minLength: {
                    value: 3,
                    message: t("auth.usernameMinLength"),
                  },
                })}
              />
              {errors.username && (
                <p
                  id="register-username-error"
                  className="mt-1 flex items-center gap-1.5 text-xs text-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.username.message}</span>
                </p>
              )}
            </div>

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
                autoComplete="email"
                spellCheck={false}
                autoCapitalize="none"
                enterKeyHint="next"
                disabled={isLoading}
                placeholder="name@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "register-email-error" : undefined
                }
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
                  id="register-email-error"
                  className="mt-1 flex items-center gap-1.5 text-xs text-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.email.message}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-foreground mb-1"
              >
                {t("userMenu.password")}
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  enterKeyHint="done"
                  disabled={isLoading}
                  placeholder="••••••••"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "register-password-error" : undefined
                  }
                  className={`flex h-9.5 w-full rounded-xl border bg-background px-3 pr-9 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    errors.password
                      ? "border-error focus:border-error focus:ring-error/15"
                      : "border-border focus:border-primary focus:ring-primary/15"
                  }`}
                  {...register("password", {
                    required: t("auth.passwordRequired"),
                    minLength: {
                      value: 8,
                      message: t("auth.passwordRegisterMinLength"),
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
                  id="register-password-error"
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
                  onExpire={() => setTurnstileToken("")}
                  onError={() => setTurnstileToken("")}
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={isLoading}
              disabled={isLoading || !turnstileToken}
              className="w-full h-9.5 font-semibold"
            >
              {isLoading ? t("auth.creatingAccount") : t("auth.createAccount")}
            </Button>

            <p className="text-center text-[11px] leading-snug text-muted-foreground">
              {t("auth.registerAgreeText")}{" "}
              <Link
                href="/terms"
                className="text-primary font-semibold hover:underline"
                target="_blank"
              >
                {t("auth.termsOfService")}
              </Link>{" "}
              {t("auth.and")}{" "}
              <Link
                href="/privacy-policy"
                className="text-primary font-semibold hover:underline"
                target="_blank"
              >
                {t("auth.privacyPolicy")}
              </Link>
            </p>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-3.5">
            {t("auth.alreadyHaveAccount")}{" "}
            <Link
              href="/login"
              className="font-semibold text-primary hover:underline"
            >
              {t("auth.loginBtn")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
