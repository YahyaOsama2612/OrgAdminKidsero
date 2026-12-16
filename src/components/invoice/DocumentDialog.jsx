import { useRef } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { INVOICE_TEXT } from "./invoiceText";
import { printDocument } from "./printDocument";

export default function DocumentDialog({
  open,
  onClose,
  title = "Document",
  lang = "en",
  pageSize = "A4",
  width = "sm:max-w-4xl",
  children,
}) {
  const t = INVOICE_TEXT[lang] || INVOICE_TEXT.en;
  const ref = useRef(null);
  const print = () => printDocument(ref.current?.firstElementChild, { title, pageSize });

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose?.()}>
      <DialogContent className={`gap-0 overflow-hidden bg-slate-100 p-0 ${width}`}>
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 pe-12">
          <div className="min-w-0">
            <DialogTitle className="truncate text-base">{title}</DialogTitle>
            <DialogDescription className="sr-only">
              {t.print} / {t.download}
            </DialogDescription>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" size="sm" className="gap-2" onClick={print}>
              <Printer className="h-4 w-4" /> {t.print}
            </Button>
            <Button size="sm" className="gap-2" onClick={print}>
              <Download className="h-4 w-4" /> {t.download}
            </Button>
          </div>
        </div>
        <div className="max-h-[80vh] overflow-auto p-4 sm:p-8">
          <div ref={ref} className="mx-auto w-fit shadow-xl shadow-slate-300/60">
            {children}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
