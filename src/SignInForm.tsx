"use client";
import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";

export function SignInForm() {
  const { signIn } = useAuthActions();
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="w-full font-mono">
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitting(true);
          const formData = new FormData(e.target as HTMLFormElement);
          formData.set("flow", flow);
          void signIn("password", formData).catch((error) => {
            let toastTitle = "";
            if (error.message.includes("Invalid password")) {
              toastTitle = "ACCESS DENIED: Invalid credentials.";
            } else {
              toastTitle =
                flow === "signIn"
                  ? "ERROR: Authentication failed."
                  : "ERROR: Registration failed.";
            }
            toast.error(toastTitle);
            setSubmitting(false);
          });
        }}
      >
        <div className="space-y-4">
          <div className="group relative">
            <input
              className="w-full bg-transparent border-b border-[var(--border-subtle)] py-3 px-0 text-[var(--text-stark)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--text-stark)] transition-colors"
              type="email"
              name="email"
              placeholder="ENTER_EMAIL"
              required
            />
            <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-[var(--text-stark)] transition-all duration-300 group-focus-within:w-full" />
          </div>
          <div className="group relative">
            <input
              className="w-full bg-transparent border-b border-[var(--border-subtle)] py-3 px-0 text-[var(--text-stark)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--text-stark)] transition-colors"
              type="password"
              name="password"
              placeholder="ENTER_PASSWORD"
              required
            />
            <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-[var(--text-stark)] transition-all duration-300 group-focus-within:w-full" />
          </div>
        </div>

        <button
          className="mt-8 w-full bg-[var(--text-stark)] text-[var(--bg-void)] py-3 font-bold tracking-widest uppercase hover:bg-transparent hover:text-[var(--text-stark)] hover:border hover:border-[var(--text-stark)] transition-all duration-300 flex items-center justify-center gap-2 group"
          type="submit"
          disabled={submitting}
        >
          {flow === "signIn" ? "INITIATE_SESSION" : "REGISTER_USER"}
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>

        <div className="text-center text-xs text-[var(--text-muted)] mt-6 tracking-wider">
          <span>
            {flow === "signIn"
              ? "NO_ACCOUNT? "
              : "HAS_ACCOUNT? "}
          </span>
          <button
            type="button"
            className="text-[var(--text-stark)] hover:underline font-bold cursor-pointer uppercase"
            onClick={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}
          >
            {flow === "signIn" ? "CREATE_ID" : "LOGIN"}
          </button>
        </div>
      </form>

      <div className="flex items-center justify-center my-6 opacity-30">
        <hr className="grow border-[var(--border-subtle)]" />
        <span className="mx-4 text-[var(--text-muted)] text-[10px] uppercase tracking-widest">OR</span>
        <hr className="grow border-[var(--border-subtle)]" />
      </div>

      <button
        className="w-full border border-[var(--border-subtle)] text-[var(--text-muted)] py-3 text-xs tracking-widest uppercase hover:border-[var(--text-stark)] hover:text-[var(--text-stark)] transition-all duration-300"
        onClick={() => void signIn("anonymous")}
      >
        GUEST_ACCESS
      </button>
    </div>
  );
}
