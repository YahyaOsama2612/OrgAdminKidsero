import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "@/hooks/useLogin";
import { APP_NAME } from "@/config/api";
import { useT } from "@/store/useLangStore";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const t = useT();

  const { mutate, isPending } = useLogin();

  const handleLogin = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    mutate(data, {
      onSuccess: () => {
        // The store update and toast are already handled inside useLogin
        navigate("/", { replace: true });
      },
    });
  };

  return (
    <div className="flex h-screen w-full flex-col md:flex-row font-sans">
      {/* --- Left: brand panel --- */}
      <div className="relative hidden h-full w-1/2 md:block overflow-hidden bg-[#1D4E89]">
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#29A8E0]/30 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#F5C518]/20 blur-3xl" />
        <div className="relative flex h-full items-center justify-center p-12 lg:p-20">
          <div className="max-w-md text-white text-center">
            {/* Kidsero Logo */}
            <img
              src="/kidsero-logo.jpg"
              alt="Kidsero Logo"
              className="mx-auto mb-8 w-48 h-48 object-contain rounded-3xl shadow-2xl bg-white/10 p-2"
            />
            <h1 className="text-5xl font-black tracking-tighter">
              {t("WELCOME TO KIDSERO")}
            </h1>
            <p className="mt-4 text-xl font-medium opacity-90">
              {t("Safe school rides, managed in one place")}
            </p>
          </div>
        </div>
      </div>

      {/* --- Right: form --- */}
      <div className="relative flex flex-1 flex-col items-center justify-center bg-white p-8">
        <div className="w-full max-w-md space-y-10">
          <div className="text-center">
            {/* Kidsero Logo — visible on mobile, hidden on desktop (desktop shows left panel) */}
            <img
              src="/kidsero-logo.jpg"
              alt="Kidsero"
              className="mx-auto mb-4 w-28 h-28 object-contain md:hidden"
            />
            <h2 className="text-5xl font-black text-primary tracking-tight">
              Kidsero
            </h2>
            <p className="mt-6 text-2xl font-bold text-gray-800">
              {t("Sign in to the {{app}} panel", { app: t(APP_NAME) })}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-600 font-semibold">
                {t("Your Email")}
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder={t("Enter your email")}
                required
                autoFocus
                className="h-14 border-gray-200 focus-visible:ring-primary"
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-600 font-semibold">
                {t("Password")}
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  className="h-14 border-gray-200 pe-12 focus-visible:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 end-4 flex items-center text-gray-400 hover:text-gray-600"
                  aria-label={t(showPassword ? "Hide password" : "Show password")}
                >
                  {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="h-14 w-full bg-primary text-lg font-bold text-primary-foreground hover:bg-primary/80 shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
            >
              {t(isPending ? "Signing in..." : "Sign in")}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
