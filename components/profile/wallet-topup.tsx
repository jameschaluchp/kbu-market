"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus, QrCode, X } from "lucide-react";
import qrcode from "qrcode-generator";
import { ICON_STROKE } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { baht, coins } from "@/lib/catalog";
import { buildDemoPromptPayPayload, DEMO_PROMPTPAY_ACCOUNT } from "@/lib/promptpay";

const PRESETS = [100, 500, 1000, 2000] as const;
const MIN_AMOUNT = 1;
const MAX_AMOUNT = 100_000;

function PromptPayQrSvg({ amount }: { amount: number }) {
  const { viewSize, marks } = useMemo(() => {
    const code = qrcode(0, "M");
    code.addData(buildDemoPromptPayPayload(amount));
    code.make();
    const size = code.getModuleCount();
    const quietZone = 3;
    const paths: string[] = [];
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (code.isDark(row, col)) paths.push(`M${col} ${row}h1v1h-1z`);
      }
    }
    return { viewSize: size + quietZone * 2, marks: paths.join("") };
  }, [amount]);

  return (
    <svg
      width={168}
      height={168}
      viewBox={`-3 -3 ${viewSize} ${viewSize}`}
      role="img"
      aria-label={`Demo PromptPay QR code for ${baht(amount)}`}
      shapeRendering="crispEdges"
      className="mx-auto block h-auto max-w-full rounded-md bg-white"
    >
      <rect x={-3} y={-3} width={viewSize} height={viewSize} fill="#ffffff" />
      <path d={marks} fill="#113566" />
    </svg>
  );
}

export function WalletTopUp() {
  const router = useRouter();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [amountInput, setAmountInput] = useState("500");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean }>();

  const parsed = Number(amountInput);
  const isValid = Number.isSafeInteger(parsed) && parsed >= MIN_AMOUNT && parsed <= MAX_AMOUNT;
  const qrAmount = isValid ? parsed : 0;

  async function confirmTopUp() {
    if (!isValid || pending) return;
    setPending(true);
    setStatus(undefined);
    try {
      const response = await fetch("/api/wallet/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: parsed }),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus({ text: result.error ?? "Could not top up coins.", error: true });
        return;
      }
      setStatus({ text: t.wallet.topUpSuccess(coins(result.added)) });
      router.refresh();
    } catch {
      setStatus({ text: "Connection interrupted. Try again.", error: true });
    } finally {
      setPending(false);
    }
  }

  if (!open) {
    return (
      <div className="mt-4">
        <Button
          type="button"
          variant="soft"
          onClick={() => {
            setStatus(undefined);
            setOpen(true);
          }}
          className="min-h-9 rounded-full bg-white px-3.5 text-xs font-semibold text-primary shadow-xs hover:bg-white/90"
        >
          <Plus size={15} strokeWidth={ICON_STROKE} aria-hidden />
          <QrCode size={15} strokeWidth={ICON_STROKE} aria-hidden />
          {t.wallet.topUpButton}
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-3 rounded-xl bg-white p-4 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <QrCode size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
            {t.wallet.topUpTitle}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{t.wallet.topUpSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close PromptPay top-up"
          className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X size={16} strokeWidth={ICON_STROKE} aria-hidden />
        </button>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-medium text-foreground">
          {t.wallet.topUpAmountLabel}
          <input
            type="number"
            inputMode="numeric"
            min={MIN_AMOUNT}
            max={MAX_AMOUNT}
            step={1}
            value={amountInput}
            onChange={event => {
              setAmountInput(event.target.value);
              setStatus(undefined);
            }}
            placeholder="500"
            className="mt-1 tabular-nums"
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map(preset => {
            const selected = isValid && parsed === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAmountInput(String(preset));
                  setStatus(undefined);
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                  selected
                    ? "bg-primary text-white"
                    : "bg-muted text-foreground hover:bg-border/70"
                }`}
              >
                +{baht(preset)}
              </button>
            );
          })}
        </div>
      </div>

      {isValid ? (
        <div className="rounded-xl bg-[#f4f7fb] p-3 text-center">
          <div className="mb-2 flex items-center justify-center gap-2 text-xs font-bold tracking-wide text-[#113566]">
            <span>PROMPTPAY</span>
            <span className="font-normal text-muted-foreground">· KBU Market Demo</span>
          </div>
          <PromptPayQrSvg amount={qrAmount} />
          <p className="mt-2 text-base font-bold text-foreground tabular-nums">
            {baht(qrAmount)}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              = {coins(qrAmount)} {t.wallet.coinsUnit}
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Demo ID: {DEMO_PROMPTPAY_ACCOUNT}
          </p>
        </div>
      ) : (
        <p className="rounded-xl bg-muted/60 px-3 py-4 text-center text-xs text-muted-foreground">
          {t.wallet.topUpAmountHint}
        </p>
      )}

      <p className="text-[11px] text-muted-foreground">{t.wallet.topUpDemoDisclaimer}</p>

      <Button type="button" onClick={confirmTopUp} disabled={pending || !isValid} className="w-full">
        <CheckCircle2 size={16} strokeWidth={ICON_STROKE} aria-hidden />
        {pending
          ? t.wallet.topUpProcessing
          : t.wallet.topUpConfirm(isValid ? coins(parsed) : "0")}
      </Button>

      {status && (
        <p
          role={status.error ? "alert" : "status"}
          className={`text-xs font-medium ${status.error ? "text-destructive" : "text-primary"}`}
        >
          {status.text}
        </p>
      )}
    </div>
  );
}
