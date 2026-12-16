export function printDocument(
  node,
  { title = document.title, pageSize = "A4", margin = "0" } = {},
) {
  if (!node) return;

  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  Object.assign(frame.style, {
    position: "fixed",
    right: "0",
    bottom: "0",
    width: "0",
    height: "0",
    border: "0",
  });
  document.body.appendChild(frame);

  const doc = frame.contentDocument;
  const styles = [...document.querySelectorAll('link[rel="stylesheet"], style')]
    .map((element) => element.outerHTML)
    .join("");
  const dir = node.getAttribute("dir") || document.documentElement.dir || "ltr";

  doc.open();
  doc.write(`<!doctype html><html dir="${dir}"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>${styles}
    <style>
      @page { size: ${pageSize}; margin: ${margin}; }
      html, body { margin: 0; padding: 0; background: #fff; }
      * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    </style></head><body>${node.outerHTML}</body></html>`);
  doc.close();

  const run = async () => {
    try {
      await doc.fonts?.ready;
    } catch {
      // The browser can print without the optional font readiness API.
    }

    const previousTitle = document.title;
    document.title = title;
    frame.contentWindow.focus();
    frame.contentWindow.print();
    document.title = previousTitle;
    setTimeout(() => frame.remove(), 1000);
  };

  if (frame.contentWindow.document.readyState === "complete") {
    setTimeout(run, 150);
  } else {
    frame.onload = () => setTimeout(run, 150);
  }
}

const escapeHtml = (value) =>
  String(value).replace(/[&<>"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
  })[character]);
