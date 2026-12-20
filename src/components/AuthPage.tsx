import { useState } from "react";
import { motion } from "motion/react";
import { IconBrandGoogle, IconLoader2 } from "@tabler/icons-react";
import { useAuth } from "../contexts/AuthContext";
import { LogoMark } from "./LogoMark";
import { Button } from "./Button";

type Mode = "signin" | "signup" | "reset";

function parseFirebaseError(code: string): string {
  const map: Record<string, string> = {
    "auth/invalid-credential": "Invalid email or password.",
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Incorrect password.",
    "auth/email-already-in-use": "An account already exists with this email.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/popup-closed-by-user": "",
  };
  return map[code] ?? "Something went wrong. Please try again.";
}

export function AuthPage() {
  const { signIn, signUp, signInGoogle, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const clear = () => {
    setError("");
    setInfo("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clear();
    setLoading(true);
    try {
      if (mode === "reset") {
        await resetPassword(email);
        setInfo("Reset link sent — check your inbox.");
      } else if (mode === "signup") {
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? "";
      const msg = parseFirebaseError(code);
      if (msg) setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    clear();
    setLoading(true);
    try {
      await signInGoogle();
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? "";
      const msg = parseFirebaseError(code);
      if (msg) setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
        }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="glass-gloss relative w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              background: "var(--glass-bg-strong)",
              border: "1.5px solid var(--glass-border)",
              boxShadow: "var(--glass-shadow-md), 0 0 24px var(--color-accent-glow)",
            }}
          >
            <LogoMark size={40} />
          </div>
          <p
            className="mt-4 text-lg font-bold tracking-tight"
            style={{ color: "var(--color-text-primary)" }}
          >
            My Finances
          </p>
          <p
            className="text-sm mt-0.5 font-medium"
            style={{ color: "var(--color-text-muted)" }}
          >
            {mode === "signin"
              ? "Sign in to your account"
              : mode === "signup"
                ? "Create a new account"
                : "Reset your password"}
          </p>
        </div>

        {/* Form card */}
        <div
          className="glass-strong rounded-2xl p-6"
          style={{ boxShadow: "var(--glass-shadow-lg)" }}
        >
          {mode !== "reset" && (
            <>
              <Button
                onClick={handleGoogle}
                disabled={loading}
                className="w-full !py-2.5"
              >
                <IconBrandGoogle size={16} />
                Continue with Google
              </Button>

              <div className="flex items-center gap-3 my-5">
                <div
                  className="flex-1 h-px"
                  style={{ background: "var(--glass-border)" }}
                />
                <span
                  className="text-xs font-semibold"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  or
                </span>
                <div
                  className="flex-1 h-px"
                  style={{ background: "var(--glass-border)" }}
                />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label
                className="text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: "var(--color-text-muted)" }}
              >
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="input-aero"
              />
            </div>

            {mode !== "reset" && (
              <div className="flex flex-col gap-1.5">
                <label
                  className="text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  className="input-aero"
                />
              </div>
            )}

            {error && (
              <p
                className="text-xs font-medium px-3 py-2.5 rounded-xl"
                style={{
                  background: "var(--color-expense-light)",
                  color: "var(--color-expense)",
                  border: "1px solid var(--color-expense-mid)",
                  opacity: 0.9,
                }}
              >
                {error}
              </p>
            )}
            {info && (
              <p
                className="text-xs font-medium px-3 py-2.5 rounded-xl"
                style={{
                  background: "var(--color-income-light)",
                  color: "var(--color-income)",
                  border: "1px solid var(--color-income-mid)",
                  opacity: 0.9,
                }}
              >
                {info}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="w-full !py-2.5 mt-1"
            >
              {loading && <IconLoader2 size={14} className="animate-spin" />}
              {mode === "signin"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : "Send reset link"}
            </Button>
          </form>
        </div>

        {/* Footer links */}
        <div className="mt-5 text-center flex flex-col gap-2">
          {mode === "signin" && (
            <>
              <button
                onClick={() => {
                  setMode("signup");
                  clear();
                }}
                className="text-xs bg-transparent border-none cursor-pointer font-medium transition-colors"
                style={{ color: "var(--color-text-muted)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "var(--color-accent)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "var(--color-text-muted)")
                }
              >
                Don't have an account?{" "}
                <span style={{ color: "var(--color-accent)" }}>Create one</span>
              </button>
              <button
                onClick={() => {
                  setMode("reset");
                  clear();
                }}
                className="text-xs bg-transparent border-none cursor-pointer font-medium transition-colors"
                style={{ color: "var(--color-text-muted)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "var(--color-text-secondary)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "var(--color-text-muted)")
                }
              >
                Forgot password?
              </button>
            </>
          )}
          {(mode === "signup" || mode === "reset") && (
            <button
              onClick={() => {
                setMode("signin");
                clear();
              }}
              className="text-xs bg-transparent border-none cursor-pointer font-medium transition-colors"
              style={{ color: "var(--color-text-muted)" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = "var(--color-accent)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "var(--color-text-muted)")
              }
            >
              Already have an account?{" "}
              <span style={{ color: "var(--color-accent)" }}>Sign in</span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
