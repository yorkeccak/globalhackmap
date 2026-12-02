"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";

import { useAccess } from "@/stores/access";

// The dialog only opens when a feature needs an account, so Base UI's dialog stays out of every page's first load.
const SignInDialog = dynamic(() => import("@/components/auth/sign-in-dialog").then((mod) => mod.SignInDialog), { ssr: false });

/** The sign-in prompt, mounted once for the whole site. Features that need an account open it through useAccess. */
export function SignInPrompt() {
  // The free allowance lives in localStorage; load it after hydration so server and client HTML agree.
  useEffect(() => {
    void useAccess.persist.rehydrate();
  }, []);

  return <SignInDialog />;
}
