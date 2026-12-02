"use client";

import { SignOut } from "@phosphor-icons/react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { type ValyuUser, useAuth } from "@/lib/auth/client";
import { VALYU_PLANS_URL } from "@/lib/site";

/** The signed-in account button and its menu. `className` styles the button. */
export function AccountMenu({ user, initial, className }: { user: ValyuUser; initial: string; className: string }) {
  const signOut = useAuth((s) => s.signOut);
  return (
    <Popover>
      <PopoverTrigger className={className} aria-label="Account">
        {initial}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 rounded-[14px] border-0 bg-surface p-4 ring-1 ring-hairline-2 elevated">
        <p className="truncate text-[14px] font-medium text-ink">{user.name ?? user.email}</p>
        <p className="truncate text-[12.5px] text-ink-3">{user.email}</p>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-3">
          AI answers and stack checks you run here use your own Valyu credits. New accounts start with free credits.
        </p>
        <div className="mt-4 flex gap-2">
          <a
            href={VALYU_PLANS_URL}
            target="_blank"
            rel="noreferrer"
            className="flex-1 rounded-full bg-ink px-3 py-2 text-center text-[13px] font-medium text-space"
          >
            Plans and credits
          </a>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] text-ink-3 ring-1 ring-hairline-2 hover:text-ink"
          >
            <SignOut className="size-3.5" /> Sign out
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
