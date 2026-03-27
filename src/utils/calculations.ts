import { InvoiceItem } from "../types";

export interface CalculationResult {
  subtotal: number;
  totalDiscount: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  gstAmount: number;
  total: number;
  itemCount: number;
}

export const calculateItemAmount = (
  price: number,
  quantity: number,
  discount: number,
): number => {
  const gross = price * quantity;
  const discountAmount = (gross * discount) / 100;
  return Math.max(0, gross - discountAmount);
};

export const calculateInvoiceTotals = (
  items: InvoiceItem[],
  additionalDiscount: number = 0,
  isInterState: boolean = false,
): CalculationResult => {
  let subtotal = 0;
  let totalDiscount = 0;

  for (const item of items) {
    const gross = item.price * item.quantity;
    const discountAmount = (gross * item.discount) / 100;
    subtotal += gross;
    totalDiscount += discountAmount;
  }

  const taxableAmount = subtotal - totalDiscount - additionalDiscount;
  let gstAmount = 0;

  for (const item of items) {
    const gross = item.price * item.quantity;
    const discountAmount = (gross * item.discount) / 100;
    const itemTaxable = gross - discountAmount;
    gstAmount += (itemTaxable * item.gstRate) / 100;
  }

  const cgst = isInterState ? 0 : gstAmount / 2;
  const sgst = isInterState ? 0 : gstAmount / 2;
  const igst = isInterState ? gstAmount : 0;

  const total = taxableAmount + gstAmount;

  return {
    subtotal: roundTo2(subtotal),
    totalDiscount: roundTo2(totalDiscount + additionalDiscount),
    taxableAmount: roundTo2(taxableAmount),
    cgst: roundTo2(cgst),
    sgst: roundTo2(sgst),
    igst: roundTo2(igst),
    gstAmount: roundTo2(gstAmount),
    total: roundTo2(total),
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
  };
};

export const roundTo2 = (num: number): number => Math.round(num * 100) / 100;

export const getGstBreakdown = (items: InvoiceItem[]) => {
  const breakdown: Record<
    number,
    { taxable: number; cgst: number; sgst: number; total: number }
  > = {};

  for (const item of items) {
    const gross = item.price * item.quantity;
    const discountAmount = (gross * item.discount) / 100;
    const taxable = gross - discountAmount;
    const gst = (taxable * item.gstRate) / 100;

    if (!breakdown[item.gstRate]) {
      breakdown[item.gstRate] = { taxable: 0, cgst: 0, sgst: 0, total: 0 };
    }
    breakdown[item.gstRate].taxable += taxable;
    breakdown[item.gstRate].cgst += gst / 2;
    breakdown[item.gstRate].sgst += gst / 2;
    breakdown[item.gstRate].total += gst;
  }

  return Object.entries(breakdown).map(([rate, values]) => ({
    rate: Number(rate),
    taxable: roundTo2(values.taxable),
    cgst: roundTo2(values.cgst),
    sgst: roundTo2(values.sgst),
    total: roundTo2(values.total),
  }));
};
