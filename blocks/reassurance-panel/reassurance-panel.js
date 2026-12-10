import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const ICON_SIZE = 48;

/**
 * Creates a new element from a source element, keeping its editor instrumentation.
 * @param {Element} source The authored element
 * @param {string} tag The tag of the new element
 * @param {boolean} [textOnly] Flatten the content to plain text
 * @returns {Element} The new element
 */
function rebuild(source, tag, textOnly = false) {
  const el = document.createElement(tag);
  moveInstrumentation(source, el);
  if (textOnly) el.textContent = source.textContent.trim();
  else el.append(...source.childNodes);
  return el;
}

/**
 * Reassurance panel: one row per item, authored as either
 * | icon | heading (first line) + text (second line) |   (document authoring)
 * | icon | heading | text |                                (Universal Editor)
 */
export default function decorate(block) {
  const list = document.createElement('ul');

  [...block.children].forEach((row) => {
    const [iconCell, ...textCells] = row.children;
    if (!iconCell || !textCells.length) return;

    const item = document.createElement('li');
    item.className = 'reassurance-panel-item';
    moveInstrumentation(row, item);

    // Icon: reserve a fixed box so nothing shifts when the image loads
    const icon = document.createElement('div');
    icon.className = 'reassurance-panel-icon';
    const img = iconCell.querySelector('picture > img');
    if (img) {
      // Decorative: the heading conveys the meaning
      const picture = createOptimizedPicture(img.src, '', false, [{ width: `${ICON_SIZE * 2}` }]);
      const newImg = picture.querySelector('img');
      newImg.width = ICON_SIZE;
      newImg.height = ICON_SIZE;
      moveInstrumentation(img, newImg);
      icon.append(picture);
    } else {
      // :icon-name: span (or any other authored content)
      icon.append(...iconCell.childNodes);
    }
    moveInstrumentation(iconCell, icon);

    // Body: first line becomes the heading, the rest is the text.
    // A cell without child elements is its own line.
    const lines = textCells
      .flatMap((cell) => (cell.children.length ? [...cell.children] : [cell]))
      .filter((line) => line.textContent.trim());
    const [first, ...rest] = lines;

    const body = document.createElement('div');
    body.className = 'reassurance-panel-body';
    if (first) {
      body.append(
        rebuild(first, 'h3', true),
        ...rest.map((line) => rebuild(line, 'p')),
      );
    }

    item.append(icon, body);
    list.append(item);
  });

  block.replaceChildren(list);
}
