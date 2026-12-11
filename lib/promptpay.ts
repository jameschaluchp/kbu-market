// Generates a standard EMVCo Thai PromptPay QR payload string for demo display.
// Uses a clearly fake demo PromptPay ID (000-000-0000) so no real transfer can occur.

function tlv(id: string, value: string): string {
  return id + String(value.length).padStart(2, "0") + value;
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export const DEMO_PROMPTPAY_ACCOUNT = "000-000-0000";

export function buildDemoPromptPayPayload(amountBaht: number): string {
  const formattedTarget = "0066000000000"; // Demo-only placeholder target
  const merchantInfo = tlv("00", "A000000677010111") + tlv("01", formattedTarget);
  const amount = Number.isFinite(amountBaht) && amountBaht > 0 ? amountBaht.toFixed(2) : "";
  const body =
    tlv("00", "01") +
    tlv("01", "12") +
    tlv("29", merchantInfo) +
    tlv("53", "764") + // THB
    (amount ? tlv("54", amount) : "") +
    tlv("58", "TH") +
    "6304";
  return body + crc16Ccitt(body);
}
