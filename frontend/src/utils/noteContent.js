const ALLOWED_TAGS = new Set([
  "P", "DIV", "BR", "H1", "H2", "H3", "H4", "H5", "H6",
  "STRONG", "B", "EM", "I", "U", "S", "UL", "OL", "LI",
  "BLOCKQUOTE", "PRE", "CODE", "A",
]);

const DROP_TAGS = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "SVG", "MATH"]);

function safeHref(value) {
  const href = (value || "").trim();
  if (/^(https?:|mailto:)/i.test(href)) return href;
  return "";
}

export function sanitizeNoteHtml(value = "") {
  if (typeof DOMParser === "undefined") return String(value).replace(/<[^>]*>/g, "");
  const input = String(value);
  const parsed = new DOMParser().parseFromString(input, "text/html");
  parsed.body.querySelectorAll([...DROP_TAGS].map((tag) => tag.toLowerCase()).join(",")).forEach((node) => node.remove());
  const hasMarkup = [...parsed.body.querySelectorAll("*")].some((node) =>
    ALLOWED_TAGS.has(node.tagName),
  );
  if (!hasMarkup) {
    const text = parsed.body.textContent || "";
    return text
      .split("\n")
      .map((line) => line || "<br>")
      .join("<br>");
  }

  const cleanNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.nodeValue || "");
    if (node.nodeType !== Node.ELEMENT_NODE) return document.createDocumentFragment();
    if (DROP_TAGS.has(node.tagName)) return document.createDocumentFragment();
    if (!ALLOWED_TAGS.has(node.tagName)) {
      const fragment = document.createDocumentFragment();
      [...node.childNodes].forEach((child) => fragment.append(cleanNode(child)));
      return fragment;
    }

    const element = document.createElement(node.tagName.toLowerCase());
    if (node.tagName === "A") {
      const href = safeHref(node.getAttribute("href"));
      if (href) {
        element.setAttribute("href", href);
        element.setAttribute("target", "_blank");
        element.setAttribute("rel", "noopener noreferrer");
      }
    }
    [...node.childNodes].forEach((child) => element.append(cleanNode(child)));
    return element;
  };

  const result = document.createElement("div");
  [...parsed.body.childNodes].forEach((child) => result.append(cleanNode(child)));
  return result.innerHTML;
}

export function noteHtmlToText(value = "") {
  if (typeof DOMParser === "undefined") return String(value).replace(/<[^>]*>/g, "");
  const parsed = new DOMParser().parseFromString(sanitizeNoteHtml(value), "text/html");
  parsed.body.querySelectorAll("br").forEach((node) => node.replaceWith("\n"));
  parsed.body.querySelectorAll("p,div,h1,h2,h3,h4,h5,h6,li,blockquote,pre").forEach((node) => {
    node.append("\n");
  });
  return (parsed.body.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
}

export function noteHtmlToMarkdown(value = "") {
  if (typeof DOMParser === "undefined") return noteHtmlToText(value);
  const parsed = new DOMParser().parseFromString(sanitizeNoteHtml(value), "text/html");

  const render = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue || "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const children = [...node.childNodes].map(render).join("");
    switch (node.tagName) {
      case "BR": return "\n";
      case "STRONG": case "B": return `**${children}**`;
      case "EM": case "I": return `*${children}*`;
      case "CODE": return `\`${children}\``;
      case "A": return node.hasAttribute("href") ? `[${children}](${node.getAttribute("href")})` : children;
      case "H1": return `# ${children}\n\n`;
      case "H2": return `## ${children}\n\n`;
      case "H3": return `### ${children}\n\n`;
      case "LI": return `- ${children.trim()}\n`;
      case "UL": return `${children}\n`;
      case "OL": return `${[...node.children].map((item, index) => `${index + 1}. ${[...item.childNodes].map(render).join("").trim()}\n`).join("")}\n`;
      case "BLOCKQUOTE": return `${children.trim().split("\n").map((line) => `> ${line}`).join("\n")}\n\n`;
      case "P": case "DIV": return `${children.trim()}\n\n`;
      case "PRE": return `\n\`\`\`\n${children}\n\`\`\`\n\n`;
      default: return children;
    }
  };

  return [...parsed.body.childNodes].map(render).join("").trim();
}

export function getNoteContentBlocks(value = "") {
  if (typeof DOMParser === "undefined") return [{ text: noteHtmlToText(value) }];
  const parsed = new DOMParser().parseFromString(sanitizeNoteHtml(value), "text/html");
  const inlineText = (node, style = {}) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.nodeValue ? [{ text: node.nodeValue, ...style }] : [];
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return [];
    const next = { ...style };
    if (["B", "STRONG"].includes(node.tagName)) next.bold = true;
    if (["I", "EM"].includes(node.tagName)) next.italics = true;
    if (node.tagName === "U") next.underline = {};
    if (node.tagName === "BR") return [{ text: "\n", ...style }];
    return [...node.childNodes].flatMap((child) => inlineText(child, next));
  };

  const blocks = [];
  const walk = (node, listType = null, depth = 0, listIndex = 0) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.tagName === "UL" || node.tagName === "OL") {
      [...node.children].forEach((child, index) =>
        walk(child, node.tagName, depth, index + 1),
      );
      return;
    }
    if (node.tagName === "LI") {
      blocks.push({
        runs: inlineText(node),
        bullet: listType === "UL",
        numbered: listType === "OL",
        listIndex,
        depth,
      });
      return;
    }
    if (["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6", "BLOCKQUOTE", "PRE"].includes(node.tagName)) {
      const runs = inlineText(node);
      if (runs.some((run) => run.text.trim())) {
        blocks.push({ runs, heading: /^H[1-6]$/.test(node.tagName) ? Number(node.tagName[1]) : 0, quote: node.tagName === "BLOCKQUOTE" });
      }
      return;
    }
    [...node.childNodes].forEach((child) => walk(child, listType, depth, listIndex));
  };
  [...parsed.body.childNodes].forEach((node) => walk(node));
  if (!blocks.length) {
    noteHtmlToText(value).split("\n").filter((line) => line.trim()).forEach((line) => {
      blocks.push({ runs: [{ text: line }] });
    });
  }
  return blocks;
}
