import { products } from '../data/catalog.js';
import { normalize } from './formatters.js';

function scoreProduct(product, command) {
  const source = normalize(
    [
      product.code,
      product.name,
      product.category,
      product.brand,
      product.model,
      ...product.specs
    ].join(" ")
  );
  const normalizedCommand = normalize(command);
  let score = 0;

  if (normalizedCommand.includes(normalize(product.code))) score += 80;
  if (normalizedCommand.includes(normalize(product.model))) score += 55;
  if (normalizedCommand.includes(normalize(product.brand))) score += 18;
  const categoryAliases = {
    "Televizyon": ["televizyon", "tv"],
    "Çamaşır makinesi": ["camasir", "camasir makinesi"],
    "Bulaşık makinesi": ["bulasik", "bulasik makinesi"],
    "Buzdolabı": ["buzdolabi", "buz dolabi"],
    "Derin dondurucu": ["dondurucu", "derin dondurucu"],
    "Kurutma makinesi": ["kurutma", "kurutma makinesi"],
    "Klima": ["klima"],
    "Ankastre fırın": ["ankastre firin", "firin"],
    "Fırın": ["firin"],
    "Ankastre ocak": ["ankastre ocak", "ocak"],
    "Süpürge": ["supurge"],
    "Kahve makinesi": ["kahve", "kahve makinesi"],
    "Blender": ["blender"]
  };
  if ((categoryAliases[product.category] || []).some((alias) => normalizedCommand.includes(alias))) score += 12;

  const terms = normalizedCommand
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 1 && !["urun", "kodu", "olan", "ekle", "sec"].includes(term));

  for (const term of terms) {
    if (source.includes(term)) score += term.length > 3 ? 7 : 3;
  }

  return score;
}

function findProducts(command) {
  return products
    .map((product) => ({ product, score: scoreProduct(product, command) }))
    .filter((item) => item.score > 8)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function productCatalogForInterpretation() {
  return products.map((product) => ({
    code: product.code,
    name: product.name,
    category: product.category,
    brand: product.brand,
    model: product.model,
    specs: product.specs
  }));
}

function exactProductFromCommand(command) {
  const normalizedCommand = normalize(command);
  return products.find((product) => normalizedCommand.includes(normalize(product.code)));
}

function productByCode(code) {
  if (!code) return null;
  return products.find((product) => normalize(product.code) === normalize(code)) || null;
}

export { findProducts, productCatalogForInterpretation, exactProductFromCommand, productByCode };
