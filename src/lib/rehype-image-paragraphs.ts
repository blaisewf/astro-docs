interface HastNode {
  type: string;
  tagName?: string;
  children?: HastNode[];
}

/**
 * Rehype plugin that converts `<p>` elements containing `<img>` into `<div>`,
 * allowing custom image / lightbox `<figure>` components in MDX without invalid
 * block-inside-paragraph HTML nesting.
 */
export function rehypeImageParagraphs() {
  return (tree: HastNode) => {
    function visit(node: HastNode) {
      if (
        node.tagName === "p" &&
        node.children?.some((child) => child.tagName === "img")
      ) {
        node.tagName = "div";
      }
      node.children?.forEach(visit);
    }
    visit(tree);
  };
}

export default rehypeImageParagraphs;
