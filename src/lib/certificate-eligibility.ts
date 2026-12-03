export function hasPaidFullFee(totalBilling: number, installments: readonly { paidAmount: number }[]): boolean {
  if (!Number.isFinite(totalBilling) || totalBilling <= 0 || !Array.isArray(installments)) return false;
  let paid = 0;
  for (const installment of installments) {
    if (!Number.isFinite(installment.paidAmount) || installment.paidAmount < 0) return false;
    paid += installment.paidAmount;
  }
  return paid >= totalBilling;
}
