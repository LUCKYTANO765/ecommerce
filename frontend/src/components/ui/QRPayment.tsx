import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Loader2, QrCode, ExternalLink } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useGenerateQR } from '@/hooks/usePayment';
import { formatPrice } from '@/lib/utils';

interface QRPaymentProps {
  productId?: string;
  orderId?: string;
  amount: number;
  label?: string;
  buttonVariant?: 'primary' | 'outline';
}

export function QRPayment({ productId, orderId, amount, label = 'Pagar con QR', buttonVariant = 'outline' }: QRPaymentProps) {
  const [open, setOpen] = useState(false);
  const generate = useGenerateQR();

  const openQR = async () => {
    setOpen(true);
    if (!generate.data) {
      generate.mutate({ productId, orderId });
    }
  };

  return (
    <>
      <Button variant={buttonVariant} onClick={openQR} fullWidth>
        <QrCode className="h-4 w-4" />
        {label}
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="Pago por QR" size="sm">
        <div className="flex flex-col items-center gap-4">
          {generate.isPending && (
            <div className="flex flex-col items-center gap-2 py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
              <p className="text-sm text-slate-500">Generando QR...</p>
            </div>
          )}
          {generate.isError && (
            <p className="text-sm text-red-600">No se pudo generar el QR. Intentá de nuevo.</p>
          )}
          {generate.data && (
            <>
              <div className="rounded-xl bg-white p-4 shadow">
                <QRCodeSVG value={generate.data.paymentUrl} size={240} level="H" includeMargin />
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-500">Monto a pagar</p>
                <p className="text-2xl font-bold text-primary-600">{formatPrice(amount)}</p>
              </div>
              <p className="text-xs text-slate-500 text-center">
                Escaneá el QR desde tu app de pagos para completar la compra.
              </p>
              <a
                href={generate.data.paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary-600 hover:underline"
              >
                Abrir link de pago <ExternalLink className="h-3 w-3" />
              </a>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
