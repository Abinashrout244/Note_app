import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, HeadingLevel } from "docx";
import { saveAs } from "file-saver";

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

${note.content}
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

${note.content}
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

  // Content
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);
  pdf.setTextColor(40, 40, 40);

  const paragraphs = (note.content || "").split("\n");

  paragraphs.forEach((paragraph) => {
    const lines = pdf.splitTextToSize(paragraph || " ", maxWidth);

    lines.forEach((line) => {
      checkPage(7);
      pdf.text(line, margin, y);
      y += 7;
    });

    y += 3;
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

  // Preserve line breaks as separate paragraphs
  (note.content || "").split("\n").forEach((line) => {
    children.push(new Paragraph({ text: line }));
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
