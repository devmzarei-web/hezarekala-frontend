import { getMediaUrl } from "@/lib/media";

type RichTextContent = {
  root?: {
    children?: LexicalNode[];
  };
};

type LexicalNode = {
  type?: string;
  tag?: string;
  listType?: string;
  text?: string;
  format?: number | string;
  url?: string;
  newTab?: boolean;
  fields?: {
    alt?: string;
    caption?: string;
    url?: string;
    newTab?: boolean;
    linkType?: string;
  };
  value?: Parameters<typeof getMediaUrl>[0] & {
    alt?: string;
  };
  children?: LexicalNode[];
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function isSafeUrl(url: string): boolean {
  return /^(https?:|mailto:|tel:|\/|#)/i.test(url.trim());
}

const ALIGN_CLASSES: Record<string, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
  start: "text-right",
  end: "text-left",
};

function alignClass(node: LexicalNode): string {
  return typeof node.format === "string" ? ALIGN_CLASSES[node.format] || "" : "";
}

/** Serialize inline children (text, line breaks, links) preserving formatting. */
function serializeInline(nodes?: LexicalNode[]): string {
  if (!nodes) return "";

  return nodes
    .map((node) => {
      if (node.type === "linebreak") return "<br />";
      if (node.type === "tab") return "&emsp;";

      if (node.type === "link" || node.type === "autolink") {
        const rawUrl = node.fields?.url || node.url || "";
        const inner = serializeInline(node.children);
        if (!rawUrl || !isSafeUrl(rawUrl)) return inner;
        const newTab = node.fields?.newTab ?? node.newTab ?? /^https?:/i.test(rawUrl);
        const target = newTab ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${escapeHtml(rawUrl)}"${target} class="text-[#b8891f] font-semibold underline decoration-[#c49a2c]/40 underline-offset-4 hover:text-[#0a1628] hover:decoration-[#0a1628] transition-colors">${inner}</a>`;
      }

      if (node.type === "text" || typeof node.text === "string") {
        let text = escapeHtml(node.text || "");
        const format = typeof node.format === "number" ? node.format : 0;
        if (format & 1) text = `<strong class="font-extrabold text-[#0a1628]">${text}</strong>`;
        if (format & 2) text = `<em>${text}</em>`;
        if (format & 4) text = `<s>${text}</s>`;
        if (format & 8) text = `<u>${text}</u>`;
        if (format & 16) text = `<code class="px-1.5 py-0.5 rounded bg-gray-100 text-[0.9em]">${text}</code>`;
        if (format & 32) text = `<sub>${text}</sub>`;
        if (format & 64) text = `<sup>${text}</sup>`;
        return text;
      }

      return serializeInline(node.children);
    })
    .join("");
}

function serializeList(block: LexicalNode): string {
  const tag = block.listType === "number" ? "ol" : "ul";
  const items =
    block.children
      ?.map((item) => {
        const nested = item.children?.filter((c) => c.type === "list") || [];
        const inline = item.children?.filter((c) => c.type !== "list") || [];
        const nestedHtml = nested.map((n) => serializeList(n)).join("");
        return `<li class="mb-2 text-gray-700 leading-[1.9]">${serializeInline(inline)}${nestedHtml}</li>`;
      })
      .join("") || "";

  const listClass =
    block.listType === "number"
      ? "list-decimal mb-6 space-y-1 pr-6 marker:text-[#c49a2c] marker:font-bold"
      : "list-disc mb-6 space-y-1 pr-6 marker:text-[#c49a2c]";

  return `<${tag} class="${listClass}">${items}</${tag}>`;
}

function serializeLexical(block: LexicalNode): string {
  if (!block) return "";

  // Upload node
  if (block.type === "upload" && block.value) {
    const url = getMediaUrl(block.value);
    const alt = escapeHtml(block.value?.alt || block.fields?.alt || "");
    const caption = escapeHtml(block.fields?.caption || "");

    return `
      <figure class="my-8">
        <img src="${url}" alt="${alt}" class="w-full rounded-2xl shadow-lg" loading="lazy" decoding="async" />
        ${caption ? `<figcaption class="text-center text-sm text-gray-500 mt-3">${caption}</figcaption>` : ""}
      </figure>
    `;
  }

  // Paragraph
  if (block.type === "paragraph") {
    const html = serializeInline(block.children);
    if (!html.trim()) return `<div class="h-3" aria-hidden="true"></div>`;
    return `<p class="mb-5 text-gray-700 leading-[2] ${alignClass(block) || "text-justify"}">${html}</p>`;
  }

  // Heading — h1 downgraded to h2 to avoid duplicate page h1
  if (block.type === "heading") {
    const text = serializeInline(block.children);
    const tag = block.tag === "h1" ? "h2" : block.tag || "h2";

    const classes: Record<string, string> = {
      h2: "text-xl sm:text-2xl font-black text-[#0a1628] mb-4 mt-10 pb-3 border-b border-gray-200 flex items-center gap-2.5 before:content-[''] before:w-1.5 before:h-6 before:rounded-full before:bg-[#c49a2c] before:shrink-0",
      h3: "text-lg sm:text-xl font-extrabold text-[#0a1628] mb-3 mt-8",
      h4: "text-base sm:text-lg font-bold text-[#0a1628] mb-2 mt-6",
      h5: "text-base font-bold text-[#0a1628] mb-2 mt-5",
      h6: "text-sm font-bold text-[#c49a2c] mb-2 mt-5",
    };

    return `<${tag} class="${classes[tag] || ""} ${alignClass(block)}">${text}</${tag}>`;
  }

  // List
  if (block.type === "list") {
    return serializeList(block);
  }

  // Quote
  if (block.type === "quote") {
    return `<blockquote class="relative border-r-4 border-[#c49a2c] bg-amber-50/60 py-4 px-5 rounded-l-xl my-6 text-[#0a1628] font-medium leading-[2]">${serializeInline(block.children)}</blockquote>`;
  }

  // Horizontal rule
  if (block.type === "horizontalrule") {
    return `<hr class="my-10 border-gray-200" aria-hidden="true" />`;
  }

  // Code block
  if (block.type === "code") {
    const code = serializeInline(block.children);
    return `<pre class="bg-gray-900 text-gray-100 p-5 rounded-xl mb-6 overflow-x-auto text-sm leading-relaxed" dir="ltr" tabindex="0"><code>${code}</code></pre>`;
  }

  return "";
}

function renderLexicalHTML(content: RichTextContent): string {
  if (!content?.root?.children) return "";
  return content.root.children.map((block) => serializeLexical(block)).join("\n");
}

/** Returns true when a Lexical rich-text value contains at least one non-empty block. */
export function hasRichTextContent(content?: RichTextContent | null): boolean {
  const children = content?.root?.children;
  if (!Array.isArray(children) || children.length === 0) return false;
  return renderLexicalHTML(content as RichTextContent).replace(/<[^>]*>/g, "").trim().length > 0;
}

interface RichTextRendererProps {
  content?: RichTextContent | null;
  className?: string;
}

export default function RichTextRenderer({
  content,
  className = "",
}: RichTextRendererProps) {
  if (!content) return null;

  const html = renderLexicalHTML(content);

  if (!html) {
    return (
      <div className="text-center py-12 bg-gray-100 rounded-2xl">
        <p className="text-gray-500">محتوایی برای نمایش وجود ندارد.</p>
      </div>
    );
  }

  return (
    <div
      className={`prose max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
