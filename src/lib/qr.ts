import QRCode from "qrcode";
export const JOIN_QR_OPTIONS = {
  margin: 4,
  errorCorrectionLevel: "M" as const,
  color: { dark: "#241012", light: "#F4EAD6" },
};
export const createJoinQr = (url: string, width = 600) =>
  QRCode.toDataURL(url, { ...JOIN_QR_OPTIONS, width });
