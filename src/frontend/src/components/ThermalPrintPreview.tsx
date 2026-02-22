import React, { useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';
import type { Billing } from '../backend';

interface ThermalPrintPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  billing: Billing;
  customerName: string;
}

export default function ThermalPrintPreview({
  open,
  onOpenChange,
  billing,
  customerName,
}: ThermalPrintPreviewProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const grandTotal = Number(billing.totalAmount) + billing.previousBalance;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-background">
        <DialogHeader>
          <DialogTitle>Thermal Receipt Preview (58mm)</DialogTitle>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto border rounded p-4 bg-white">
          <div
            ref={printRef}
            className="thermal-receipt"
            style={{
              width: '220px',
              fontFamily: 'monospace',
              fontSize: '11px',
              lineHeight: '1.4',
              color: '#000',
              padding: '8px',
            }}
          >
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '8px', borderBottom: '1px dashed #000', paddingBottom: '8px' }}>
              <div style={{ fontSize: '14px', fontWeight: 'bold' }}>PAN SHOP ERP</div>
              <div style={{ fontSize: '10px' }}>Invoice</div>
            </div>

            {/* Date & Invoice Info */}
            <div style={{ marginBottom: '8px', fontSize: '10px' }}>
              <div>Date: {new Date(Number(billing.createdAt) / 1000000).toLocaleDateString()}</div>
              <div>Time: {new Date(Number(billing.createdAt) / 1000000).toLocaleTimeString()}</div>
            </div>

            {/* Customer Info */}
            <div style={{ marginBottom: '8px', borderBottom: '1px dashed #000', paddingBottom: '8px' }}>
              <div style={{ fontWeight: 'bold' }}>Customer:</div>
              <div>{customerName}</div>
              <div>Code: {billing.customerCode}</div>
              <div>Type: {billing.customerType === 'wholesaler' ? 'Wholesaler' : 'Retailer'}</div>
            </div>

            {/* Line Items */}
            <div style={{ marginBottom: '8px' }}>
              <div style={{ fontWeight: 'bold', borderBottom: '1px solid #000', paddingBottom: '4px', marginBottom: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Item</span>
                  <span>Amount</span>
                </div>
              </div>
              {billing.lineItems.map((item, idx) => (
                <div key={idx} style={{ marginBottom: '6px' }}>
                  <div style={{ fontWeight: 'bold' }}>{item.productName}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
                    <span>{item.quantity.toString()} × ₹{item.rate.toString()}</span>
                    <span>₹{item.totalAmount.toString()}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div style={{ borderTop: '1px dashed #000', paddingTop: '8px', marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Previous Balance:</span>
                <span>₹{billing.previousBalance.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Current Bill:</span>
                <span>₹{billing.totalAmount.toString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '12px', marginBottom: '4px' }}>
                <span>Grand Total:</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: '#16a34a' }}>
                <span>Paid:</span>
                <span>₹{billing.paidAmount.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', color: billing.pendingAmount > 0 ? '#dc2626' : '#16a34a' }}>
                <span>Pending:</span>
                <span>₹{billing.pendingAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Footer */}
            <div style={{ textAlign: 'center', borderTop: '1px dashed #000', paddingTop: '8px', fontSize: '10px' }}>
              <div>Thank you for your business!</div>
              <div style={{ marginTop: '4px' }}>Powered by Pan Shop ERP</div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </DialogFooter>

        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .thermal-receipt, .thermal-receipt * {
              visibility: visible;
            }
            .thermal-receipt {
              position: absolute;
              left: 0;
              top: 0;
              width: 58mm;
            }
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}
