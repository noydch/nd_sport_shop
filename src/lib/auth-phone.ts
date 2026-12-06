export function normalizeLaosPhone(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('020')) digits = `85620${digits.slice(3)}`;
  else if (digits.startsWith('20')) digits = `85620${digits.slice(2)}`;
  else if (!digits.startsWith('856') && digits.length === 8) digits = `85620${digits}`;
  return digits;
}

// Supabase Phone Login can be disabled while the app verifies phone OTPs itself.
// Use a confirmed internal email identity for password sessions; no email is sent.
export function phoneAuthEmail(value: string): string {
  return `phone-${normalizeLaosPhone(value)}@otp.ndsport.invalid`;
}
