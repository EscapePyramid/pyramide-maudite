"use client"

import { QRCodeCanvas } from "qrcode.react"

interface QrCodeProps {
  data: string
  size?: number
  className?: string
  alt?: string
}

export default function QrCode({ data, size = 240, className, alt = "QR code" }: QrCodeProps) {
  return <QRCodeCanvas value={data} size={size} className={className} aria-label={alt} />
}


