# Activare rădăcină ambalată (+2 lei/bucată)

Site pregătit pe ramura feat/root-packaging. Se publică după deploy-ul Workerului.

1. În Workerul API, imediat după `};` care închide `const PRODUCTS`, inserează conținutul din worker-patches/root-packaging.js.
2. În calculul comenzii, înlocuiește:

```js
const displayName =
  variant
    ? `${product.name} - ${variant} ani`
    : product.name;
```

cu:

```js
const displayName = variant
  ? `${product.name} - ${formatOrderVariant(variant)}`
  : product.name;
```

3. În buildProductRows, înlocuiește textul:

```js
Vârstă:
${escapeHtml(
  item.variant
)}
ani
```

cu:

```js
${escapeHtml(formatOrderVariant(item.variant))}
```

4. Deploy Worker. Variantele nude existente rămân valabile; se adaugă cheile 2-ambalata, 3-ambalata, 4-ambalata cu +2 lei. Moșmon primește cheia ambalata. Prețul este calculat în Worker din catalog, nu acceptat din browser.
5. Publică ramura site după confirmarea deploy-ului API.

Nu înlocui Workerul complet cu fișierul root-packaging.js: este un bloc de inserat.
