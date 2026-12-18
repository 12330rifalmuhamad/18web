/**
 * Exports `.invoice-printable-area` cleanly to a single A4 PDF page.
 * Directly hides all other <body> children via inline `!important` styles so
 * the Admin dashboard never bleeds into the PDF regardless of CSS layering.
 */
export async function exportInvoiceToPdf(
  sourceEl: HTMLElement | null,
  filenameHint = "DelapanBelas-Invoice"
): Promise<void> {
  if (typeof window === "undefined" || !sourceEl) return;

  // Commit any active inline edit (e.g. price formatter or date picker) before cloning
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
    await new Promise<void>((res) => requestAnimationFrame(() => res()));
  }

  const existingMount = document.getElementById("invoice-print-mount");
  if (existingMount) existingMount.remove();

  const clone = sourceEl.cloneNode(true) as HTMLElement;

  // Strip Canva UI controls / no-print handles
  clone.querySelectorAll(".no-print").forEach((el) => el.remove());

  // Reset canvas zoom / shadow for clean 1-page A4 sheet
  clone.style.setProperty("transform", "none", "important");
  clone.style.setProperty("box-shadow", "none", "important");
  clone.style.setProperty("min-height", "0", "important");
  clone.style.setProperty("height", "auto", "important");
  clone.style.setProperty("width", "100%", "important");
  clone.style.setProperty("max-width", "210mm", "important");
  clone.style.setProperty("padding", "14mm 15mm", "important");
  clone.style.setProperty("margin", "0 auto", "important");
  clone.style.setProperty("background-color", "#ffffff", "important");
  clone.style.setProperty("color", "#111111", "important");

  // Convert live form fields (<textarea>, <input>) into static print-safe text nodes
  const origInputs = Array.from(
    sourceEl.querySelectorAll("textarea, input")
  ) as (HTMLTextAreaElement | HTMLInputElement)[];
  const cloneInputs = Array.from(
    clone.querySelectorAll("textarea, input")
  ) as (HTMLTextAreaElement | HTMLInputElement)[];

  cloneInputs.forEach((clonedField, idx) => {
    const origField = origInputs[idx];
    if (!origField) return;
    if (origField.type === "checkbox" || origField.type === "color") {
      clonedField.remove();
      return;
    }

    const replacement = document.createElement(
      origField.tagName === "TEXTAREA" ? "div" : "span"
    );
    replacement.textContent = origField.value || "";

    const cs = window.getComputedStyle(origField);
    replacement.style.fontFamily = cs.fontFamily;
    replacement.style.fontSize = cs.fontSize;
    replacement.style.fontWeight = cs.fontWeight;
    replacement.style.fontStyle = cs.fontStyle;
    replacement.style.textDecoration = cs.textDecoration;
    replacement.style.textAlign = cs.textAlign;
    replacement.style.color = cs.color;
    replacement.style.lineHeight = cs.lineHeight;
    replacement.style.whiteSpace = "pre-wrap";
    replacement.style.display = origField.tagName === "TEXTAREA" ? "block" : "inline-block";
    replacement.style.width = origField.tagName === "TEXTAREA" ? "100%" : "auto";

    clonedField.replaceWith(replacement);
  });

  // Strip Canva hover/selection ring classes
  clone.querySelectorAll("*").forEach((el) => {
    if (el instanceof HTMLElement) {
      el.className = el.className
        .split(/\s+/)
        .filter(
          (c) =>
            c &&
            !c.startsWith("ring-") &&
            !c.includes(":ring-") &&
            !c.startsWith("outline-")
        )
        .join(" ");
    }
  });

  // Deduplicate SVG internal IDs (<path id>, <mask id>) in clone so hidden originals never shadow print masks
  const svgIds = new Set<string>();
  clone.querySelectorAll("svg [id]").forEach((node) => {
    const id = node.getAttribute("id");
    if (id) {
      svgIds.add(id);
      node.setAttribute("id", `${id}-print`);
    }
  });
  if (svgIds.size > 0) {
    clone.querySelectorAll("svg *").forEach((node) => {
      const href = node.getAttribute("href") || node.getAttribute("xlink:href");
      if (href && href.startsWith("#") && svgIds.has(href.slice(1))) {
        node.setAttribute("href", `${href}-print`);
      }
      const mask = node.getAttribute("mask");
      if (mask) {
        const m = mask.match(/^url\(#([^)]+)\)$/);
        if (m && svgIds.has(m[1])) {
          node.setAttribute("mask", `url(#${m[1]}-print)`);
        }
      }
    });
  }

  // Directly hide all existing body children via inline style (!important) so nothing behind the modal can print
  const hiddenSiblings: {
    el: HTMLElement;
    prevDisplay: string;
    prevPriority: string;
  }[] = [];

  Array.from(document.body.children).forEach((child) => {
    if (child instanceof HTMLElement) {
      hiddenSiblings.push({
        el: child,
        prevDisplay: child.style.getPropertyValue("display"),
        prevPriority: child.style.getPropertyPriority("display"),
      });
      child.style.setProperty("display", "none", "important");
    }
  });

  // Save & override body/html styles cleanly for pure white A4 print
  const prevHtmlBg = document.documentElement.style.getPropertyValue("background");
  const prevBodyBg = document.body.style.getPropertyValue("background");
  const prevBodyDisplay = document.body.style.getPropertyValue("display");
  const prevBodyMinH = document.body.style.getPropertyValue("min-height");

  document.documentElement.style.setProperty("background", "#ffffff", "important");
  document.body.style.setProperty("background", "#ffffff", "important");
  document.body.style.setProperty("display", "block", "important");
  document.body.style.setProperty("min-height", "0", "important");

  const mount = document.createElement("div");
  mount.id = "invoice-print-mount";
  mount.style.width = "100%";
  mount.style.background = "#ffffff";
  mount.appendChild(clone);
  document.body.appendChild(mount);

  const prevTitle = document.title;
  const cleanTitle = filenameHint.replace(/[\/\\:*?"<>|]+/g, "-").trim();
  if (cleanTitle) document.title = cleanTitle;

  document.body.classList.add("printing-invoice-active");

  // Wait for images (force eager loading + decode) + 2 animation frames
  const imgs = Array.from(mount.querySelectorAll("img"));
  imgs.forEach((img) => {
    img.loading = "eager";
    img.removeAttribute("loading");
  });
  await Promise.all(
    imgs.map(async (img) => {
      if (!img.complete) {
        await new Promise<void>((res) => {
          img.onload = () => res();
          img.onerror = () => res();
        });
      }
      if (typeof img.decode === "function") {
        await img.decode().catch(() => {});
      }
    })
  );
  await new Promise<void>((res) =>
    requestAnimationFrame(() => requestAnimationFrame(() => res()))
  );

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;

    document.body.classList.remove("printing-invoice-active");
    mount.remove();

    hiddenSiblings.forEach(({ el, prevDisplay, prevPriority }) => {
      if (prevDisplay) {
        el.style.setProperty("display", prevDisplay, prevPriority);
      } else {
        el.style.removeProperty("display");
      }
    });

    if (prevHtmlBg) document.documentElement.style.setProperty("background", prevHtmlBg);
    else document.documentElement.style.removeProperty("background");

    if (prevBodyBg) document.body.style.setProperty("background", prevBodyBg);
    else document.body.style.removeProperty("background");

    if (prevBodyDisplay) document.body.style.setProperty("display", prevBodyDisplay);
    else document.body.style.removeProperty("display");

    if (prevBodyMinH) document.body.style.setProperty("min-height", prevBodyMinH);
    else document.body.style.removeProperty("min-height");

    document.title = prevTitle;
    window.removeEventListener("afterprint", cleanup);
    window.removeEventListener("focus", onFocusFallback);
  };

  const onFocusFallback = () => {
    setTimeout(cleanup, 300);
  };

  window.addEventListener("afterprint", cleanup);
  window.addEventListener("focus", onFocusFallback);
  window.print();
  setTimeout(cleanup, 60000);
}
