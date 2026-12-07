const decimal = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("vi-VN", { notation: "compact", maximumFractionDigits: 1 });

export const formatPrice = (value: number) => decimal.format(value);
export const formatVolume = (value: number) => compact.format(value);
export const formatSigned = (value: number) => (value > 0 ? "+" : "") + decimal.format(value);
export const formatPercent = (ratio: number) => `${formatSigned(ratio * 100)}%`;
const whole = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
/** đồng thành "1.234 tỷ", "2,5 tỷ" hoặc "13,5 tr" */
export const formatMoney = (dong: number) => {
  const size = Math.abs(dong);
  if (size === 0) return "0";
  if (size < 1e9) return `${oneDecimal.format(dong / 1e6)} tr`;
  return `${(size < 1e10 ? oneDecimal : whole).format(dong / 1e9)} tỷ`;
};
export const formatSignedMoney = (dong: number) => (dong > 0 ? "+" : "") + formatMoney(dong);
/** 2026-12-07 thành 07/12/2026 */
export const formatDate = (isoDate: string) => isoDate.split("-").reverse().join("/");

// quy ước bảng giá Việt Nam: xanh tăng, đỏ giảm, vàng đứng giá
export const priceDirection = (ratio: number) => (ratio > 0.00005 ? "up" : ratio < -0.00005 ? "down" : "flat");
