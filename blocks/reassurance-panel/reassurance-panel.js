import { createOptimizedPicture } from '../../scripts/aem.js';

const ICON_SIZE = 48;

/**
 * Reassurance panel: one row per item, authored as
 * | icon | heading (first line) + text (second line) |
 */
export default function decorate(block) {
  const list = document.createElement('ul');

  [...block.children].forEach((row) => {
    const [iconCell, bodyCell] = row.children;
    if (!iconCell || !bodyCell) return;

    const item = document.createElement('li');
    item.className = 'reassurance-panel-item';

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
      icon.append(picture);
    } else {
      // :icon-name: span (or any other authored content)
      icon.append(...iconCell.childNodes);
    }

    // Body: first line becomes the heading, the rest is the text
    const body = document.createElement('div');
    body.className = 'reassurance-panel-body';
    const [first, ...rest] = [...bodyCell.children];
    if (first) {
      const heading = document.createElement('h3');
      heading.textContent = first.textContent.trim();
      body.append(heading, ...rest);
    }

    item.append(icon, body);
    list.append(item);
  });

  block.replaceChildren(list);
}
