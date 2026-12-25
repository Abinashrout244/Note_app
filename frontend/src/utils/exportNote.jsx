import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, HeadingLevel, TextRun } from "docx";
import { saveAs } from "file-saver";
import {
  getNoteContentBlocks,
  noteHtmlToMarkdown,
  noteHtmlToText,
} from "./noteContent";

const getFileName = (title) => {
  const safeName = (title || "Untitled Note")
    .replace(/[<>:"/\\|?*]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return safeName || "Untitled Note";
};

const getNoteDetails = (note) => {
  const created = new Date(note.createdAt).toLocaleString();
  const updated = new Date(note.updatedAt).toLocaleString();

  return { created, updated };
};

// 1. Export as TXT
export function exportTXT(note) {
  const { created, updated } = getNoteDetails(note);

  const content = `
${note.title}

Tags: ${(note.tags || []).join(", ")}

Created: ${created}
Last Updated: ${updated}

--------------------------------

${noteHtmlToText(note.content || "")}
`;

  const blob = new Blob([content], {
    type: "text/plain;charset=utf-8",
  });

  saveAs(blob, `${getFileName(note.title)}.txt`);
}

// 2. Export as Markdown
export function exportMarkdown(note) {
  const { created, updated } = getNoteDetails(note);

  const content = `# ${note.title}

**Tags:** ${(note.tags || []).map((tag) => `#${tag}`).join(" ")}

**Created:** ${created}

**Last Updated:** ${updated}

---

${noteHtmlToMarkdown(note.content || "")}
`;

  const blob = new Blob([content], {
    type: "text/markdown;charset=utf-8",
  });

  saveAs(blob, `${getFileName(note.title)}.md`);
}

// 3. Export as PDF
export function exportPDF(note) {
  const pdf = new jsPDF();

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  let y = 25;

  const checkPage = (height = 8) => {
    if (y + height > pageHeight - 20) {
      pdf.addPage();
      y = 20;
    }
  };

  // Title
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);

  const titleLines = pdf.splitTextToSize(note.title, maxWidth);

  pdf.text(titleLines, margin, y);
  y += titleLines.length * 10 + 5;

  // Tags
  if (note.tags?.length) {
    checkPage(10);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);

    const tags = `Tags: ${note.tags.join(", ")}`;
    const tagLines = pdf.splitTextToSize(tags, maxWidth);

    pdf.text(tagLines, margin, y);
    y += tagLines.length * 6 + 5;
  }

  // Dates
  const { created, updated } = getNoteDetails(note);

  pdf.setFontSize(9);
  pdf.setTextColor(110, 110, 110);

  pdf.text(`Created: ${created}`, margin, y);
  y += 6;

  pdf.text(`Last Updated: ${updated}`, margin, y);
  y += 12;

  // Separator
  pdf.setDrawColor(200, 200, 200);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 12;

  // Content blocks keep paragraph, heading, quote, and list structure.
  pdf.setTextColor(40, 40, 40);
  getNoteContentBlocks(note.content || "").forEach((block) => {
    const text = (block.runs || []).map((run) => run.text).join("").trim();
    if (!text) return;
    const fontSize =
      block.heading === 1 ? 16 : block.heading === 2 ? 14 : block.heading ? 12 : 11;
    const indent = block.bullet || block.numbered ? 6 : block.quote ? 4 : 0;
    const prefix = block.bullet
      ? "- "
      : block.numbered
        ? `${block.listIndex || 1}. `
        : block.quote
          ? "> "
          : "";
    pdf.setFont("helvetica", block.heading ? "bold" : "normal");
    pdf.setFontSize(fontSize);
    const lines = pdf.splitTextToSize(`${prefix}${text}`, maxWidth - indent);
    lines.forEach((line) => {
      checkPage(fontSize * 0.7);
      pdf.text(line, margin + indent, y);
      y += fontSize * 0.7;
    });
    y += block.heading ? 3 : 5;
  });

  pdf.save(`${getFileName(note.title)}.pdf`);
}

// 4. Export as DOCX
export async function exportDOCX(note) {
  const { created, updated } = getNoteDetails(note);

  const children = [
    new Paragraph({
      text: note.title,
      heading: HeadingLevel.HEADING_1,
    }),

    new Paragraph({
      text: `Tags: ${(note.tags || []).join(", ")}`,
    }),

    new Paragraph({
      text: `Created: ${created}`,
    }),

    new Paragraph({
      text: `Last Updated: ${updated}`,
    }),

    new Paragraph({ text: "" }),
  ];

  const headingLevels = {
    1: HeadingLevel.HEADING_1,
    2: HeadingLevel.HEADING_2,
    3: HeadingLevel.HEADING_3,
    4: HeadingLevel.HEADING_4,
    5: HeadingLevel.HEADING_5,
    6: HeadingLevel.HEADING_6,
  };
  getNoteContentBlocks(note.content || "").forEach((block) => {
    const runs = (block.runs || []).map(
      (run) =>
        new TextRun({
          text: run.text,
          bold: run.bold,
          italics: run.italics,
          underline: run.underline,
        }),
    );
    const prefix = block.bullet ? "- " : block.numbered ? `${block.listIndex || 1}. ` : "";
    if (prefix) runs.unshift(new TextRun({ text: prefix }));
    if (!runs.length) return;
    children.push(
      new Paragraph({
        children: runs,
        heading: headingLevels[block.heading] || undefined,
        indent: block.quote ? { left: 480 } : undefined,
      }),
    );
  });

  const doc = new Document({
    sections: [
      {
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);

  saveAs(blob, `${getFileName(note.title)}.docx`);
}
