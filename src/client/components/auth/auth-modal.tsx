import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/use-auth";
import type { UserRole } from "../../types";
import { Shield, KeyRound, Mail, User, CheckCircle2, AlertCircle, X } from "lucide-react";

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("landlord");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [landlordRequested, setLandlordRequested] = useState(false);

  useEffect(() => {
    if (isAuthModalOpen) {
      setEmail("");
      setPassword("");
      setFullName("");
      setError(null);
      setLandlordRequested(false);
    }
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        try {
          await register(email, password, fullName, role);
          if (role === "landlord") {
            setLandlordRequested(true);
          }
        } catch (regErr: unknown) {
          const regMsg = regErr instanceof Error ? regErr.message : "";
          if (
            regMsg.includes("already been registered") ||
            regMsg.includes("TENANT_ALREADY_REGISTERED") ||
            regMsg.includes("Unable to register")
          ) {
            // Direct Sign-In fallback: Landlord/Owner provisioned credentials sign in seamlessly without registration
            await login(email, password);
            return;
          }
          throw regErr;
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      if (
        msg.includes("already been registered by your property manager") ||
        msg.includes("TENANT_ALREADY_REGISTERED")
      ) {
        setMode("login");
        setError("Your tenant account is already active! Please sign in directly with your email and password (default: Password123!).");
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    setEmail(demoEmail);
    setPassword(demoPassword);
    setMode("login");
    setSubmitting(true);
    try {
      await login(demoEmail, demoPassword);
      closeAuthModal();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl border border-border/80 bg-card p-6 shadow-2xl max-h-[94vh] overflow-y-auto">
        <button
          onClick={closeAuthModal}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {mode === "login" ? "Sign In to Nestara AI" : "Create an Account"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Intelligent Property & Rental Management
            </p>
          </div>
        </div>

        {landlordRequested ? (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">Request Sent to Superadmin</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your account has been created with <strong>Tenant</strong> access for now. Your request for <strong>Landlord</strong> permissions has been sent to the Superadmin for approval.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLandlordRequested(false);
                closeAuthModal();
              }}
              className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Got it
            </button>
          </div>
        ) : (
        <>
        {/* Mode Switcher Tabs */}
        <div className="flex rounded-xl bg-muted/60 p-1 mb-5">
          <button
            type="button"
            onClick={() => { setMode("login"); setError(null); }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              mode === "login"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode("register"); setError(null); }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              mode === "register"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-destructive/10 p-3 text-xs font-medium text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {mode === "register" && (
          <div className="mb-3 rounded-xl border border-primary/20 bg-primary/5 p-2.5 text-[11px] text-primary">
            💡 <b>Are you a resident tenant?</b> If your landlord has registered your email, your account is already active. You do not need to create an account—simply switch to <b>Sign In</b>.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jane Doe"
                    className="w-full rounded-xl border border-input bg-background/50 pl-9 pr-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Account Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("landlord")}
                    className={`rounded-xl border p-2.5 text-left text-xs font-medium transition-all ${
                      role === "landlord"
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    🏢 Landlord / Manager
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("tenant")}
                    className={`rounded-xl border p-2.5 text-left text-xs font-medium transition-all ${
                      role === "tenant"
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    🔑 Prospective / Tenant
                  </button>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-input bg-background/50 pl-9 pr-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              Password {mode === "register" && "(min 8 characters)"}
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="password"
                required
                minLength={mode === "register" ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-input bg-background/50 pl-9 pr-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-md hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {submitting ? (
              "Authenticating…"
            ) : mode === "login" ? (
              <>Sign In</>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" /> Create Account
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Access Helper */}
        {mode === "login" && (
          <div className="mt-4 pt-3 border-t border-border/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                1-Click Demo Personas
              </p>
              <span className="text-[10px] text-muted-foreground/80">Auto Sign-In</span>
            </div>

            {/* Management & Admin */}
            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Operations</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickLogin("demo@nestara.ai", "Password123!")}
                  className="rounded-xl border border-primary/40 bg-primary/5 p-2 text-left hover:bg-primary/10 transition-colors disabled:opacity-50"
                >
                  <div className="text-[11px] font-bold text-primary flex items-center gap-1">
                    🏢 Landlord / Manager
                  </div>
                  <div className="text-[10px] text-muted-foreground">Portfolio, Ledger & Blockchain</div>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickLogin("admin@nestara.ai", "Admin123!")}
                  className="rounded-xl border border-destructive/40 bg-destructive/5 p-2 text-left hover:bg-destructive/10 transition-colors disabled:opacity-50"
                >
                  <div className="text-[11px] font-bold text-destructive flex items-center gap-1">
                    🛡️ Super Admin
                  </div>
                  <div className="text-[10px] text-muted-foreground">Audit Trail & System Controls</div>
                </button>
              </div>
            </div>

            {/* Tenant Personas across scenarios */}
            <div className="space-y-1 pt-1">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Tenant Scenarios (Different Levels)</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickLogin("tenant1@nestara.ai", "Password123!")}
                  className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-2 text-left hover:bg-emerald-500/10 transition-colors disabled:opacity-50"
                >
                  <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    Aarav Sharma
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate">Active Lease · ₹1.85L · Blockchain OK</div>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickLogin("rohan.verma@gmail.com", "Password123!")}
                  className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-2 text-left hover:bg-amber-500/10 transition-colors disabled:opacity-50"
                >
                  <div className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                    Rohan Verma
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate">Active Lease · Overdue + ₹500 Fee</div>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickLogin("ananya.iyer@gmail.com", "Password123!")}
                  className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-2 text-left hover:bg-sky-500/10 transition-colors disabled:opacity-50"
                >
                  <div className="text-[11px] font-bold text-sky-600 dark:text-sky-400">
                    Ananya Iyer
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate">Upcoming Lease · Nov 15 Start</div>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickLogin("priya.patel@gmail.com", "Password123!")}
                  className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-2 text-left hover:bg-indigo-500/10 transition-colors disabled:opacity-50"
                >
                  <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                    Priya Patel
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate">Applicant · NO Lease Yet · Pending</div>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickLogin("vikram.malhotra@gmail.com", "Password123!")}
                  className="col-span-2 rounded-xl border border-purple-500/30 bg-purple-500/5 p-2 text-left hover:bg-purple-500/10 transition-colors disabled:opacity-50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400">
                      Vikram Malhotra
                    </span>
                    <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-600 dark:text-purple-300">
                      High RTI Risk (92%)
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate">Income ₹38,000 vs Rent ₹35,000 · Rent Burden Alert</div>
                </button>
              </div>
            </div>
          </div>
        )}
        </>
        )}
      </div>
    </div>
  );
}
