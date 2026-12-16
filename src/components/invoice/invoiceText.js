export const INVOICE_TEXT = {
  en: {
    invoice: "Invoice",
    issueDate: "Issue date",
    dueDate: "Due date",
    period: "Billing period",
    to: "to",
    from: "From",
    billedTo: "Billed to",
    description: "Description",
    qty: "Qty",
    unitPrice: "Unit price",
    amount: "Amount",
    subscription: "Kidsero subscription",
    students: "Active students",
    vehicles: "Vehicles",
    total: "Total",
    paid: "Paid",
    amountDue: "Amount due",
    status: { paid: "Paid", unpaid: "Unpaid", partial: "Partially paid" },
    platformTagline: "School transport platform",
    notes: "Notes",
    thanks: "Thank you for choosing Kidsero.",
    generated: "Generated on",
    print: "Print",
    download: "Download PDF",
  },
  ar: {
    invoice: "فاتورة",
    issueDate: "تاريخ الإصدار",
    dueDate: "تاريخ الاستحقاق",
    period: "فترة الفاتورة",
    to: "إلى",
    from: "من",
    billedTo: "فاتورة إلى",
    description: "البيان",
    qty: "الكمية",
    unitPrice: "سعر الوحدة",
    amount: "المبلغ",
    subscription: "اشتراك كيدسيرو",
    students: "الطلاب النشطون",
    vehicles: "المركبات",
    total: "الإجمالي",
    paid: "المدفوع",
    amountDue: "المبلغ المستحق",
    status: { paid: "مدفوعة", unpaid: "غير مدفوعة", partial: "مدفوعة جزئيًا" },
    platformTagline: "منصة النقل المدرسي",
    notes: "ملاحظات",
    thanks: "شكرًا لاختيارك كيدسيرو.",
    generated: "تم الإنشاء في",
    print: "طباعة",
    download: "تحميل PDF",
  },
};

export const pickLang = (lang, obj, key) =>
  (lang === "ar" && obj?.[`${key}Ar`]) || obj?.[key] || "";

export const docFormat = (lang, currency = "EGP") => {
  const locale = lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  });
  const number = new Intl.NumberFormat(locale);
  const date = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const toDate = (value) =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00`)
      : new Date(value);

  return {
    money: (value) =>
      value == null || Number.isNaN(Number(value))
        ? "–"
        : money.format(Number(value)),
    number: (value) => (value == null ? "–" : number.format(value)),
    date: (value) => (value ? date.format(toDate(value)) : "–"),
  };
};

export const invoiceState = (invoice) => {
  if (invoice?.paidStatus === "paid" || Number(invoice?.remainingCash) === 0) {
    return "paid";
  }
  if (Number(invoice?.remainingCash) < Number(invoice?.cash)) return "partial";
  return "unpaid";
};
