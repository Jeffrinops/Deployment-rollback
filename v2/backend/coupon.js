const COUPONS = {
  FOOD10: { discountPercent: 10 }
};

function validateCoupon(code, subtotal) {
  const normalizedCode = typeof code === "string" ? code.trim().toUpperCase() : "";
  const amount = Number(subtotal);

  if (!Number.isFinite(amount) || amount < 0) {
    return { valid: false, error: "Invalid subtotal" };
  }

  const coupon = COUPONS[normalizedCode];
  if (!coupon) {
    return { valid: false, error: "Invalid coupon code" };
  }

  const discount = Math.round(amount * coupon.discountPercent / 100);
  return {
    valid: true,
    code: normalizedCode,
    discountPercent: coupon.discountPercent,
    discount,
    finalAmount: amount - discount
  };
}

module.exports = { validateCoupon };
