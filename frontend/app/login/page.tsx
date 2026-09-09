"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { Mail, Lock, Eye, EyeOff, ShieldCheck, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // Direct call to Django Backend API or relative rewrite endpoint
      const apiUrl = process.env.NEXT_PUBLIC_API_URL
        ? `${process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")}/api/login/`
        : "/api/login/";

      let response: Response;
      try {
        response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ email, password }),
        });
      } catch (directErr) {
        // Fallback to relative rewrite endpoint /api/login/ if direct backend URL is blocked
        response = await fetch("/api/login/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ email, password }),
        });
      }

      const contentType = response.headers.get("content-type");
      const isJson = contentType && contentType.includes("application/json");

      if (response.ok && isJson) {
        const data = await response.json();
        if (typeof window !== "undefined") {
          localStorage.setItem("username", data.user?.username || email);
        }
        setSuccessMessage(data.message || "Login successful! Redirecting...");
        setTimeout(() => {
          router.push("/homepage");
        }, 800);
      } else if (isJson) {
        const data = await response.json();
        setErrorMessage(data.message || "Invalid email address or password. Access denied.");
      } else {
        setErrorMessage("Server error: Unable to authenticate with backend database. Please try again.");
      }
    } catch (error) {
      console.error("Authentication error:", error);
      setErrorMessage("Backend server unreachable. Please ensure the Django backend server is running on port 8000.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen h-dvh w-full flex flex-col items-center justify-center overflow-hidden bg-slate-50 dark:bg-zinc-950 p-3 sm:p-4 md:p-6">
      {/* Responsive ambient background elements */}
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50/70 via-slate-50/80 to-gray-100 dark:from-zinc-900 dark:via-zinc-950 dark:to-black pointer-events-none" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_right,#8080800d_1px,transparent_1px),linear-gradient(to_bottom,#8080800d_1px,transparent_1px)] bg-[size:20px_20px] sm:bg-[size:32px_32px] md:bg-[size:48px_48px] pointer-events-none" />
      <div aria-hidden="true" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[480px] md:w-[680px] lg:w-[850px] h-[280px] sm:h-[480px] md:h-[680px] lg:h-[850px] bg-blue-500/10 dark:bg-blue-600/15 rounded-full blur-[70px] sm:blur-[120px] pointer-events-none" />

      <Card className="relative z-10 w-full max-w-[340px] xs:max-w-[380px] sm:max-w-md md:max-w-lg lg:max-w-[480px] rounded-2xl border border-gray-200/80 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md shadow-2xl transition-all py-0">
        <CardHeader className="text-center pt-5 sm:pt-6 pb-0 px-5 sm:px-8">
          <div className="flex justify-center mb-1 sm:mb-2">
            <Image
              src="/logo_black.svg"
              alt="Company Logo"
              width={200}
              height={70}
              priority
              className="h-10 xs:h-12 sm:h-14 md:h-15 w-auto max-w-[80%] sm:max-w-full object-contain dark:invert transition-all"
            />
          </div>
          {/* <CardTitle className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            Account Login
          </CardTitle>
          <CardDescription className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-1.5">
            Enter your credentials to access the ERP Portal
          </CardDescription> */}
        </CardHeader>

        <CardContent className="px-5 sm:px-8 py-4 sm:py-5">
          {errorMessage && (
            <Alert variant="destructive" className="mb-4 border-destructive/30">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Authentication Failed</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          {successMessage && (
            <Alert className="mb-4 border-emerald-500/30 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <AlertTitle>Success</AlertTitle>
              <AlertDescription>{successMessage}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
            {/* Email Address */}
            <div>
              <Label
                htmlFor="email"
                className="mb-1.5 block text-xs sm:text-sm font-medium text-gray-800 dark:text-gray-200"
              >
                Email Address or Username
              </Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-gray-400" />
                <Input
                  id="email"
                  type="text"
                  placeholder="Enter email or username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-10 sm:h-11 pl-10 rounded-xl text-xs sm:text-sm border-gray-300 dark:border-zinc-700 focus-visible:ring-gray-100"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <Label
                htmlFor="password"
                className="mb-1.5 block text-xs sm:text-sm font-medium text-gray-800 dark:text-gray-200"
              >
                Password
              </Label>

              <div className="relative">
                <Lock
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />

                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-10 sm:h-11 pl-10 pr-10 rounded-xl text-xs sm:text-sm border-gray-300 dark:border-zinc-700 focus-visible:ring-gray-100"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) =>
                    setRememberMe(Boolean(checked))
                  }
                />
                <Label htmlFor="remember" className="text-xs sm:text-sm font-normal text-gray-600 dark:text-gray-400 cursor-pointer">
                  Keep me logged in
                </Label>
              </div>

              <button
                type="button"
                className="text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="mt-3 sm:mt-4 h-10 sm:h-11 w-full rounded-xl bg-gray-500 hover:bg-gray-700 text-white font-semibold text-sm sm:text-base shadow-md transition-all"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <Spinner className="size-4" />
                  <span>Logging in...</span>
                </div>
              ) : (
                "Login"
              )}
            </Button>

            {/* Footer Links */}
            <div className="pt-2 sm:pt-3 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400 space-y-2">
              {/* <p>
                Not registered yet?{" "}
                <a
                  href="/register"
                  className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Create an account
                </a>
              </p> */}

              <div>
                {/* <a
                  href="/privacy-policy"
                  className="inline-block text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 underline"
                >
                  Privacy Policy
                </a> */}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
