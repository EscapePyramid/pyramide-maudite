"use client"

import Image from "next/image"

interface QrCodeProps {
  data: string
  size?: number
  className?: string
  alt?: string
}

export default function QrCode({ data, size = 240, className, alt = "QR code" }: QrCodeProps) {
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={className}
      aria-label={alt}
    />
  )
}


