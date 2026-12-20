export function nodes<T extends HTMLElement = HTMLElement>(
  selector: string,
  parent: ParentNode = document,
) {
  return Array.from(parent.querySelectorAll<T>(selector));
}
