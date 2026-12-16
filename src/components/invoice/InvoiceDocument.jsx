import KidseroMark from "./KidseroMark";
import OrganizationLogo from "@/components/OrganizationLogo";
import { INVOICE_TEXT, docFormat, invoiceState, pickLang } from "./invoiceText";

const STAMP = {
  paid: "border-primary text-primary bg-accent",
  partial: "border-primary text-primary bg-accent",
  unpaid: "border-destructive text-destructive bg-destructive/10",
};

export default function InvoiceDocument({
  invoice,
  billTo,
  issuer,
  lang = "en",
  currency = "EGP",
}) {
  const t = INVOICE_TEXT[lang] || INVOICE_TEXT.en;
  const f = docFormat(lang, currency);
  const pick = (obj, key) => pickLang(lang, obj, key);
  if (!invoice) return null;

  const state = invoiceState(invoice);
  const cash = Number(invoice.cash) || 0;
  const remaining = Number(invoice.remainingCash ?? cash) || 0;
  const paid = Math.max(cash - remaining, 0);
  const from = { name: "Kidsero", nameAr: "كيدسيرو", ...issuer };
  const to = { name: invoice.orgName, nameAr: invoice.orgNameAr, ...billTo };
  const place = [
    pick(to, "address"),
    pick(to, "cityName"),
    pick(to, "countryName"),
  ]
    .filter(Boolean)
    .join(lang === "ar" ? "، " : ", ");

  const priced = Array.isArray(invoice.lines) && invoice.lines.length > 0;
  const lines = priced
    ? invoice.lines
    : [
        { label: t.students, quantity: invoice.summary?.totalStudents },
        { label: t.vehicles, quantity: invoice.summary?.totalVehicles },
      ];
  const note = pick(invoice, "note");

  return (
    <article
      dir={lang === "ar" ? "rtl" : "ltr"}
      lang={lang}
      className="relative flex min-h-[297mm] w-[210mm] flex-col bg-white font-sans text-[13px] leading-relaxed text-slate-700"
    >
      <div className="h-2 bg-primary" />
      <header className="flex items-start justify-between gap-8 px-12 pt-10">
        <div className="flex items-center gap-3">
          {from.logo ? (
            <OrganizationLogo
              src={from.logo}
              alt={pick(from, "name")}
              fallbackSrc="/logo.svg"
              className="h-12 w-12 rounded-xl object-cover"
            />
          ) : (
            <KidseroMark size={48} />
          )}
          <div>
            <p className="text-xl font-bold tracking-tight text-primary">
              {pick(from, "name")}
            </p>
            <p className="text-xs text-slate-500">{t.platformTagline}</p>
          </div>
        </div>
        <div className="text-end">
          <h1 className="text-4xl font-black uppercase tracking-tight text-primary">
            {t.invoice}
          </h1>
          <p className="mt-1 font-mono text-sm text-slate-500" dir="ltr">
            {invoice.invoiceNum}
          </p>
        </div>
      </header>

      <section className="mx-12 mt-8 grid grid-cols-4 overflow-hidden rounded-2xl bg-accent">
        <Fact label={t.issueDate} value={f.date(invoice.createdAt || invoice.endDate)} />
        <Fact
          label={t.period}
          value={`${f.date(invoice.startDate)} ${t.to} ${f.date(invoice.endDate)}`}
          wide
        />
        {invoice.dueDate ? (
          <Fact label={t.dueDate} value={f.date(invoice.dueDate)} />
        ) : (
          <Fact label={t.amountDue} value={f.money(remaining)} strong />
        )}
      </section>

      <section className="mx-12 mt-8 grid grid-cols-2 gap-8">
        <Party title={t.from}>
          <p className="font-semibold text-slate-900">{pick(from, "name")}</p>
          {pick(from, "address") && <p>{pick(from, "address")}</p>}
          <Contact {...from} />
        </Party>
        <Party title={t.billedTo}>
          <div className="flex items-center gap-3">
            {to.logo && (
              <img src={to.logo} alt="" className="h-10 w-10 rounded-lg object-cover" />
            )}
            <p className="font-semibold text-slate-900">{pick(to, "name")}</p>
          </div>
          {place && <p>{place}</p>}
          <Contact {...to} />
        </Party>
      </section>

      <section className="mx-12 mt-10">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-primary text-[11px] uppercase tracking-wider text-primary-foreground">
              <th className="rounded-s-lg px-4 py-3 text-start font-semibold">
                {t.description}
              </th>
              <th
                className={
                  priced
                    ? "px-4 py-3 text-center font-semibold"
                    : "rounded-e-lg px-4 py-3 text-center font-semibold"
                }
              >
                {t.qty}
              </th>
              {priced && <th className="px-4 py-3 text-end font-semibold">{t.unitPrice}</th>}
              {priced && (
                <th className="rounded-e-lg px-4 py-3 text-end font-semibold">{t.amount}</th>
              )}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td
                colSpan={priced ? 4 : 2}
                className="px-4 pb-1 pt-4 text-xs font-semibold text-primary"
              >
                {t.subscription} · {f.date(invoice.startDate)} {t.to}{" "}
                {f.date(invoice.endDate)}
              </td>
            </tr>
            {lines.map((line, index) => (
              <tr key={index} className="border-b border-slate-100">
                <td className="px-4 py-3.5 text-slate-900">
                  {priced ? pick(line, "label") : line.label}
                </td>
                <td className="px-4 py-3.5 text-center tabular-nums">
                  {f.number(line.quantity)}
                </td>
                {priced && (
                  <td className="px-4 py-3.5 text-end tabular-nums">
                    {f.money(line.unitPrice)}
                  </td>
                )}
                {priced && (
                  <td className="px-4 py-3.5 text-end font-medium tabular-nums text-slate-900">
                    {f.money(line.total)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mx-12 mt-8 flex items-start justify-between gap-10">
        <div className="pt-2">
          <span
            className={
              "inline-block -rotate-6 rounded-xl border-[3px] px-5 py-2 text-xl font-black uppercase tracking-widest " +
              STAMP[state]
            }
          >
            {t.status[state]}
          </span>
        </div>
        <dl className="w-72 space-y-2">
          <Row label={t.total} value={f.money(cash)} />
          <Row label={t.paid} value={f.money(paid)} tone="text-emerald-600" />
          <div className="!mt-4 flex items-center justify-between rounded-xl bg-primary px-4 py-3 text-primary-foreground">
            <dt className="font-semibold">{t.amountDue}</dt>
            <dd className="text-xl font-black tabular-nums">{f.money(remaining)}</dd>
          </div>
        </dl>
      </section>

      {note && (
        <section className="mx-12 mt-10 rounded-xl border border-dashed border-slate-200 p-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t.notes}
          </p>
          <p className="whitespace-pre-wrap">{note}</p>
        </section>
      )}

      <footer className="mt-auto flex items-end justify-between gap-6 px-12 pb-10 pt-12 text-xs text-slate-400">
        <div>
          <p className="text-sm font-semibold text-slate-700">{t.thanks}</p>
          {from.website && (
            <p dir="ltr" className="text-start">
              {from.website}
            </p>
          )}
        </div>
        <p>
          {t.generated} {f.date(new Date())}
        </p>
      </footer>
      <div className="h-2 bg-primary" />
    </article>
  );
}

function Fact({ label, value, wide, strong }) {
  return (
    <div
      className={
        wide
          ? "col-span-2 border-e border-primary/25 px-5 py-4 last:border-e-0"
          : "border-e border-primary/25 px-5 py-4 last:border-e-0"
      }
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
        {label}
      </p>
      <p
        className={
          strong
            ? "mt-1 text-lg font-black tabular-nums text-primary"
            : "mt-1 font-semibold tabular-nums text-primary"
        }
      >
        {value}
      </p>
    </div>
  );
}

function Party({ title, children }) {
  return (
    <div className="space-y-1 rounded-2xl border border-slate-100 p-5">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {title}
      </p>
      {children}
    </div>
  );
}

function Contact({ email, phone, website }) {
  return (
    <>
      {email && (
        <p dir="ltr" className="text-start">
          {email}
        </p>
      )}
      {phone && (
        <p dir="ltr" className="text-start tabular-nums">
          {phone}
        </p>
      )}
      {website && !email && (
        <p dir="ltr" className="text-start">
          {website}
        </p>
      )}
    </>
  );
}

function Row({ label, value, tone = "text-slate-900" }) {
  return (
    <div className="flex items-center justify-between px-4">
      <dt className="text-slate-500">{label}</dt>
      <dd className={`font-semibold tabular-nums ${tone}`}>{value}</dd>
    </div>
  );
}
