"use client";

import { lazy, Suspense, useEffect } from "react";

import { ValyuMark } from "@/components/icons/agents";
import { startSignIn, useAuth } from "@/lib/auth/client";

const AVATAR = "ml-0.5 flex size-8 items-center justify-center rounded-full bg-ink text-[13px] font-semibold text-space";

// Only signed-in visitors open the account menu, so its popover loads once someone is signed in.
const AccountMenu = lazy(() => import("@/components/auth/account-menu").then((mod) => ({ default: mod.AccountMenu })));

export function AuthButton() {
  const { user, loaded, load } = useAuth();
  useEffect(() => {
    void load();
  }, [load]);

  if (!loaded) return <div className="h-8 w-[92px]" aria-hidden />;

  if (!user) {
    return (
      <button
        type="button"
        onClick={() => void startSignIn()}
        className="ml-0.5 press flex h-8 items-center gap-2 whitespace-nowrap rounded-full bg-ink px-3.5 text-[13px] font-medium text-space transition-[transform,background-color] hover:bg-white active:scale-[0.98]"
      >
        <ValyuMark className="size-3" />
        Sign in
      </button>
    );
  }

  const initial = (user.name ?? user.email).slice(0, 1).toUpperCase();
  return (
    <Suspense
      fallback={
        <span className={AVATAR} aria-hidden>
          {initial}
        </span>
      }
    >
      <AccountMenu user={user} initial={initial} className={AVATAR} />
    </Suspense>
  );
}
