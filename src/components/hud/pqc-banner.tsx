"use client";

import { CaretDown, CaretUp, Check, Copy, X } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { pqcMigrationPrompt } from "@/lib/deeplinks";
import { event } from "@/lib/events";

const DISMISS_KEY = "ghm:pqc-banner-dismissed:v1";
const PROMPT = pqcMigrationPrompt();

const dismissListeners = new Set<() => void>();
let sessionDismissed = false;

function subscribeDismissed(onStoreChange: () => void): () => void {
  dismissListeners.add(onStoreChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === DISMISS_KEY || e.key === null) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    dismissListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getDismissedSnapshot(): boolean {
  if (sessionDismissed) return true;
  try {
    return window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function getServerDismissedSnapshot(): boolean {
  return false;
}

function persistDismiss() {
  sessionDismissed = true;
  try {
    window.localStorage.setItem(DISMISS_KEY, "1");
  } catch {
    // Private browsing or blocked storage: sessionDismissed still hides the banner for this session.
  }
  for (const listener of dismissListeners) listener();
}

async function writeClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy when clipboard API is unavailable or blocked.
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Slim, dismissible site-wide advisory strip for post-quantum cryptography migration.
 * Gives engineers a one-click local audit prompt and an inline preview so nothing is copied blind.
 */
export function PqcBanner({ inner = "" }: { inner?: string }) {
  const dismissed = useSyncExternalStore(subscribeDismissed, getDismissedSnapshot, getServerDismissedSnapshot);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  const previewId = useId();

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setPreviewOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [previewOpen]);

  if (dismissed) return null;

  const handleCopy = async () => {
    const ok = await writeClipboard(PROMPT);
    if (!ok) {
      setPreviewOpen(true);
      toast("Clipboard blocked. Select the prompt in the preview below.");
      return;
    }
    setCopied(true);
    event("PQC Banner", { action: "copy" });
    toast("Post-quantum migration prompt copied. Paste it into Claude Code, Cursor, Codex, or any assistant.");
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDismiss = () => {
    setPreviewOpen(false);
    event("PQC Banner", { action: "dismiss" });
    persistDismiss();
  };

  const togglePreview = () => {
    setPreviewOpen((open) => {
      const next = !open;
      if (next) event("PQC Banner", { action: "preview" });
      return next;
    });
  };

  return (
    <div role="region" aria-label="Post-quantum cryptography advisory" className="pointer-events-auto bg-confirmed">
      <div
        className={`${inner} pb-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(0.5rem,env(safe-area-inset-top))] sm:pl-[max(1.25rem,env(safe-area-inset-left))] sm:pr-[max(1.25rem,env(safe-area-inset-right))]`}
      >
        <div className="flex flex-col gap-2 sm:min-h-8 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-2 sm:items-center sm:gap-2.5">
            <span className="mt-[2px] inline-flex shrink-0 items-center gap-1.5 sm:mt-0 rounded-full bg-space px-2 py-0.5">
              <span className="size-[7px] rounded-full bg-confirmed animate-pulse motion-reduce:animate-none" aria-hidden />
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-confirmed">NSA Advisory</span>
            </span>
            <p className="min-w-0 flex-1 text-[13px] leading-snug sm:truncate text-space/80">
              <span className="sm:hidden">
                <strong className="font-semibold text-space">Move to post-quantum crypto now.</strong>
              </span>
              <span className="hidden sm:inline">
                <strong className="font-semibold text-space">Move to post-quantum crypto now.</strong> NSA flags 256-bit elliptic curves after AI labs disclosed
                new findings.
              </span>
            </p>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss post-quantum advisory"
              className="press -mr-1 -mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full transition-colors sm:hidden text-space/70 hover:bg-space/10 hover:text-space"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="press inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold transition-opacity hover:opacity-90 sm:order-2 bg-space text-ink"
            >
              {copied ? <Check className="size-3.5" weight="bold" aria-hidden /> : <Copy className="size-3.5" weight="bold" aria-hidden />}
              <span>{copied ? "Copied" : "Copy audit prompt"}</span>
            </button>

            <button
              type="button"
              aria-expanded={previewOpen}
              aria-controls={previewId}
              onClick={togglePreview}
              className="press inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[12px] transition-colors sm:order-1 text-space/75 hover:bg-space/10 hover:text-space"
            >
              <span>{previewOpen ? "Hide" : "Preview"}</span>
              {previewOpen ? <CaretUp className="size-3.5" aria-hidden /> : <CaretDown className="size-3.5" aria-hidden />}
            </button>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss post-quantum advisory"
              className="press hidden size-7 items-center justify-center rounded-full transition-colors sm:order-3 sm:inline-flex text-space/70 hover:bg-space/10 hover:text-space"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        </div>

        {previewOpen ? (
          <div id={previewId} className="mt-2.5 rounded-[16px] bg-space/90 p-3.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-4">
                Paste into Claude Code, Codex or Cursor. Uses Valyu free credits.
              </p>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="press inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12px] text-ink-2 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)] transition-colors hover:bg-white/[0.05] hover:text-ink"
              >
                {copied ? <Check className="size-3.5 text-safe" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                <span>{copied ? "Copied" : "Copy prompt"}</span>
              </button>
            </div>
            <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-ink-2 scrollbar-thin">{PROMPT}</pre>
          </div>
        ) : null}
      </div>
    </div>
  );
}
