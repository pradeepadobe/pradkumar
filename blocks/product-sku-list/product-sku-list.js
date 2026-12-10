import { setEndpoint, getProductsData } from '@dropins/storefront-pdp/api.js';
import { readBlockConfig } from '../../scripts/aem.js';
import { CS_FETCH_GRAPHQL, getProductLink } from '../../scripts/commerce.js';

const DEFAULT_SKUS = 'bag, bag-1';
const DEFAULT_URL_KEY = 'bag';

function formatPrice(price) {
  if (price?.amount == null) return '';
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: price.currency || 'USD',
    }).format(price.amount);
  } catch (e) {
    return `${price.amount}`;
  }
}

function createCard(product, urlKey) {
  const href = getProductLink(urlKey || product.urlKey || DEFAULT_URL_KEY, product.sku);
  const image = product.images?.[0];
  const price = formatPrice(product.prices?.final);

  const card = document.createElement('li');
  card.className = 'product-sku-list__item';

  const link = document.createElement('a');
  link.href = href;
  link.setAttribute('aria-label', product.name || product.sku);

  if (image?.url) {
    const img = document.createElement('img');
    img.src = image.url.replace(/^https?:/, '');
    img.alt = image.label || product.name || product.sku;
    img.loading = 'lazy';
    link.append(img);
  }

  const name = document.createElement('h3');
  name.className = 'product-sku-list__name';
  name.textContent = product.name || product.sku;
  link.append(name);

  if (price) {
    const priceEl = document.createElement('p');
    priceEl.className = 'product-sku-list__price';
    priceEl.textContent = price;
    link.append(priceEl);
  }

  card.append(link);
  return card;
}

export default async function decorate(block) {
  const config = readBlockConfig(block);
  const skus = (config.skus || DEFAULT_SKUS)
    .split(',')
    .map((sku) => sku.trim())
    .filter(Boolean);
  const urlKey = config.urlkey || DEFAULT_URL_KEY;

  block.textContent = '';

  try {
    setEndpoint(CS_FETCH_GRAPHQL);
    // Single request for all SKUs
    const products = await getProductsData(skus.map((sku) => ({ sku })));

    if (!products?.length) {
      block.textContent = 'No products found.';
      return;
    }

    // Keep the order configured by the author
    const ordered = skus
      .map((sku) => products.find((p) => p.sku === sku))
      .filter(Boolean);

    const list = document.createElement('ul');
    list.className = 'product-sku-list__items';
    ordered.forEach((product) => list.append(createCard(product, urlKey)));
    block.append(list);
  } catch (e) {
    console.error('Error loading products', e);
    block.textContent = 'Unable to load products.';
  }
}
