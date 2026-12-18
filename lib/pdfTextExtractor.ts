import zlib from "zlib";

export interface PdfTextSpan {
  x: number;
  y: number;
  text: string;
}

function decodePdfLiteral(raw: string): string {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "\\" && i + 1 < raw.length) {
      const next = raw[i + 1];
      if (next === "n") {
        out += "\n";
        i++;
      } else if (next === "r") {
        out += "\r";
        i++;
      } else if (next === "t") {
        out += "\t";
        i++;
      } else if (next === "(" || next === ")" || next === "\\") {
        out += next;
        i++;
      } else if (/[0-7]/.test(next)) {
        const oct = raw.slice(i + 1, i + 4).match(/^[0-7]{1,3}/)?.[0] || "";
        if (oct) {
          out += String.fromCharCode(parseInt(oct, 8));
          i += oct.length;
        }
      } else {
        out += next;
        i++;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

function extractStringsFromSegment(segment: string): string {
  const parts: string[] = [];
  let i = 0;
  while (i < segment.length) {
    if (segment[i] === "(") {
      let depth = 1;
      let start = i + 1;
      let j = start;
      while (j < segment.length && depth > 0) {
        if (segment[j] === "\\") {
          j += 2;
          continue;
        }
        if (segment[j] === "(") depth++;
        else if (segment[j] === ")") depth--;
        j++;
      }
      parts.push(decodePdfLiteral(segment.slice(start, j - 1)));
      i = j;
    } else {
      i++;
    }
  }
  return parts.join("");
}

/**
 * Pure Node.js PDF content stream text & coordinate extractor using zlib.
 * Works cleanly on standard & FlateDecode PDF invoices without external binary dependencies.
 */
export function extractPdfContent(buffer: Buffer): {
  spans: PdfTextSpan[];
  lines: string[];
  rawText: string;
} {
  const latin = buffer.toString("latin1");
  const spans: PdfTextSpan[] = [];

  const streamRegex = /stream\r?\n([\s\S]*?)\r?\n?endstream/g;
  let match: RegExpExecArray | null;

  while ((match = streamRegex.exec(latin)) !== null) {
    const streamRaw = Buffer.from(match[1], "latin1");
    let content = "";
    try {
      content = zlib.inflateSync(streamRaw).toString("latin1");
    } catch {
      content = streamRaw.toString("latin1");
    }

    if (!content.includes("Tj") && !content.includes("TJ")) continue;

    const btRegex = /BT\s+([\s\S]*?)\s+ET/g;
    let btMatch: RegExpExecArray | null;
    while ((btMatch = btRegex.exec(content)) !== null) {
      const block = btMatch[1];

      // Support Td / TD / Tm positioning
      let curX = 0;
      let curY = 0;
      const tdMatch = block.match(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(?:Td|TD)/);
      const tmMatch = block.match(
        /-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+Tm/
      );

      if (tmMatch) {
        curX = parseFloat(tmMatch[1]);
        curY = parseFloat(tmMatch[2]);
      } else if (tdMatch) {
        curX = parseFloat(tdMatch[1]);
        curY = parseFloat(tdMatch[2]);
      }

      const text = extractStringsFromSegment(block).replace(/\s+/g, " ").trim();
      if (text) {
        spans.push({ x: curX, y: curY, text });
      }
    }
  }

  // Group spans by Y coordinate (tolerance 4pt) sorted top-to-bottom, then left-to-right
  const rows: { y: number; items: PdfTextSpan[] }[] = [];
  const sortedByY = [...spans].sort((a, b) => b.y - a.y || a.x - b.x);
  for (const sp of sortedByY) {
    const existingRow = rows.find((r) => Math.abs(r.y - sp.y) <= 4);
    if (existingRow) {
      existingRow.items.push(sp);
    } else {
      rows.push({ y: sp.y, items: [sp] });
    }
  }

  const lines = rows.map((row) =>
    row.items
      .sort((a, b) => a.x - b.x)
      .map((i) => i.text)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim()
  );

  return {
    spans,
    lines,
    rawText: lines.join("\n"),
  };
}
