"use client";
// OWNER: Nouman - QR of the pickup code (shop can scan or type the code)
import { QRCodeSVG } from "qrcode.react";

export default function PickupQR({ code }: { code: string }) {
  return (
    <div className="rounded-3xl bg-white p-3 shadow-card">
      <QRCodeSVG value={code} size={148} fgColor="#15130F" bgColor="#FFFFFF" level="M" />
    </div>
  );
}
