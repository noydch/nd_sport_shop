'use client';

import React, { useRef, useState } from 'react';
import { Order } from '@/types';
import { X, FileDown, Image as ImageIcon, Loader2 } from 'lucide-react';

interface OrderBillModalProps {
  order: Order | null;
  onClose: () => void;
}

const PLUS_SIZES = new Set(['3XL', '4XL', '5XL', '++']);

export const OrderBillModal: React.FC<OrderBillModalProps> = ({ order, onClose }) => {
  const billRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState<'pdf' | 'jpg' | null>(null);

  if (!order) return null;

  const plusFee = order.plusSizeFee ?? 22000;
  const hasPriceItems = order.priceItems && order.priceItems.length > 0;

  const plusQty = hasPriceItems
    ? order.priceItems!.reduce(
        (sum, it) =>
          sum + (it.sizes || []).reduce((s, sz) => s + (PLUS_SIZES.has(sz.size) ? sz.quantity : 0), 0),
        0
      )
    : (order.sizes || []).reduce((s, sz) => s + (PLUS_SIZES.has(sz.size) ? sz.quantity : 0), 0);

  const plusTotal = plusQty * plusFee;

  const rows = hasPriceItems
    ? order.priceItems!.map((it, idx) => ({
        no: idx + 1,
        name: it.sleeveType === 'long' ? 'ເສື້ອແຂນຍາວ' : 'ເສື້ອແຂນສັ້ນ',
        fabric: order.fabricType || '-',
        collar: it.collarType || order.collarType || '-',
        qty: it.quantity || 0,
        price: it.unitPrice || 0,
        amount: (it.quantity || 0) * (it.unitPrice || 0),
      }))
    : [
        {
          no: 1,
          name:
            order.sleeveType === 'long' ||
            /long|ແຂນຍາວ/i.test(`${order.productCode || ''} ${order.productName || ''}`)
              ? 'ເສື້ອແຂນຍາວ'
              : 'ເສື້ອແຂນສັ້ນ',
          fabric: order.fabricType || '-',
          collar: order.collarType || '-',
          qty: order.paidQuantity ?? 0,
          price: order.unitPrice || 0,
          amount: (order.paidQuantity ?? 0) * (order.unitPrice || 0),
        },
      ];

  const handleExportJPG = async () => {
    if (!billRef.current) return;
    setExporting('jpg');
    try {
      if (typeof document !== 'undefined' && document.fonts) {
        await document.fonts.ready;
      }
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(billRef.current, {
        scale: 4,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `Bill-${order.orderNumber}.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 1.0);
      link.click();
    } catch (err) {
      console.error('Export JPG error:', err);
    } finally {
      setExporting(null);
    }
  };

  const handleExportPDF = async () => {
    if (!billRef.current) return;
    setExporting('pdf');
    try {
      if (typeof document !== 'undefined' && document.fonts) {
        await document.fonts.ready;
      }
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');
      const canvas = await html2canvas(billRef.current, {
        scale: 4,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Bill-${order.orderNumber}.pdf`);
    } catch (err) {
      console.error('Export PDF error:', err);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[94vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
        {/* Sticky Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 bg-white shrink-0">
          <h3 className="font-black text-sm sm:text-base text-slate-900">
            ໃບຮັບເງິນ / ບິນອໍເດີ ({order.orderNumber})
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJPG}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition disabled:opacity-50"
            >
              {exporting === 'jpg' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
              <span>Export JPG (A4)</span>
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition disabled:opacity-50"
            >
              {exporting === 'pdf' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
              <span>Export PDF (A4)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-slate-100 text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable A4 Preview */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 bg-slate-100 flex justify-center">
          <div
            ref={billRef}
            className="bg-white text-slate-900 shadow-md w-[794px] min-h-[1123px] p-10 flex flex-col justify-between shrink-0"
            style={{ fontFamily: "'BoonHome', sans-serif" }}
          >
            <div>
              {/* Top Lao Header */}
              <div className="text-center text-xs font-bold leading-relaxed mb-4">
                <p>ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ</p>
                <p>ສັນຕິພາບ ເອກະລາດ ປະຊາທິປະໄຕ ເອກະພາບ ວັດທະນາຖາວອນ</p>
              </div>

              {/* Brand & Title */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex flex-col items-center">
                  <img
                    src="/images/nd-logo.png"
                    alt="ND Sportwear"
                    className="w-16 h-16 object-contain"
                  />
                  <span className="font-black text-sm tracking-tight mt-1">ND SPORTWEAR</span>
                </div>
                <div className="text-center flex-1 pt-2">
                  <p className="text-xs tracking-widest text-slate-400">***************</p>
                  <h2 className="text-2xl font-black mt-1">ໃບຮັບເງິນໂອນ</h2>
                </div>
                <div className="w-24" />
              </div>

              {/* Customer & Dates */}
              <div className="flex justify-between text-xs font-bold mb-4 leading-relaxed">
                <div>
                  <p>TEL: {order.customerWhatsApp || order.customerPhone || '020 5678 1515'}</p>
                  <p>ຊື່ທີມ: {order.customerName}</p>
                </div>
                <div className="text-right">
                  {(() => {
                    const fmtDate = (d?: string) => {
                      if (!d) return '-';
                      const parts = d.split('-');
                      return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : d;
                    };
                    return (
                      <>
                        <p>ວັນທີສົ່ງຜະລິດ: {fmtDate(order.productionDate || order.orderDate)}</p>
                        <p>ວັນທີຜະລິດສຳເລັດ: {fmtDate(order.deliveryDate)}</p>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full border-collapse border border-slate-900 text-xs">
                <thead>
                  <tr className="bg-slate-50 font-bold text-center">
                    <th className="border border-slate-900 px-2 py-2 w-10">ລ\ດ</th>
                    <th className="border border-slate-900 px-2 py-2">ລາຍການ</th>
                    <th className="border border-slate-900 px-2 py-2">ປະເພດແພ</th>
                    <th className="border border-slate-900 px-2 py-2">ປະເພດຄໍ</th>
                    <th className="border border-slate-900 px-2 py-2 w-16">ຈຳນວນ</th>
                    <th className="border border-slate-900 px-2 py-2 w-24">ລາຄາ</th>
                    <th className="border border-slate-900 px-2 py-2 w-28">ຈຳນວນເງິນ</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.no} className="text-center">
                      <td className="border border-slate-900 px-2 py-2">{r.no}</td>
                      <td className="border border-slate-900 px-2 py-2 text-left font-bold">{r.name}</td>
                      <td className="border border-slate-900 px-2 py-2">{r.fabric}</td>
                      <td className="border border-slate-900 px-2 py-2">{r.collar}</td>
                      <td className="border border-slate-900 px-2 py-2 font-bold">{r.qty}</td>
                      <td className="border border-slate-900 px-2 py-2">{r.price.toLocaleString('en-US')} ກີບ</td>
                      <td className="border border-slate-900 px-2 py-2 font-bold">{r.amount.toLocaleString('en-US')} ກີບ</td>
                    </tr>
                  ))}
                  {plusQty > 0 && (
                    <tr className="text-center">
                      <td className="border border-slate-900 px-2 py-2">{rows.length + 1}</td>
                      <td className="border border-slate-900 px-2 py-2 text-left font-bold">ບວກເພີ່ມ 3XL ຂຶ້ນໄປ</td>
                      <td className="border border-slate-900 px-2 py-2"></td>
                      <td className="border border-slate-900 px-2 py-2"></td>
                      <td className="border border-slate-900 px-2 py-2 font-bold">{plusQty}</td>
                      <td className="border border-slate-900 px-2 py-2">{plusFee.toLocaleString('en-US')} ກີບ</td>
                      <td className="border border-slate-900 px-2 py-2 font-bold">{plusTotal.toLocaleString('en-US')} ກີບ</td>
                    </tr>
                  )}
                  {(order.freeQuantity || 0) > 0 && (
                    <tr className="text-center">
                      <td className="border border-slate-900 px-2 py-2"></td>
                      <td className="border border-slate-900 px-2 py-2 text-left font-bold">ແຖມ</td>
                      <td className="border border-slate-900 px-2 py-2"></td>
                      <td className="border border-slate-900 px-2 py-2"></td>
                      <td className="border border-slate-900 px-2 py-2 font-bold">{order.freeQuantity}</td>
                      <td className="border border-slate-900 px-2 py-2"></td>
                      <td className="border border-slate-900 px-2 py-2"></td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Bottom Section: Images + Totals */}
              <div className="grid grid-cols-12 gap-4 mt-4 items-start">
                <div className={`col-span-7 grid ${(order.images || []).length === 1 ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
                  {(order.images || []).slice(0, 4).map((img, i) => (
                    <div key={i} className="border border-slate-300 rounded overflow-hidden bg-white">
                      <img src={img} alt={`Order ${i + 1}`} className="w-full h-auto object-contain block" />
                    </div>
                  ))}
                </div>
                <div className="col-span-5">
                  <table className="w-full border-collapse border border-slate-900 text-xs font-bold">
                    <tbody>
                      <tr>
                        <td className="border border-slate-900 px-3 py-2">ລວມທັງໝົດ:</td>
                        <td className="border border-slate-900 px-3 py-2 text-right">
                          {(order.totalAmount || 0).toLocaleString('en-US')} ກີບ
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-900 px-3 py-2">ມັດຈຳ:</td>
                        <td className="border border-slate-900 px-3 py-2 text-right">
                          {(order.depositAmount || 0).toLocaleString('en-US')} ກີບ
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-900 px-3 py-2">ຄ້າງຈ່າຍ:</td>
                        <td className="border border-slate-900 px-3 py-2 text-right">
                          {(order.remainingAmount || 0) <= 0
                            ? '0'
                            : `${(order.remainingAmount || 0).toLocaleString('en-US')} ກີບ`}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="mt-4 flex justify-center">
                    <div className="p-2.5 rounded-xl border-2 border-rose-600 bg-white shadow-xs text-center">
                      <p className="text-[10px] font-black text-rose-700 tracking-wide mb-1">
                        ສະແກນຈ່າຍຜ່ານ BCEL OnePay
                      </p>
                      <img
                        src="/images/bcel-qr-clean.jpg"
                        alt="BCEL OnePay QR"
                        className="w-56 h-auto object-contain mx-auto"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Center Thank You */}
            <div className="text-center pt-6 pb-2">
              <p className="text-sm font-black text-slate-800 tracking-wide">ຂໍຂອບໃຈ (Thank you)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
