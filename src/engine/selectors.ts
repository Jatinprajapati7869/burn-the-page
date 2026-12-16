export function cssEscape(value: string): string {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(value);
  }
  return value.replace(/[^a-zA-Z0-9_-]/g, (ch) => `\\${ch}`);
}

export function uniqueSelector(el: Element, root: ParentNode = el.ownerDocument): string {
  const doc = el.ownerDocument;
  if (el.id && doc.querySelectorAll(`#${cssEscape(el.id)}`).length === 1) {
    return `#${cssEscape(el.id)}`;
  }
  const name = el.getAttribute("name");
  if (name) {
    const byName = `[name="${cssEscape(name)}"]`;
    if (root.querySelectorAll(byName).length === 1) return byName;
    const tagName = `${el.tagName.toLowerCase()}${byName}`;
    if (root.querySelectorAll(tagName).length === 1) return tagName;
  }
  return cssPath(el);
}

function cssPath(el: Element): string {
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node.nodeType === 1) {
    if (node.id) {
      parts.unshift(`#${cssEscape(node.id)}`);
      break;
    }
    let part = node.tagName.toLowerCase();
    const parent: HTMLElement | null = node.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter((c: Element) => c.tagName === node!.tagName);
      if (siblings.length > 1) {
        part += `:nth-of-type(${siblings.indexOf(node) + 1})`;
      }
    }
    parts.unshift(part);
    node = parent;
    if (parts.length > 12) break;
  }
  return parts.join(" > ");
}

export function querySelectorDeep(root: ParentNode, selector: string): Element | null {
  try {
    return root.querySelector(selector);
  } catch {
    return null;
  }
}
