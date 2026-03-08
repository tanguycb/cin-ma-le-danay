import { useEffect, useRef, useState } from "react";

// Loads qrcode.js from CDN and renders a QR code onto a canvas
declare global {
  interface Window {
    QRCode: {
      toCanvas: (
        canvas: HTMLCanvasElement,
        text: string,
        options: {
          width: number;
          margin: number;
          color: { dark: string; light: string };
        },
        callback: (error: Error | null) => void,
      ) => void;
    };
  }
}

const QR_CDN_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";

let scriptLoadPromise: Promise<void> | null = null;

function loadQRLibrary(): Promise<void> {
  if (scriptLoadPromise) return scriptLoadPromise;
  if (typeof window !== "undefined" && window.QRCode) {
    scriptLoadPromise = Promise.resolve();
    return scriptLoadPromise;
  }
  scriptLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = QR_CDN_URL;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load QR library"));
    document.head.appendChild(script);
  });
  return scriptLoadPromise;
}

interface QRCodeProps {
  value: string;
  size?: number;
  /** Background color (hex) */
  bgColor?: string;
  /** Foreground color (hex) */
  fgColor?: string;
  className?: string;
}

export function QRCodeCanvas({
  value,
  size = 160,
  bgColor = "#ffffff",
  fgColor = "#000000",
  className,
}: QRCodeProps) {
  const divRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const container = divRef.current;
    if (!container) return;

    let cancelled = false;

    loadQRLibrary()
      .then(() => {
        if (cancelled || !container) return;
        // Clear previous QR code
        container.innerHTML = "";
        // qrcodejs uses new QRCode(el, options) pattern
        // biome-ignore lint: dynamic CDN library
        const QRCodeClass = (window as any).QRCode;
        if (!QRCodeClass) {
          setError(true);
          return;
        }
        // eslint-disable-next-line no-new
        new QRCodeClass(container, {
          text: value,
          width: size,
          height: size,
          colorDark: fgColor,
          colorLight: bgColor,
          correctLevel: QRCodeClass.CorrectLevel?.M ?? 1,
        });
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [value, size, bgColor, fgColor]);

  if (error) {
    // Fallback: show the value as text in a bordered box
    return (
      <div
        className={`flex items-center justify-center border-2 border-gray-300 bg-white text-gray-700 text-xs font-mono break-all p-2 ${className ?? ""}`}
        style={{ width: size, height: size }}
      >
        {value}
      </div>
    );
  }

  return (
    <div
      ref={divRef}
      className={className}
      style={{ width: size, height: size, lineHeight: 0 }}
    />
  );
}
