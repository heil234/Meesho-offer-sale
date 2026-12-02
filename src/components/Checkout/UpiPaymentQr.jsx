import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function UpiPaymentQr({ value }) {
  const [image, setImage] = useState('');

  useEffect(() => {
    let active = true;
    setImage('');
    QRCode.toDataURL(value, { width: 220, margin: 2, errorCorrectionLevel: 'M' })
      .then((dataUrl) => {
        if (active) setImage(dataUrl);
      })
      .catch(() => {
        if (active) setImage('');
      });
    return () => { active = false; };
  }, [value]);

  if (!image) return <p className="text-xs text-ink-subtle">Preparing UPI QR…</p>;

  return <img src={image} alt="Scan this UPI payment QR with a phone" width="220" height="220" className="mx-auto h-44 w-44 rounded-lg bg-white p-2 sm:h-52 sm:w-52" />;
}
