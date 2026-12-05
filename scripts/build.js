const fs = require("fs");
const path = require("path");

const csvPath = path.join(__dirname, "..", "src", "data", "products.csv");
const distPath = path.join(__dirname, "..", "dist");
const cssSourcePath = path.join(__dirname, "..", "src", "css", "style.css");
const imagesSourcePath = path.join(__dirname, "..", "public", "images");

const SITE_URL = "https://pomifructiferionline.ro";

const GOOGLE_TAG = `
<style>
  #pomi-cookie-banner {
    position: fixed;
    bottom: 16px;
    left: 16px;
    right: 16px;
    z-index: 10000;
    max-width: 680px;
    max-height: 85vh;
    overflow: auto;
    margin: auto;
    padding: 20px;
    background: white;
    color: #183c25;
    border: 1px solid #cbdace;
    border-radius: 14px;
    box-shadow: 0 4px 24px #0003;
    font: 16px/1.5 Arial, sans-serif;
  }
  #pomi-cookie-banner[hidden] { display: none !important; }
  #pomi-cookie-banner p { margin: 0 0 14px; }
  #pomi-cookie-actions { display: flex; flex-wrap: wrap; gap: 12px; }
  #pomi-cookie-actions button,
  #pomi-cookie-settings {
    padding: 10px 16px;
    background: white;
    color: #183c25;
    border: 1px solid #287e3f;
    border-radius: 8px;
    font: 16px Arial, sans-serif;
    cursor: pointer;
  }
  #pomi-cookie-actions button { flex: 1; }
  #pomi-cookie-settings {
    position: fixed;
    bottom: 8px;
    left: 8px;
    z-index: 9999;
    font-size: 13px;
  }
</style>
<script>
  window.dataLayer = window.dataLayer || [];

  (function () {
    var key = 'pomi-ads-consent-v1';
    var accepted = false;
    var loaded = false;
    var saved = null;

    window.pomiAdsConsentGranted = function () {
  return accepted && loaded;
};

    window.gtag = function () {
      if (arguments[0] === 'event' && !accepted) return;
      window.dataLayer.push(arguments);
    };

    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });

    function applyChoice(allow) {
      accepted = allow;

      gtag('consent', 'update', {
        ad_storage: allow ? 'granted' : 'denied',
        ad_user_data: allow ? 'granted' : 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied'
      });

      if (allow && !loaded) {
        loaded = true;
        gtag('js', new Date());
        gtag('config', 'AW-18488960721');

        var script = document.createElement('script');
        script.async = true;
        script.src =
          'https://www.googletagmanager.com/gtag/js?id=AW-18488960721';
               document.head.appendChild(script);
      }

            window.dispatchEvent(
        new Event('pomi-ads-consent-changed')
      );
    }

    try {
      saved = JSON.parse(localStorage.getItem(key));
      if (
        !saved ||
        typeof saved.allow !== 'boolean' ||
        !Number.isFinite(saved.expires) ||
        saved.expires <= Date.now()
      ) {
        saved = null;
      }
    } catch (error) {
      saved = null;
    }

    if (saved) applyChoice(saved.allow);

    function showBanner() {
      var banner = document.createElement('section');
      banner.id = 'pomi-cookie-banner';
      banner.setAttribute('aria-label', 'Preferințe cookie-uri');
      banner.hidden = Boolean(saved);

      banner.innerHTML =
        '<p><strong>Cookie-uri pentru măsurarea reclamelor</strong></p>' +
        '<p>Cu acordul tău, folosim cookie-uri Google Ads și trimitem către Google date despre vizită și comenzile plasate, pentru a măsura rezultatele reclamelor. Publicitatea personalizată este dezactivată. Poți refuza și folosi magazinul în continuare.</p>' +
        '<p><a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Cum utilizează Google datele</a></p>' +
        '<div id="pomi-cookie-actions">' +
        '<button type="button" id="pomi-cookie-reject">Refuză</button>' +
        '<button type="button" id="pomi-cookie-accept">Acceptă</button>' +
        '</div>';

      var settings = document.createElement('button');
      settings.id = 'pomi-cookie-settings';
      settings.type = 'button';
      settings.textContent = 'Setări cookie-uri';

      document.body.appendChild(settings);
      document.body.appendChild(banner);

      function saveChoice(allow) {
        applyChoice(allow);

        try {
          localStorage.setItem(key, JSON.stringify({
            allow: allow,
            expires: Date.now() + 180 * 24 * 60 * 60 * 1000
          }));
        } catch (error) {}

        banner.hidden = true;
        settings.focus();
      }

      document.getElementById('pomi-cookie-accept')
        .addEventListener('click', function () {
          saveChoice(true);
        });

      document.getElementById('pomi-cookie-reject')
        .addEventListener('click', function () {
          saveChoice(false);
        });

      settings.addEventListener('click', function () {
        banner.hidden = false;
        document.getElementById('pomi-cookie-reject').focus();
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner);
    } else {
      showBanner();
    }
  })();
</script>`;

function parseCSVLine(line) {
  const values = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"' && insideQuotes && nextChar === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      values.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current);

  return values.map((value) => value.trim());
}

function readProducts() {
  const csv = fs.readFileSync(csvPath, "utf8").trim();
  const lines = csv.split(/\r?\n/);

  if (lines.length < 2) {
    return [];
  }

  const headers = parseCSVLine(lines[0]);

  return lines
    .slice(1)
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const values = parseCSVLine(line);

      return headers.reduce((product, header, index) => {
        product[header] = values[index] ?? "";
        return product;
      }, {});
    })
    .filter((product) => product.status === "active");
}

function writeMerchantFeed(products) {
  const columns = [
  "id", "title", "description", "link", "image_link",
  "availability", "price", "condition", "identifier_exists",
  "unit_pricing_measure", "unit_pricing_base_measure"
];
  const clean = (value) => String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\t\r\n]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  const lines = [columns.join("\t")];

  for (const product of products) {
    const firstVariantPrice = product.variants
      ? Number(product.variants.split("|")[0].split(":")[1])
      : Number(product.price);
    // The initial variant changes the displayed price on the product page.
    // Omit inconsistent products until their catalog prices are corrected.
    if (!Number.isFinite(firstVariantPrice) ||
        firstVariantPrice !== Number(product.price)) continue;

    const values = [
      product.sku,
      product.name,
      clean(product.description || product.short_description).slice(0, 5000),
      `${SITE_URL}/produse/${product.slug}/`,
      product.image_1,
      Number(product.stock) > 0 ? "in_stock" : "out_of_stock",
      `${Number(product.price).toFixed(2)} RON`,
      "new",
"no",
"1ct",
"1ct"
    ];
    lines.push(values.map(clean).join("\t"));
  }

  fs.writeFileSync(path.join(distPath, "merchant-produse.tsv"),
    `${lines.join("\n")}\n`, "utf8");
  console.log(`Feed Merchant generat: ${lines.length - 1} produse`);
}


// ADAUGĂ FUNCȚIA AICI
function groupProducts(products, field) {
  return products.reduce((groups, product) => {
    const key = product[field];

    if (!key) {
      return groups;
    }

    if (!groups[key]) {
      groups[key] = [];
    }

    groups[key].push(product);

    return groups;
  }, {});
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getCategoryName(slug = "") {
  const categoryNames = {
    "pomi-fructiferi": "Pomi fructiferi",
    "pomi-columnari": "Pomi columnari",
    "vita-de-vie": "Viță de vie",
    "butasi-vita-de-vie": "Butași de viță de vie",
    "arbusti-fructiferi": "Arbuști fructiferi",
    "plante-aromatice": "Plante aromatice și ornamentale",
    lavanda: "Lavandă",
    craciun: "Crăciun",
    "brazi-artificiali": "Brazi artificiali",
    "globuri-personalizate": "Globuri personalizate",
    "tavite-craciun": "Tăvițe de Crăciun",

    mar: "Meri",
    par: "Peri",
    prun: "Pruni",
    cires: "Cireși",
    visin: "Vișini",
    cais: "Caiși",
    piersic: "Piersici",
    nectarin: "Nectarini",
    gutui: "Gutui",
    nuc: "Nuci",
    kaki: "Kaki",

    "mar-columnar": "Meri columnari",
    "par-columnar": "Peri columnari",
    "prun-columnar": "Pruni columnari",
    "cires-columnar": "Cireși columnari",
    "visin-columnar": "Vișini columnari",
    "cais-columnar": "Caiși columnari",
    "piersic-columnar": "Piersici columnari",
    "nectarin-columnar": "Nectarini columnari",

    "vita-de-vie-masa": "Viță de vie pentru masă",
    "vita-de-vie-vin": "Viță de vie pentru vin",
    "soiuri-de-masa": "Soiuri de masă",
    "soiuri-de-vin": "Soiuri de vin",
    "soiuri-rezistente": "Soiuri rezistente",

    zmeur: "Zmeură",
    zmeura: "Zmeură",
    mur: "Mur",
    afin: "Afin",
    coacaz: "Coacăz",
    agris: "Agriș",
    aronia: "Aronia",
    catina: "Cătină",
    tayberry: "Tayberry"
  };

  const key = String(slug).trim();
  const name = categoryNames[key];

  if (name) return name;

  const fallback = key.replaceAll("-", " ");
  return fallback.charAt(0).toUpperCase() + fallback.slice(1);
}

function formatValue(value = "") {
  const map = {
    "radacina-nuda": "Rădăcină nudă",
    "toamna-primavara": "Toamnă – primăvară",
    "bine-drenat": "Bine drenat",
    "dulce-aromat": "Dulce și aromat",
    "mediu-mare": "Mediu – mare",
    "ridicata": "Ridicată",
    "august-octombrie": "August – octombrie",
    "septembrie-octombrie": "Septembrie – octombrie",
    "august-septembrie": "August – septembrie",
    "septembrie": "Septembrie",
    "galben": "Galben",
    "galben-verzui": "Galben-verzui",
    "albastru-violet": "Albastru-violet",
    "soare": "Soare",
    "mare": "Mare"
  };

  return map[value] || value.replaceAll("-", " ");
}

function createProductCard(product) {
  const categoryName = getCategoryName(product.subcategory);
  const inStock = Number(product.stock) > 0;

  const variants = String(product.variants || "")
    .split("|")
    .filter(Boolean)
    .map((variant) => {
            const [age, price, oldPrice] = variant.split(":");

      return {
        age: String(age).trim(),
        price: Number(price),
        oldPrice: Number(oldPrice || 0)
      };
    })
    .filter((variant) =>
      Number.isFinite(variant.price) && variant.price > 0
    );

  const cheapestVariant = variants.reduce(
    (cheapest, variant) =>
      !cheapest || variant.price < cheapest.price
        ? variant
        : cheapest,
    null
  );

  const displayPrice = cheapestVariant
    ? cheapestVariant.price
    : Number(product.price);

  const hasDifferentPrices =
    new Set(variants.map((variant) => variant.price)).size > 1;

  const displayOldPrice = cheapestVariant
    ? cheapestVariant.oldPrice
    : Number(product.old_price || 0);

  return `
        <article
      class="product-card"
      data-filter-category="${escapeHtml(product.subcategory)}"
      data-filter-options="${escapeHtml(JSON.stringify(
        variants.length
          ? variants.map((variant) => ({
              age: variant.age,
              price: variant.price
            }))
          : [{
              age: String(product.age_years || "").trim(),
              price: Number(product.price)
            }]
      ))}"
    >

      <a
        href="/produse/${escapeHtml(product.slug)}/"
        class="product-card-image-link"
        aria-label="Vezi ${escapeHtml(product.name)}"
      >
        ${
          product.image_1
            ? `
              <img
                src="${escapeHtml(product.image_1)}"
                alt="${escapeHtml(product.name)}"
                class="product-card-image"
                loading="lazy"
                width="600"
                height="600"
              >
            `
            : `
              <div class="product-card-image-placeholder">
                Imagine indisponibilă
              </div>
            `
        }

        ${
          product.featured === "true"
            ? `<span class="product-badge">Recomandat</span>`
            : ""
        }
      </a>

      <div class="product-card-content">

        <p class="product-card-category">
          ${escapeHtml(categoryName)}
        </p>

        <h2 class="product-card-title">
          <a href="/produse/${escapeHtml(product.slug)}/">
            ${escapeHtml(product.name)}
          </a>
        </h2>

        <p class="product-card-description">
          ${escapeHtml(product.short_description)}
        </p>

        <div class="product-card-price-row">

                    <div class="product-card-price">
            ${
              displayOldPrice > displayPrice
                ? `<span class="product-card-old-price">${displayOldPrice.toFixed(2)} lei</span>`
                : ""
            }

            <strong>
              ${hasDifferentPrices ? "de la " : ""}${displayPrice.toFixed(2)} lei${product.product_type === "butas-lavanda" ? " / butaș" : ""}
            </strong>
          </div>

          <span class="product-card-stock ${inStock ? "in-stock" : "out-of-stock"}">
            ${inStock ? "În stoc" : "Stoc epuizat"}
          </span>

        </div>

        <div class="product-card-actions">

          <a
            class="product-link"
            href="/produse/${escapeHtml(product.slug)}/"
          >
            Vezi detalii
          </a>

          ${
  product.variants
    ? `
      <a
        href="/produse/${escapeHtml(product.slug)}/"
        class="product-card-cart product-card-variant-link"
      >
        Alege varianta
      </a>
    `
    : `
      <button
        type="button"
        class="add-to-cart product-card-cart"
        data-product-slug="${escapeHtml(product.slug)}"
        ${!inStock ? "disabled" : ""}
      >
        Adaugă în coș
      </button>
    `
}

        </div>

      </div>

    </article>
  `;
}

function createProductPage(product) {
  const hasRootOptions = ["pomi-fructiferi", "pomi-columnari"].includes(product.family);
  function createProductSchema(product) {
  const productUrl =
    `${SITE_URL}/produse/${product.slug}/`;

  const firstVariant = String(product.variants || "")
    .split("|")
    .find(value => value.trim());

  const price = firstVariant
    ? Number(firstVariant.split(":")[1])
    : Number(product.price);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error(
      `Preț invalid pentru produsul: ${product.slug}`
    );
  }

  const images = [
    product.image_1,
    product.image_2,
    product.image_3
  ]
    .filter(Boolean)
    .map(image => new URL(image, SITE_URL).href);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    description:
      product.description || product.short_description,
    image: images,
    url: productUrl,
    ...(product.sku ? { sku: product.sku } : {}),
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "RON",
      price: price.toFixed(2),
      availability: Number(product.stock) > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: 30,
          currency: "RON"
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "RO"
        }
      }
    }
  };

  const json = JSON.stringify(schema)
    .replace(/</g, "\\u003c");

  return `<script type="application/ld+json">${json}</script>`;
}

  const categoryName = getCategoryName(product.subcategory);

  const images = [
    product.image_1,
    product.image_2,
    product.image_3
  ].filter(Boolean);

  const thumbnails = images
    .map(
      (image, index) => `
        <button
          type="button"
          class="product-thumbnail ${index === 0 ? "active" : ""}"
          data-image="${escapeHtml(image)}"
          aria-label="Vezi imaginea ${index + 1} pentru ${escapeHtml(product.name)}"
        >
          <img
            src="${escapeHtml(image)}"
            alt="${escapeHtml(product.name)} - imagine ${index + 1}"
            loading="${index === 0 ? "eager" : "lazy"}"
            width="160"
            height="160"
          >
        </button>
      `
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="/images/branding/logo-pomifructiferi.png">

  <title>${escapeHtml(product.seo_title)}</title>
  ${createProductSchema(product)}

  <meta
    name="description"
    content="${escapeHtml(product.seo_description)}"
  >

  <meta property="og:type" content="product">
  <meta property="og:title" content="${escapeHtml(product.seo_title)}">
  <meta property="og:description" content="${escapeHtml(product.seo_description)}">
<meta property="og:image" content="${escapeHtml(
  new URL(product.image_1, SITE_URL).href
)}">
  <meta property="og:url" content="${SITE_URL}/produse/${escapeHtml(product.slug)}/">

  <link
    rel="canonical"
    href="${SITE_URL}/produse/${escapeHtml(product.slug)}/"
  >

  <link rel="stylesheet" href="/assets/css/style.css">
${GOOGLE_TAG}
</head>

<body>

${createHeader()}

  <main class="product-main">

    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Acasă</a>
      <span>›</span>

      <a href="/produse/">Produse</a>
      <span>›</span>

      <a href="/categorii/${escapeHtml(product.subcategory)}/">
        ${escapeHtml(categoryName)}
      </a>
      <span>›</span>

      <span>${escapeHtml(product.name)}</span>
    </nav>


    <article class="product-page">

      <div class="product-top">

        <!-- GALERIE -->
        <section class="product-gallery">

          ${
            product.image_1
              ? `
                <div class="product-main-image-wrapper">

  <span
    class="product-discount-badge"
    id="product-discount-badge"
    ${product.old_price && Number(product.old_price) > Number(product.price) ? "" : "hidden"}
  >
    ${
      product.old_price && Number(product.old_price) > Number(product.price)
        ? `-${Math.round(
            ((Number(product.old_price) - Number(product.price)) /
              Number(product.old_price)) *
              100
          )}%`
        : ""
    }
  </span>

  <img
    id="product-main-image"
    src="${escapeHtml(product.image_1)}"
    alt="${escapeHtml(product.name)}"
    class="product-main-image"
    loading="eager"
    width="900"
    height="900"
  >
</div>
              `
              : ""
          }

          ${
            thumbnails
              ? `
                <div class="product-thumbnails">
                  ${thumbnails}
                </div>
              `
              : ""
          }

        </section>


        <!-- INFORMATII PRODUS -->
        <section class="product-info">

          <p class="product-category">
            ${escapeHtml(categoryName)}
          </p>

          <h1>${escapeHtml(product.name)}</h1>

          <p class="product-short-description">
            ${escapeHtml(product.short_description)}
          </p>

          <div class="product-price">

  <span
    class="old-price"
    id="product-old-price"
    ${product.old_price ? "" : "hidden"}
  >
    ${product.old_price ? `${escapeHtml(product.old_price)} lei` : ""}
  </span>

  <strong
    id="product-current-price"
    data-base-price="${escapeHtml(product.price)}"
  >
    ${escapeHtml(product.price)} lei
  </strong>

</div>

          ${product.product_type === "butas-lavanda" ? '<p class="product-unit-note">Preț pe butaș. Cantitatea aleasă reprezintă numărul de butași.</p>' : ""}
          <p class="product-stock ${
            Number(product.stock) > 0 ? "in-stock" : "out-of-stock"
          }">
            ${
              Number(product.stock) > 0
                ? `✓ În stoc`
                : "Stoc epuizat"
            }
          </p>


          <div class="product-quick-details">

            ${
              product.height_cm
                ? `
                  <div>
                    <span>Înălțime</span>
                    <strong>${escapeHtml(product.height_cm)} cm</strong>
                  </div>
                `
                : ""
            }

            ${
  product.variants
    ? `
      <div class="product-age-option">
        <span>${product.product_type === "glob-personalizat" ? "Inițială și personalizare" : "Vârstă"}</span>

        <select
          class="product-variant-select"
          data-product-variant
          aria-label="${product.product_type === "glob-personalizat" ? "Alege inițiala și personalizarea" : "Alege vârsta"}"
        >
          ${product.variants
            .split("|")
            .map((variant) => {
              const [age, price, oldPrice] = variant.split(":");

return `
  <option
    value="${escapeHtml(age)}"
    data-price="${escapeHtml(price)}"
    data-old-price="${escapeHtml(oldPrice || "")}"
  >
    ${product.product_type === "glob-personalizat" ? escapeHtml(age.replace("-fara-text", " – fără text jos").replace("-cu-text", " – cu text jos")) : escapeHtml(age) + " ani"} — ${Number(price).toFixed(2)} lei
  </option>
`;
            })
            .join("")}
        </select>
      </div>
    `
    : product.age_years
      ? `
        <div>
          <span>Vârstă</span>
          <strong>${escapeHtml(product.age_years)} ani</strong>
        </div>
      `
      : ""
}

            ${
              product.root_type && !hasRootOptions
                ? `
                  <div>
                    <span>Tip rădăcină</span>
                    <strong>${escapeHtml(formatValue(product.root_type))}</strong>
                  </div>
                `
                : ""
            }

            ${
              product.variety
                ? `
                  <div>
                    <span>${product.family === "craciun" ? "Model" : "Soi"}</span>
                    <strong>${escapeHtml(product.variety)}</strong>
                  </div>
                `
                : ""
            }

          </div>


          ${hasRootOptions ? `
          <fieldset class="product-root-options" data-root-options data-base-price="${Number(product.price)}">
            <legend>Tipul rădăcinii</legend>
            <label><input type="radio" name="root-type" value="nuda" checked> <span>Rădăcină nudă</span></label>
            <label><input type="radio" name="root-type" value="ambalata"> <span>Rădăcină ambalată (+2 lei/buc.)</span></label>
          </fieldset>` : ""}

          ${product.product_type === "glob-personalizat" ? `
          <div data-personalization-field hidden style="margin:16px 0">
            <label for="ornament-name">Numele sau textul de gravat</label>
            <input id="ornament-name" data-personalization-name type="text" maxlength="80" disabled placeholder="Ex.: Eva" style="display:block;width:100%;max-width:420px;padding:12px;margin-top:8px;border:1px solid #ccd7ce;border-radius:8px">
            <p style="font-size:14px">Scrie textul exact cum dorești să apară pe glob. Pentru nume diferite, adaugă fiecare glob separat în coș.</p>
          </div>
          ` : ""}

          <div class="product-buy-row">

  <div class="product-quantity-selector">

    <button
      type="button"
      class="product-quantity-button"
      data-product-minus
      aria-label="Scade cantitatea"
    >
      −
    </button>

    <input
      type="number"
      class="product-quantity-input"
      data-product-quantity
      value="1"
      min="1"
      step="1"
      inputmode="numeric"
      aria-label="Cantitate"
    >

    <button
      type="button"
      class="product-quantity-button"
      data-product-plus
      aria-label="Crește cantitatea"
    >
      +
    </button>

  </div>

  <button
    type="button"
    class="add-to-cart product-add-to-cart"
    data-product-slug="${escapeHtml(product.slug)}"
    ${Number(product.stock) <= 0 ? "disabled" : ""}
  >
    Adaugă în coș
  </button>

</div>

          <p class="product-delivery-note">
            ${product.family === "craciun" ? "Produs pentru decorul de Crăciun." : product.product_type === "butas-lavanda" ? "Butaș de lavandă pentru plantare. Imaginea prezintă planta la înflorire." : "Pom pregătit pentru plantare și livrare în condiții corespunzătoare."}
          </p>

        </section>

      </div>
${["pomi-fructiferi", "pomi-columnari", "vita-de-vie"]
  .includes(product.family) ? `
  <section class="product-section">
    <h2>Ghid de plantare</h2>
    <p>
      Consultă recomandările pentru pregătirea plantei,
      plantare și îngrijirea după plantare.
    </p>
    <a href="${
      product.family === "vita-de-vie"
        ? "/ghid-plantare-vita-de-vie/"
        : "/ghid-plantare-pomi-fructiferi/"
    }" class="product-link">
      ${
        product.family === "vita-de-vie"
          ? "Citește ghidul de plantare a viței de vie →"
          : "Citește ghidul de plantare a pomilor fructiferi →"
      }
    </a>
  </section>
` : ""}

      <!-- DESCRIERE -->
      <section class="product-description product-section">

        <h2>Descriere</h2>

        <p>
          ${escapeHtml(product.description)}
        </p>

      </section>

            ${
        product.why_choose
          ? `
            <section class="product-section product-why-choose">
              <h2>
                De ce să alegi ${escapeHtml(product.name)}
              </h2>

              <p>
                ${escapeHtml(product.why_choose)}
              </p>
            </section>
          `
          : ""
      }


      ${
        product.key_benefits
          ? `
            <section class="product-section product-benefits-section">
              <h2>Beneficii cheie</h2>

              <ul class="product-benefits-list">
                ${product.key_benefits
                  .split("|")
                  .map((benefit) => benefit.trim())
                  .filter(Boolean)
                  .map(
                    (benefit) =>
                      `<li>${escapeHtml(benefit)}</li>`
                  )
                  .join("")}
              </ul>
            </section>
          `
          : ""
      }


            <!-- CARACTERISTICI -->
      <section class="product-section">

        <h2>Caracteristici</h2>

        <div class="product-specifications">

          ${
            ["gutui","gutui-columnar"].includes(product.subcategory)
              ? `
          <div>
            <span>Portaltoi pentru gutui</span>
            <strong>Gutui franc (Cydonia oblonga), Gutui A, Gutui C, Gutui BA29.</strong>
          </div>
              `
              : ""
          }

          ${
            ["cires","cires-columnar"].includes(product.subcategory)
              ? `
          <div>
            <span>Portaltoi pentru cireși</span>
            <strong>Cireș sălbatic (Prunus avium), Mahaleb (Prunus mahaleb), Vișin (Prunus cerasus) – pentru anumite combinații, Gisela 3, Gisela 5, Gisela 6, Gisela 12, MaxMa 14, MaxMa 60.</strong>
          </div>
              `
              : ""
          }

          ${
            ["visin","visin-columnar"].includes(product.subcategory)
              ? `
          <div>
            <span>Portaltoi pentru vișini</span>
            <strong>Vișin franc (Prunus cerasus), Mahaleb (Prunus mahaleb), Cireș sălbatic (Prunus avium).</strong>
          </div>
              `
              : ""
          }

          ${
            ["piersic","piersic-columnar"].includes(product.subcategory)
              ? `
          <div>
            <span>Portaltoi pentru piersici</span>
            <strong>Piersic franc, Piersic sălbatic, Migdal franc (Prunus dulcis) – în condiții adecvate.</strong>
          </div>
              `
              : ""
          }

          ${
            ["prun", "prun-columnar"].includes(product.subcategory)
              ? `
          <div>
            <span>Portaltoi pentru pruni</span>
            <strong>Corcoduș (Prunus cerasifera), Prun franc (Prunus domestica), Prun Saint Julien (Prunus insititia), Myrobalan 29C, Myrobalan B, Myrobalan GF 31, Saint Julien A, Saint Julien GF 655/2, Saint Julien 2.</strong>
          </div>
              `
              : ""
          }

          ${
            ["par", "par-columnar"].includes(product.subcategory)
              ? `
          <div>
            <span>Portaltoi pentru peri</span>
            <strong>Păr franc (Pyrus communis), Păr sălbatic (Pyrus pyraster), Gutui A (Quince A), Gutui C (Quince C).</strong>
          </div>
              `
              : ""
          }

          ${
            ["mar", "mar-columnar"].includes(product.subcategory)
              ? `
          <div>
            <span>Portaltoi pentru meri</span>
            <strong>M27, M9, M9 T337, M26, M7, M4, M2, M25, MM111, MM104, MM109.</strong>
          </div>
              `
              : ""
          }

          ${
            product.planting_period
              ? `
                <div>
                  <span>Perioadă plantare</span>
                  <strong>${escapeHtml(formatValue(product.planting_period))}</strong>
                </div>
              `
              : ""
          }

          ${
            product.harvest_period
              ? `
                <div>
                  <span>Perioadă recoltare</span>
                  <strong>${escapeHtml(formatValue(product.harvest_period))}</strong>
                </div>
              `
              : ""
          }

          ${
            product.fruiting_period
              ? `
                <div>
                  <span>Perioadă fructificare</span>
                  <strong>${escapeHtml(formatValue(product.fruiting_period))}</strong>
                </div>
              `
              : ""
          }

          ${
            product.sun_exposure
              ? `
                <div>
                  <span>Expunere</span>
                  <strong>${escapeHtml(formatValue(product.sun_exposure))}</strong>
                </div>
              `
              : ""
          }

          ${
            product.soil_type
              ? `
                <div>
                  <span>Tip sol</span>
                  <strong>${escapeHtml(formatValue(product.soil_type))}</strong>
                </div>
              `
              : ""
          }

          ${
            product.frost_resistance
              ? `
                <div>
                  <span>Rezistență la ger</span>
                  <strong>${escapeHtml(product.frost_resistance)}°C</strong>
                </div>
              `
              : ""
          }

          ${
            product.fruit_color
              ? `
                <div>
                  <span>Culoare fruct</span>
                  <strong>${escapeHtml(formatValue(product.fruit_color))}</strong>
                </div>
              `
              : ""
          }

          ${
            product.fruit_taste
              ? `
                <div>
                  <span>Gust</span>
                  <strong>${escapeHtml(formatValue(product.fruit_taste))}</strong>
                </div>
              `
              : ""
          }

          ${
            product.fruit_size
              ? `
                <div>
                  <span>Mărime fruct</span>
                  <strong>${escapeHtml(formatValue(product.fruit_size))}</strong>
                </div>
              `
              : ""
          }

          ${
            product.productivity
              ? `
                <div>
                  <span>Productivitate</span>
                  <strong>${escapeHtml(formatValue(product.productivity))}</strong>
                </div>
              `
              : ""
          }

          ${
            product.self_fertile
              ? `
                <div>
                  <span>Autofertil</span>
                  <strong>
                    ${product.self_fertile === "true" ? "Da" : "Nu"}
                  </strong>
                </div>
              `
              : ""
          }

        </div>

      </section>

      ${
        product.care_notes
          ? `
            <section class="product-section product-care">
              <h2>${["glob-personalizat", "tavita-decorativa"].includes(product.product_type) ? "Întreținere" : product.family === "craciun" ? "Montare și întreținere" : "Plantare și îngrijire"}</h2>

              <p>
                ${escapeHtml(product.care_notes)}
              </p>
            </section>
          `
          : ""
      }

            ${
        product.fruiting_period || product.harvest_period
          ? `
            <section class="product-section product-harvest-info">
              <h2>Fructificare și recoltare</h2>

              <p>
                ${
                  product.fruiting_period
                    ? `Perioada de fructificare este ${escapeHtml(
                        formatValue(product.fruiting_period)
                      )}. `
                    : ""
                }

                ${
                  product.harvest_period
                    ? `Recoltarea are loc în principal în perioada ${escapeHtml(
                        formatValue(product.harvest_period)
                      )}.`
                    : ""
                }
              </p>
            </section>
          `
          : ""
      }


      ${
        product.conclusion
          ? `
            <section class="product-section product-conclusion">
              <h2>Concluzie</h2>

              <p>
                ${escapeHtml(product.conclusion)}
              </p>
            </section>
          `
          : ""
      }

    </article>

  </main>
${createFooter()}


    <script>
    document.querySelectorAll(".product-thumbnail").forEach(function(button) {

      button.addEventListener("click", function() {

        const mainImage = document.getElementById("product-main-image");

        if (!mainImage) {
          return;
        }

        mainImage.src = this.dataset.image;

        document.querySelectorAll(".product-thumbnail").forEach(function(item) {
          item.classList.remove("active");
        });

        this.classList.add("active");

      });

    });



    const personalizationField = document.querySelector("[data-personalization-field]");
    const personalizationName = document.querySelector("[data-personalization-name]");
    function syncPersonalizationField() {
      if (!personalizationField || !personalizationName) return;
      const selected = document.querySelector("[data-product-variant]");
      const withText = !selected || selected.value.endsWith("-cu-text");
      personalizationField.hidden = !withText;
      personalizationName.disabled = !withText;
      personalizationName.required = withText;
      if (!withText) { personalizationName.value = ""; personalizationName.setCustomValidity(""); }
    }
    document.querySelector("[data-product-variant]")?.addEventListener("change", syncPersonalizationField);
    personalizationName?.addEventListener("input", function() { this.setCustomValidity(""); });
    syncPersonalizationField();

    const variantSelect =
  document.querySelector("[data-product-variant]");

const currentPrice =
  document.getElementById("product-current-price");

const oldPriceElement =
  document.getElementById("product-old-price");

const discountBadge =
  document.getElementById("product-discount-badge");

function updateVariantPrice() {
  if (!currentPrice || (!variantSelect && !document.querySelector("[data-root-options]"))) {
    return;
  }

  const selectedOption =
    variantSelect ? variantSelect.options[variantSelect.selectedIndex] : null;
  const rootOptions = document.querySelector("[data-root-options]");
  const extra = document.querySelector('[name="root-type"]:checked')?.value === "ambalata" ? 2 : 0;
  const price = Number(selectedOption ? selectedOption.dataset.price : rootOptions.dataset.basePrice) + extra;
  const baseOldPrice = Number(selectedOption?.dataset.oldPrice || 0);
  const oldPrice = baseOldPrice ? baseOldPrice + extra : 0;

  if (!price) {
    return;
  }

  currentPrice.textContent =
    price.toFixed(2) + " lei";

  if (oldPriceElement) {
    if (oldPrice > price) {
      oldPriceElement.textContent =
        oldPrice.toFixed(2) + " lei";

      oldPriceElement.hidden = false;
    } else {
      oldPriceElement.textContent = "";
      oldPriceElement.hidden = true;
    }
  }

  if (discountBadge) {
    if (oldPrice > price) {
      const discount =
        Math.round(
          ((oldPrice - price) / oldPrice) * 100
        );

      discountBadge.textContent =
        "-" + discount + "%";

      discountBadge.hidden = false;
    } else {
      discountBadge.textContent = "";
      discountBadge.hidden = true;
    }
  }
}

document.querySelectorAll('[name="root-type"]').forEach(input => input.addEventListener("change", updateVariantPrice));
if (currentPrice && (variantSelect || document.querySelector("[data-root-options]"))) {
  variantSelect?.addEventListener(
    "change",
    updateVariantPrice
  );

  updateVariantPrice();
}

  </script>
<script src="/assets/js/cart.js"></script>
</body>
</html>`;
}

function createProductsPage(products) {
  const productCards = products
    .map((product) => createProductCard(product))
    .join("");

  const categories = [
    ...new Set(
      products
        .map((product) => product.subcategory)
        .filter(Boolean)
    )
  ];

  const categoryLinks = categories
    .map(
      (categorySlug) => `
        <a
          href="/categorii/${escapeHtml(categorySlug)}/"
          class="catalog-category-link"
        >
          ${escapeHtml(getCategoryName(categorySlug))}
        </a>
      `
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="/images/branding/logo-pomifructiferi.png">

  <title>Pomi fructiferi de vânzare | Pomi Fructiferi Online</title>

  <meta
    name="description"
    content="Descoperă pomi fructiferi de vânzare pentru grădină și livadă. Alege dintre meri, peri, pruni și alte soiuri atent selecționate."
  >

  <link rel="canonical" href="${SITE_URL}/produse/">
  <link rel="stylesheet" href="/assets/css/style.css">
${GOOGLE_TAG}
</head>

<body>

${createHeader()}

  <main class="catalog-main">

    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Acasă</a>
      <span>›</span>
      <span>Produse</span>
    </nav>

    <section class="catalog-hero">

      <p class="catalog-eyebrow">
        Pepinieră online
      </p>

      <h1>Pomi fructiferi de vânzare</h1>

      <p class="catalog-intro">
        Descoperă pomii fructiferi disponibili pentru grădină și livadă.
        Compară soiurile, perioada de recoltare și caracteristicile fiecărui pom
        și alege varianta potrivită pentru spațiul tău.
      </p>

    </section>

    <nav class="catalog-categories" aria-label="Categorii produse">
      ${categoryLinks}
    </nav>

    <section class="catalog-products">

      <div class="catalog-heading">
        <div>
          <h2>Produse disponibile</h2>
          <p>${products.length} produse în catalog</p>
        </div>
      </div>

      <div class="products-grid">
        ${productCards}
      </div>

    </section>

    <section class="catalog-seo-content">

      <h2>Cum alegi pomii fructiferi potriviți?</h2>

      <p>
        Atunci când alegi un pom fructifer, ține cont de soi, perioada de
        plantare, perioada de recoltare, rezistența la ger, tipul de sol și
        spațiul disponibil. Pe pagina fiecărui produs găsești informațiile
        necesare pentru plantare și îngrijire.
      </p>

    </section>

  </main>
${createFooter()}
<script src="/assets/js/cart.js"></script>
</body>
</html>`;
}

function createCategoryPage(categorySlug, products) {
  const categoryName = getCategoryName(categorySlug);

  const productCards = products
    .map((product) => createProductCard(product))
    .join("");

  const categoryContent = {
    mar: {
  title: "Meri de vânzare",
  intro:
    "Alege soiuri de măr pentru grădină și livadă. Compară gustul fructelor, perioada de recoltare, portaltoiul și variantele de vârstă disponibile.",
  seoTitle:
    "Meri de vânzare – soiuri de măr și prețuri | Pomi Fructiferi Online",
  seoDescription:
    "Descoperă meri de vânzare: Golden Delicious, Jonathan, Royal Gala, Generos și alte soiuri. Compară prețurile și caracteristicile. Livrare prin curier.",
  seoHeading:
    "Cum alegi soiul de măr pentru grădină sau livadă?",
  seoText:
    "Alege soiul după gustul merelor, perioada de recoltare și modul în care vrei să folosești fructele: consum proaspăt, păstrare sau preparate. Pentru spațiul de plantare, verifică vigoarea pomului și portaltoiul; acestea influențează dimensiunea coroanei și distanțele necesare. Consultă și cerințele de polenizare: multe soiuri beneficiază de un alt măr compatibil, care înflorește în aceeași perioadă. Pe pagina fiecărui produs găsești caracteristicile soiului, vârstele disponibile și prețurile. Combinând soiuri cu perioade diferite de maturare, poți prelungi sezonul de recoltare. Livrăm prin curier în România, cu transport de 30 lei pe comandă."
},

    par: {
  title: "Peri de vânzare",
  intro:
    "Descoperă soiuri de păr pentru grădină și livadă. Compară gustul fructelor, perioada de recoltare, portaltoiul și variantele de vârstă disponibile.",
  seoTitle:
    "Peri de vânzare – soiuri de păr și prețuri | Pomi Fructiferi Online",
  seoDescription:
    "Alege peri pentru grădină și livadă. Compară soiurile, prețurile, perioada de recoltare și cerințele de polenizare. Livrare prin curier în România.",
  seoHeading:
    "Cum alegi soiul de păr pentru grădină sau livadă?",
  seoText:
    "Alege soiul de păr după gustul și textura fructelor, perioada de recoltare și modul în care vrei să le folosești: consum proaspăt, compot sau alte preparate. Dacă dorești fructe pentru păstrare, verifică recomandările specifice soiului privind recoltarea și depozitarea. Consultă cerințele de polenizare și alege, când este necesar, un alt soi compatibil, cu înflorire în aceeași perioadă. Vigoarea pomului și portaltoiul influențează dimensiunile la maturitate și spațiul necesar pentru plantare. Pe pagina fiecărui produs găsești caracteristicile soiului, variantele de vârstă și prețurile disponibile. Combinând soiuri cu perioade diferite de maturare, poți prelungi sezonul de recoltare. Livrăm prin curier în România, cu transport de 30 lei pe comandă."
},

    prun: {
  title: "Pruni de vânzare",
  intro:
    "Descoperă soiuri de prun pentru grădină și livadă. Compară perioada de recoltare, caracteristicile fructelor și variantele de vârstă disponibile.",
  seoTitle:
    "Pruni de vânzare – soiuri de prun și prețuri | Pomi Fructiferi Online",
  seoDescription:
    "Alege pruni pentru grădină și livadă. Compară soiurile, prețurile, perioada de recoltare și cerințele de polenizare. Livrare prin curier în România.",
  seoHeading:
    "Cum alegi soiul de prun pentru grădină sau livadă?",
  seoText:
    "Alege soiul de prun în funcție de modul în care vrei să folosești fructele: consum proaspăt, gem, compot sau uscare. Compară perioada de recoltare, mărimea fructelor, gustul și cât de ușor se desprinde sâmburele. Verifică cerințele de polenizare ale fiecărui soi; unele sunt autofertile, iar altele au nevoie de un polenizator compatibil în apropiere. Spațiul de plantare se stabilește după vigoarea pomului, portaltoi și forma coroanei. Pe pagina fiecărui produs găsești caracteristicile soiului, variantele de vârstă și prețurile disponibile. Alegând soiuri cu perioade diferite de maturare, poți prelungi sezonul de recoltare. Livrăm prin curier în România, cu transport de 30 lei pe comandă."
}
  };

  const content = categoryContent[categorySlug] || {
    title: `${categoryName} de vânzare`,
    intro: `Descoperă soiurile de ${categoryName.toLowerCase()} disponibile pentru grădină și livadă. Compară caracteristicile și alege pomii potriviți pentru spațiul tău.`,
    seoTitle: `${categoryName} de vânzare | Pomi Fructiferi Online`,
    seoDescription: `Descoperă ${categoryName.toLowerCase()} de vânzare pentru grădină și livadă. Compară soiurile disponibile și alege pomii potriviți pentru plantare.`,
    seoHeading: `Cum alegi ${categoryName.toLowerCase()} pentru plantare?`,
    seoText:
      "Atunci când alegi un pom fructifer, ține cont de soi, perioada de recoltare, rezistența la ger, tipul de sol și spațiul disponibil. Pe pagina fiecărui produs găsești informații detaliate despre plantare și îngrijire."
  };

  return `<!DOCTYPE html>
<html lang="ro">

<head>
  <meta charset="UTF-8">

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  >

  <link rel="icon" type="image/png" href="/images/branding/logo-pomifructiferi.png">

  <title>${escapeHtml(content.seoTitle)}</title>

  <meta
    name="description"
    content="${escapeHtml(content.seoDescription)}"
  >

  <link
    rel="canonical"
    href="${SITE_URL}/categorii/${escapeHtml(categorySlug)}/"
  >

  <link
    rel="stylesheet"
    href="/assets/css/style.css"
  >
${GOOGLE_TAG}
</head>

<body>

${createHeader()}

  <main class="catalog-main">

    <nav
      class="breadcrumbs"
      aria-label="Breadcrumb"
    >
      <a href="/">Acasă</a>

      <span>›</span>

      <a href="/produse/">Produse</a>

      <span>›</span>

      <span>${escapeHtml(categoryName)}</span>
    </nav>


    <section class="catalog-hero">

      <p class="catalog-eyebrow">
        Pomi fructiferi
      </p>

      <h1>
        ${escapeHtml(content.title)}
      </h1>

      <p class="catalog-intro">
        ${escapeHtml(content.intro)}
      </p>

      <a
        href="/produse/"
        class="category-back-link"
      >
        ← Vezi toți pomii fructiferi
      </a>

    </section>


    <section class="catalog-products">

      <div class="catalog-heading">

        <div>

          <h2>
            ${escapeHtml(categoryName)} disponibili
          </h2>

          <p>
            ${products.length}
            ${products.length === 1 ? "produs disponibil" : "produse disponibile"}
          </p>

        </div>

      </div>


      <div class="products-grid">
        ${productCards}
      </div>

    </section>


    <section class="catalog-seo-content">

      <h2>
        ${escapeHtml(content.seoHeading)}
      </h2>

      <p>
        ${escapeHtml(content.seoText)}
      </p>

    </section>

  </main>
${createFooter()}
<script src="/assets/js/cart.js"></script>
</body>

</html>`;
}

function createHeader() {
  return `
    <header class="site-header">
      <div class="site-header-inner">

        <a
          href="/"
          class="site-logo"
          aria-label="Pomi Fructiferi Online"
        >
          <img
            src="/images/branding/logo-pomifructiferi.png"
            alt=""
            class="site-logo-image"
          >

          <span class="site-logo-text">
            <span class="site-logo-main">Pomi Fructiferi</span>
            <span class="site-logo-sub">online.ro</span>
          </span>
        </a>

        <nav class="site-nav" aria-label="Navigație principală">
          <a href="/">Acasă</a>

          <div class="nav-dropdown">
            <a href="/produse/" class="nav-dropdown-trigger">
              Produse
            </a>

            <div class="nav-dropdown-menu">
              <a href="/pomi-fructiferi/">Pomi fructiferi</a>
              <a href="/pomi-columnari/">Pomi columnari</a>
              <a href="/vita-de-vie/">Viță de vie</a>
              <a href="/arbusti-fructiferi/">Arbuști fructiferi</a>
              <a href="/plante-aromatice/">Plante aromatice și ornamentale</a>
            </div>
          </div>

          <div class="nav-dropdown">
            <a href="/craciun/" class="nav-dropdown-trigger">Crăciun</a>
            <div class="nav-dropdown-menu">
              <a href="/categorii/brazi-artificiali/">Brazi artificiali</a>
              <a href="/categorii/globuri-personalizate/">Globuri personalizate</a>
              <a href="/categorii/tavite-craciun/">Tăvițe de Crăciun</a>
            </div>
          </div>
          <a href="/servicii/">Servicii</a>
        </nav>

        <a href="/cos/" class="site-cart">
          Coș
          <span class="cart-count" data-cart-count>0</span>
        </a>

      </div>

      <form
        class="site-search"
        action="/produse/"
        method="get"
        role="search"
      >
        <label class="site-search-label" for="product-search">
          Caută în magazin
        </label>

        <div class="site-search-controls">
          <input
            id="product-search"
            name="q"
            type="search"
            placeholder="Caută un produs…"
            maxlength="120"
          >
          <button type="submit">Caută</button>
        </div>
      </form>
    </header>

    <script src="/assets/js/search.js" defer></script>
  `;
}

function createReturnPolicyPage() {
  return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <title>Politica de retur și rambursare | Pomi Fructiferi Online</title>
  <meta
    name="description"
    content="Informații despre returnarea produselor, costurile transportului și rambursarea comenzilor."
  >

  <link rel="canonical" href="${SITE_URL}/politica-de-retur/">
  <link rel="stylesheet" href="/assets/css/style.css">
  ${GOOGLE_TAG}
</head>
<body>
  ${createHeader()}

  <main class="return-policy">
    <h1>Politica de retur și rambursare</h1>

    <p>
      Această politică se aplică comenzilor consumatorilor
      livrate în România prin Pomi Fructiferi Online.
    </p>

    <h2>1. Returul prin răzgândire</h2>
    <p>
      Poți comunica retragerea din cumpărare, fără justificare,
      în 14 zile calendaristice de la primirea produselor.
      Expedierea returului trebuie făcută în cel mult
      14 zile de la comunicarea retragerii.
    </p>

    <h2>2. Cum anunți returul</h2>
    <p>
      Trimite o declarație clară de retragere la
      <a href="mailto:pomifructiferionline@yahoo.com">
        pomifructiferionline@yahoo.com
      </a>.
      Pentru identificarea comenzii, indică numele,
      numărul comenzii și produsele returnate.
      Îți comunicăm prin e-mail instrucțiunile și adresa
      de expediere. Contactarea noastră nu reprezintă
      o cerere de aprobare a dreptului de retragere.
    </p>

    <h2>3. Costul transportului</h2>
    <p>
      La returul prin răzgândire, clientul suportă costul
      direct al transportului returului, conform tarifului
      curierului ales. Nu percepem taxă de restocare.
      Pentru produse greșite, deteriorate la livrare sau
      neconforme din motive imputabile nouă, suportăm
      costurile necesare returnării.
    </p>

    <h2>4. Ambalarea produselor</h2>
    <p>
      Protejează plantele și rădăcinile pentru transport.
      Manipularea peste ceea ce este necesar verificării
      produselor poate determina diminuarea valorii acestora.
      Orice diminuare se evaluează concret și se comunică
      clientului; nu aplicăm o reținere automată.
    </p>

    <h2>5. Rambursarea</h2>
    <p>
      Rambursăm sumele datorate fără întârziere nejustificată,
      în maximum 14 zile de la comunicarea retragerii.
      Putem amâna rambursarea până primim produsele sau
      dovada expedierii, luând în considerare primul
      dintre aceste momente.
    </p>
    <p>
      La retragerea din întreaga comandă rambursăm și costul
      livrării standard inițiale. Suplimentele pentru o
      livrare mai scumpă aleasă de client nu se rambursează.
      Folosim aceeași metodă de plată, dacă nu convenim
      expres altă metodă, fără comisioane pentru client.
      Pentru plata ramburs, convenim cu clientul modalitatea
      de restituire.
    </p>

    <h2>6. Produse greșite sau cu probleme</h2>
    <p>
      Contactează-ne la adresa de e-mail de mai sus.
      Fotografiile ne pot ajuta să evaluăm situația.
      Aplicăm remediile legale pentru neconformitate.
      Termenul de retragere de 14 zile nu limitează
      drepturile legale privind produsele neconforme.
    </p>
  </main>

  ${createFooter()}
</body>
</html>`;
}

function createFooter() {
  return `
    <footer class="site-footer">
      <div class="site-footer-inner">

        <section>
          <h2>Pomi Fructiferi Online</h2>
          <p>
            Pomi fructiferi, pomi columnari, viță de vie
            și arbuști pentru grădina ta.
          </p>
          <a href="/produse/">Descoperă produsele →</a>
          <p>
  <a href="/politica-de-retur/">
    Politica de retur și rambursare
  </a>
</p>

<p>
  <a href="/ghid-plantare-pomi-fructiferi/">
    Ghid de plantare a pomilor fructiferi
  </a>
</p>

<p>
  <a href="/ghid-plantare-vita-de-vie/">
    Ghid de plantare a viței de vie
  </a>
</p>
        </section>

        <section>
          <h2>Contact</h2>

          <ul>
            <li>
              <a href="tel:+40769929982">0769 929 982</a>
            </li>
            <li>
              <a href="mailto:pomifructiferionline@yahoo.com">
                pomifructiferionline@yahoo.com
              </a>
            </li>
          </ul>

        </section>

        <section>
          <h2>Livrare</h2>
          <ul>
            <li>Livrare în România</li>
            <li>Transport: 30 lei / comandă</li>
            <li>Termen estimativ: 2–5 zile lucrătoare</li>
          </ul>

          <p>
            Comenzile primite vineri, sâmbătă și duminică
            se predau curierului luni.
          </p>
        </section>

      </div>

      <div class="site-footer-bottom">
        © ${new Date().getFullYear()} Pomi Fructiferi Online
      </div>
    </footer>

    <script src="/assets/js/lavender-popup.js" defer></script>
    <script src="/assets/js/tawk-mobile.js"></script>
    <!--Start of Tawk.to Script-->
<script type="text/javascript">
var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
(function(){
if (window.location.pathname.startsWith('/admin-comenzi')) return;
var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
s1.async=true;
s1.src='https://embed.tawk.to/6ad70f3a2627ff34c7d8e4ee/1k5c16vt1';
s1.charset='UTF-8';
s1.setAttribute('crossorigin','*');
s0.parentNode.insertBefore(s1,s0);
})();
</script>
<!--End of Tawk.to Script-->
  `;
}

function createFamilyPage(familySlug, products) {
  const familyContent = {
    "pomi-fructiferi": {
  title: "Pomi fructiferi de vânzare",
  eyebrow: "Pentru grădină și livadă",
  intro:
    "Alege dintre soiurile de meri, peri, pruni, cireși, vișini, caiși, piersici, nectarini și gutui disponibile. Compară prețurile, vârstele pomilor și caracteristicile fiecărui soi.",
  seoTitle:
    "Pomi fructiferi de vânzare – soiuri și prețuri | Pomi Fructiferi Online",
  seoDescription:
    "Pomi fructiferi pentru grădină și livadă: meri, peri, pruni, cireși și alte specii. Compară soiurile și prețurile. Livrare prin curier în România."
},

    "pomi-columnari": {
      title: "Pomi columnari",
      eyebrow: "Catalog",
      intro:
        "Descoperă soiurile de pomi columnari, potrivite pentru grădini mici, curți și spații unde dorești pomi productivi cu dezvoltare compactă.",
      seoTitle: "Pomi columnari de vânzare | Pomi Fructiferi Online",
      seoDescription:
        "Descoperă pomi columnari de vânzare pentru grădini și spații mici. Alege dintre meri, peri, pruni, cireși și alte specii columnare."
    },

    "vita-de-vie": {
      title: "Viță de vie",
      eyebrow: "Catalog",
      intro:
        "Descoperă soiurile de viță de vie disponibile: soiuri de masă, soiuri pentru vin și soiuri hibride sau rezistente.",
      seoTitle: "Viță de vie de vânzare | Pomi Fructiferi Online",
      seoDescription:
        "Descoperă soiuri de viță de vie de vânzare, altoite și atent selecționate pentru grădină și plantații."
    },

    "plante-aromatice": {
      title: "Plante aromatice și ornamentale",
      eyebrow: "Catalog",
      intro: "Descoperă lavanda Sevtopolis pentru grădini aromatice și borduri parfumate.",
      seoTitle: "Lavandă și plante aromatice | Pomi Fructiferi Online",
      seoDescription: "Butași de lavandă Sevtopolis, 25 lei/butaș. Descoperă plantele aromatice disponibile în catalog."
    },
    "arbusti-fructiferi": {
      title: "Arbuști fructiferi",
      eyebrow: "Catalog",
      intro:
        "Descoperă arbuști fructiferi pentru grădină și plantații, soiuri productive și ușor de integrat în spații de diferite dimensiuni.",
      seoTitle: "Arbuști fructiferi de vânzare | Pomi Fructiferi Online",
      seoDescription:
        "Descoperă arbuști fructiferi de vânzare pentru grădină și plantații."
    }
  };

 const content = familyContent[familySlug] || {
  title: familySlug.replaceAll("-", " "),
  eyebrow: "Catalog",
  intro: "Descoperă produsele disponibile în această categorie.",
  seoTitle: `${familySlug.replaceAll("-", " ")} | Pomi Fructiferi Online`,
  seoDescription: "Descoperă produsele disponibile în catalogul nostru."
};

const categorySectionTitle =
  familySlug === "vita-de-vie"
    ? "Alege după tip"
    : "Alege după specie";

const subcategories = groupProducts(products, "subcategory");

  const categoryCards = Object.entries(subcategories)
    .map(([subcategorySlug, categoryProducts]) => {
      const categoryName = getCategoryName(subcategorySlug);

      return `
        <a
          href="/categorii/${escapeHtml(subcategorySlug)}/"
          class="home-category-card"
        >
          <span class="home-category-name">
            ${escapeHtml(categoryName)}
          </span>

          <span class="home-category-link">
            ${categoryProducts.length}
            ${categoryProducts.length === 1 ? "produs" : "produse"}
            →
          </span>
        </a>
      `;
    })
    .join("");

  const productCards = products
    .map((product) => createProductCard(product))
    .join("");

  return `<!DOCTYPE html>
<html lang="ro">

<head>
  <meta charset="UTF-8">
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  >

<link rel="icon" type="image/png" href="/images/branding/logo-pomifructiferi.png">

  <title>${escapeHtml(content.seoTitle)}</title>

  <meta
    name="description"
    content="${escapeHtml(content.seoDescription)}"
  >

  <link
    rel="canonical"
    href="${SITE_URL}/${escapeHtml(familySlug)}/"
  >

  <link
    rel="stylesheet"
    href="/assets/css/style.css"
  >
${GOOGLE_TAG}
</head>

<body>

${createHeader()}

<main class="catalog-main">

  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="/">Acasă</a>
    <span>›</span>
    <span>${escapeHtml(content.title)}</span>
  </nav>


  <section class="catalog-hero">

    <p class="catalog-eyebrow">
      ${escapeHtml(content.eyebrow)}
    </p>

    <h1>
      ${escapeHtml(content.title)}
    </h1>

    <p class="catalog-intro">
      ${escapeHtml(content.intro)}
    </p>

  </section>


  <section class="home-section">

    <div class="home-section-heading">

      <p class="home-eyebrow">
        Categorii
      </p>

      <h2>
  ${escapeHtml(categorySectionTitle)}
</h2>

      <p>
        Găsește rapid produsele potrivite pentru grădina
        sau livada ta.
      </p>

    </div>

    <div class="home-category-grid">
      ${categoryCards}
    </div>

  </section>


  <section class="catalog-products">

    <div class="catalog-heading">

      <div>
        <h2>Produse disponibile</h2>

        <p>
          ${products.length}
          ${products.length === 1 ? "produs disponibil" : "produse disponibile"}
        </p>
      </div>

    </div>

    <div class="products-grid">
      ${productCards}
    </div>

  </section>

  ${familySlug === "pomi-fructiferi" ? `
  <section class="home-section">
    <h2>Cum alegi pomii fructiferi pentru grădina ta?</h2>
    <p>
      Începe cu spațiul disponibil, expunerea la soare și
      condițiile de sol. Compară vigoarea pomului și portaltoiul,
      deoarece acestea influențează dimensiunile la maturitate.
      Distanțele de plantare se aleg în funcție de aceste
      caracteristici și de forma coroanei.
    </p>

    <h2>Alege soiurile după fructe și perioada de recoltare</h2>
    <p>
      În categoria <a href="/categorii/mar/">meri</a> poți
      compara gustul, perioada de recoltare și capacitatea
      de păstrare a fructelor. Descoperă și soiurile de
      <a href="/categorii/par/">peri</a>,
      <a href="/categorii/prun/">pruni</a> și
      <a href="/categorii/cires/">cireși</a>.
      Combinarea soiurilor cu perioade diferite de maturare
      poate prelungi sezonul de recoltare.
    </p>

    <h2>Verifică polenizarea înainte de comandă</h2>
    <p>
      Unele soiuri sunt autofertile, iar altele au nevoie
      de un soi polenizator compatibil, cu înflorire în aceeași
      perioadă. Consultă informațiile de pe pagina produsului
      și cere recomandări dacă alegi pomi pentru o livadă nouă.
    </p>

    <h2>Vârste, prețuri și livrare</h2>
    <p>
      Pe pagina fiecărui produs găsești variantele de vârstă
      disponibile, prețul și informațiile despre plantare.
      Vârsta pomului nu garantează singură momentul primei
      recolte: fructificarea depinde și de soi, portaltoi
      și îngrijire.
    </p>
    <p>
      Livrăm prin curier în România. Transportul costă
      30 lei pe comandă, iar termenul estimativ este de
      2–5 zile lucrătoare. Pentru ajutor în alegerea soiurilor,
      sună la <a href="tel:+40769929982">0769 929 982</a>.
    </p>
  </section>
` : ""}

</main>
${createFooter()}
<script src="/assets/js/cart.js"></script>
</body>
</html>`;
}

function createHomePage(products) {
  const featuredProducts = products
    .filter((product) => product.featured === "true")
    .slice(0, 6);

  const featuredCards = featuredProducts
    .map((product) => createProductCard(product))
    .join("");

    const familyCards = [
  {
    slug: "pomi-fructiferi",
    name: "Pomi fructiferi",
    description: "Meri, peri, pruni și alte specii pentru grădină și livadă."
  },
  {
    slug: "pomi-columnari",
    name: "Pomi columnari",
    description: "Pomi compacți și productivi, potriviți pentru spații mai mici."
  },
  {
    slug: "vita-de-vie",
    name: "Viță de vie",
    description: "Soiuri de masă și soiuri pentru vin."
  },
  {
    slug: "arbusti-fructiferi",
    name: "Arbuști fructiferi",
    description: "Zmeur, afin, mur și alte specii pentru grădină."
  },
  { slug: "plante-aromatice", name: "Plante aromatice și ornamentale", description: "Lavandă Sevtopolis pentru grădini și borduri parfumate." }
];

const familyCardsHtml = familyCards
  .map((family) => {
    const familyProducts = products.filter(
      (product) => product.family === family.slug
    );

    return `
      <a href="/${family.slug}/" class="home-category-card">

        <span class="home-category-name">
          ${family.name}
        </span>

        <span class="home-category-description">
          ${family.description}
        </span>

        <span class="home-category-link">
          ${familyProducts.length}
          ${familyProducts.length === 1 ? "produs" : "produse"}
          →
        </span>

      </a>
    `;
  })
  .join("");

  return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta name="google-site-verification" content="iJ1qEGSNZly9jkkc0bK40Y6ogn20LOnjIuUddyKKiBs" />
  <meta name="google-site-verification" content="-RwVkXYy7AYIZ9Ytezd0U2w2W1dtH05femxqjU2tUJQ" />
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="/images/branding/logo-pomifructiferi.png">

  <title>Pomi fructiferi de vânzare | Pomi Fructiferi Online</title>

  <meta
    name="description"
    content="Pomi fructiferi, soiuri pentru grădină și livadă, material săditor atent selecționat și informații complete pentru plantare și îngrijire."
  >

  <link rel="canonical" href="${SITE_URL}/">
  <link rel="stylesheet" href="/assets/css/style.css">
${GOOGLE_TAG}
</head>

<body>

${createHeader()}

  <main>

    <section class="home-hero">
      <div class="home-hero-content">

        <p class="home-eyebrow">
          Pomi sănătoși • recolte bogate
        </p>

        <h1>
          Pomi fructiferi pentru grădini și livezi productive
        </h1>

        <p class="home-hero-text">
          Descoperă soiuri de pomi fructiferi atent selecționate,
          potrivite pentru grădini, livezi și plantații.
          Informații clare despre plantare, îngrijire și recoltare.
        </p>

        <div class="home-hero-actions">
          <a href="/produse/" class="home-primary-button">
            Vezi produsele
          </a>

          <a href="/servicii/" class="home-secondary-button">
            Vezi serviciile
          </a>
        </div>

      </div>
    </section>


    <section class="home-section">
      <div class="home-section-heading">

        <p class="home-eyebrow">
  Catalog
</p>

<h2>
  Alege categoria potrivită
</h2>

<p>
  Descoperă plantele disponibile pentru grădină, livadă sau plantație.
</p>

      </div>

        <div class="home-category-grid">
  ${familyCardsHtml}
</div>

    </section>


    ${
      featuredProducts.length
        ? `
        <section class="home-section home-featured">

          <div class="home-section-heading home-heading-row">

            <div>
              <p class="home-eyebrow">
                Recomandările noastre
              </p>

              <h2>
                Produse recomandate
              </h2>
            </div>

            <a href="/produse/" class="home-view-all">
              Vezi toate produsele →
            </a>

          </div>

          <div class="products-grid">
            ${featuredCards}
          </div>

        </section>
        `
        : ""
    }


    <section class="home-section">

      <div class="home-section-heading">

        <p class="home-eyebrow">
          De ce noi
        </p>

        <h2>
          Tot ce ai nevoie pentru o plantare reușită
        </h2>

      </div>

      <div class="home-benefits">

        <article class="home-benefit">
          <h3>Material săditor de calitate</h3>
          <p>
            Pomi atent selecționați, pregătiți pentru plantare
            și dezvoltare sănătoasă.
          </p>
        </article>

        <article class="home-benefit">
          <h3>Informații clare</h3>
          <p>
            Pentru fiecare soi găsești date despre plantare,
            recoltare, sol, expunere și îngrijire.
          </p>
        </article>

        <article class="home-benefit">
          <h3>Livrare în țară</h3>
          <p>
            Pregătim plantele corespunzător pentru transport
            și livrare în condiții bune.
          </p>
        </article>

      </div>

    </section>


    <section class="home-services">

      <div class="home-services-content">

        <p class="home-eyebrow">
          Servicii
        </p>

        <h2>
          Servicii pentru livezi și plantații
        </h2>

        <p>
          Oferim servicii pentru înființarea și întreținerea
          livezilor și plantațiilor: plantare, tăieri,
          tratamente și consultanță.
        </p>

        <a href="/servicii/" class="home-primary-button">
          Descoperă serviciile
        </a>

      </div>

    </section>


    <section class="home-section home-seo">

      <h2>
        Pomi fructiferi pentru grădină și livadă
      </h2>

      <p>
        Alegerea pomilor fructiferi potriviți începe cu soiul,
        condițiile de plantare și spațiul disponibil.
        În catalogul nostru poți compara caracteristicile
        diferitelor soiuri și poți găsi informații utile despre
        perioada de recoltare, rezistența la ger,
        tipul de sol și îngrijirea recomandată.
      </p>

    </section>

  </main>
${createFooter()}
<script src="/assets/js/cart.js"></script>
</body>
</html>`;
}

function createCartPage(products) {
  const productsJson = JSON.stringify(
    products.map((product) => ({
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      image_1: product.image_1,
      product_type: product.product_type,
      family: product.family,
      variants: product.variants,
      stock: Number(product.stock),
    }))
  ).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="/images/branding/logo-pomifructiferi.png">

  <title>Coș de cumpărături | Pomi Fructiferi Online</title>
  <meta name="robots" content="noindex">
  <meta
    name="description"
    content="Vezi produsele adăugate în coș și modifică cantitățile."
  >

  <link rel="stylesheet" href="/assets/css/style.css">
${GOOGLE_TAG}
</head>

<body>

  ${createHeader()}

  <main class="cart-page">
    <div class="container">

      <nav class="breadcrumb">
        <a href="/">Acasă</a>
        <span>›</span>
        <span>Coș</span>
      </nav>

      <section class="cart-header">
        <span class="eyebrow">COMANDA TA</span>

        <h1>Coș de cumpărături</h1>

        <p>
          Verifică produsele și modifică numărul de bucăți înainte de comandă.
        </p>
      </section>

      <section class="cart-layout">

        <div>
          <div id="cart-items"></div>
        </div>

        <aside class="cart-summary">
          <h2>Sumar comandă</h2>

          <div class="cart-summary-row">
            <span>Produse</span>
            <strong id="cart-summary-count">0 buc.</strong>
          </div>

          <div class="cart-summary-row">
  <span>Transport</span>
  <strong id="cart-shipping">0.00 lei</strong>
</div>

          <div class="cart-summary-row cart-summary-total">
            <span>Total</span>
            <strong id="cart-total">0.00 lei</strong>
          </div>

          <a
  href="/checkout/"
  class="cart-checkout-button"
  id="cart-checkout-button"
>
  Continuă comanda
</a>
        </aside>

      </section>

    </div>
  </main>
${createFooter()}

  <script>
    window.PRODUCTS = ${productsJson};
  </script>

  <script src="/assets/js/cart.js"></script>

</body>
</html>`;
}

function createCheckoutPage(products) {
  const productsJson = JSON.stringify(
    products.map((product) => ({
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      image_1: product.image_1,
      product_type: product.product_type,
      family: product.family,
      variants: product.variants,
      stock: Number(product.stock),
    }))
  ).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="/images/branding/logo-pomifructiferi.png">

  <title>Finalizare comandă | Pomi Fructiferi Online</title>
  <meta name="robots" content="noindex">

  <meta
    name="description"
    content="Completează datele pentru finalizarea comenzii."
  >

  <link rel="stylesheet" href="/assets/css/style.css">
${GOOGLE_TAG}
</head>

<body>

  ${createHeader()}

  <main class="checkout-page">
    <div class="container">

      <nav class="breadcrumb">
        <a href="/">Acasă</a>
        <span>›</span>
        <a href="/cos/">Coș</a>
        <span>›</span>
        <span>Finalizare comandă</span>
      </nav>

      <section class="checkout-header">
        <span class="eyebrow">FINALIZARE COMANDĂ</span>

        <h1>Date pentru livrare</h1>

        <p>
          Completează informațiile de mai jos pentru pregătirea și livrarea comenzii.
        </p>
      </section>

      <div class="checkout-layout">

        <form
          id="checkout-form"
          class="checkout-form"
          novalidate
        >

          <h2>Date client</h2>

          <div class="checkout-fields">

            <div class="checkout-field">
              <label for="customer-name">
                Nume și prenume *
              </label>

              <input
                type="text"
                id="customer-name"
                name="name"
                autocomplete="name"
                required
              >
            </div>

            <div class="checkout-field">
              <label for="customer-phone">
                Telefon *
              </label>

              <input
                type="tel"
                id="customer-phone"
                name="phone"
                autocomplete="tel"
                required
              >
            </div>

            <div class="checkout-field">
              <label for="customer-email">
                Email
              </label>

              <input
                type="email"
                id="customer-email"
                name="email"
                autocomplete="email"
              >
            </div>

            <div class="checkout-field">
  <label for="customer-county">
    Județ *
  </label>

  <select
    id="customer-county"
    name="county"
    required
  >
    <option value="">
      Alege județul
    </option>
  </select>
</div>

           <div class="checkout-field">
  <label for="customer-city">
    Localitate *
  </label>

  <select
    id="customer-city"
    name="city"
    required
    disabled
  >
    <option value="">
      Alege mai întâi județul
    </option>
  </select>
</div>

<div class="checkout-field">
  <label for="customer-postal-code">
    Cod poștal *
  </label>

  <input
    type="text"
    id="customer-postal-code"
    name="postal_code"
    autocomplete="postal-code"
    inputmode="numeric"
    maxlength="6"
    placeholder="Ex: 400001"
    required
  >
</div>

            <div class="checkout-field checkout-field-full">
              <label for="customer-address">
                Adresă *
              </label>

              <input
                type="text"
                id="customer-address"
                name="address"
                autocomplete="street-address"
                required
              >
            </div>

            <div class="checkout-field checkout-field-full">
              <label for="customer-notes">
                Observații
              </label>

              <textarea
                id="customer-notes"
                name="notes"
                rows="5"
                placeholder="Ex: sunați înainte de livrare"
              ></textarea>
            </div>

          </div>

          <label class="checkout-consent">
            <input
              type="checkbox"
              name="terms"
              required
            >

            <span>
              Confirm că datele introduse sunt corecte și doresc trimiterea comenzii.
            </span>
          </label>

          <div
            id="checkout-error"
            class="checkout-error"
            hidden
          ></div>

          <button
            type="submit"
            class="checkout-submit-button"
          >
            Trimite comanda
          </button>

        </form>

       <aside class="checkout-summary">
  <h2>Comanda ta</h2>

  <p>
  <strong>Metoda de plată: ramburs</strong><br>
  Plata se face la primirea coletului.
</p>

<p>
  Comanda minimă este de <strong>120 lei în produse</strong>.
  Transportul de 30 lei se adaugă separat.
</p>

<p
  id="checkout-minimum-message"
  role="status"
  hidden
></p>

  <div id="checkout-items"></div>

  <div class="checkout-summary-row">
    <span>Transport</span>
    <strong id="checkout-shipping">
      30.00 lei
    </strong>
  </div>

  <div class="checkout-total-row">
    <span>Total</span>
    <strong id="checkout-total">
      0.00 lei
    </strong>
  </div>
</aside>

      </div>

    </div>
  </main>
${createFooter()}

  <script>
    window.PRODUCTS = ${productsJson};
  </script>

  <script src="/assets/js/cart.js"></script>
  <script src="/assets/js/checkout.js"></script>

</body>
</html>`;
}

function generateOrderSuccessPage() {
  const pageHtml = `
<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="/images/branding/logo-pomifructiferi.png">

  <title>Comandă trimisă | Pomi Fructiferi Online</title>
  <meta name="robots" content="noindex">

  <link rel="stylesheet" href="/assets/css/style.css">
${GOOGLE_TAG}
</head>

<body>

  ${createHeader()}

  <main class="order-success-page">
    <div class="container">

      <section class="order-success-card">

        <div class="order-success-icon">
          ✓
        </div>

        <p class="eyebrow">
          COMANDĂ ÎNREGISTRATĂ
        </p>

        <h1>
          Mulțumim pentru comandă!
        </h1>

        <p class="order-success-text">
          Comanda ta a fost înregistrată cu succes.
        </p>

        <div class="order-success-details">

          <div>
            <span>Număr comandă</span>
            <strong id="success-order-number">
              —
            </strong>
          </div>

          <div>
            <span>Total comandă</span>
            <strong id="success-order-total">
              —
            </strong>
          </div>

        </div>

        <a href="/produse/" class="button button-primary">
          Continuă cumpărăturile
        </a>

      </section>

    </div>
  </main>
${createFooter()}

  <script src="/assets/js/order-success.js"></script>

</body>
</html>
  `;

  const outputDir = path.join(
    distPath,
    "comanda-trimisa"
  );

  fs.mkdirSync(outputDir, {
    recursive: true,
  });

  fs.writeFileSync(
    path.join(outputDir, "index.html"),
    pageHtml
  );

  console.log(
    "Generat: /comanda-trimisa/"
  );
}

function generateAdminOrdersPage(products) {
  const adminProductsJson = JSON.stringify(
    products.map((product) => ({
      slug: product.slug,
      image_1: product.image_1,
    }))
  ).replace(/</g, "\\u003c");

  const pageHtml = `
<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <link
    rel="icon"
    type="image/png"
    href="/images/branding/logo-pomifructiferi.png"
  >

  <title>Administrare comenzi | Pomi Fructiferi Online</title>
  <meta name="robots" content="noindex">

  <link
    rel="stylesheet"
    href="/assets/css/style.css"
  >
${GOOGLE_TAG}
</head>

<body>

  ${createHeader()}

  <main class="admin-orders-page">
    <div class="container">

      <section
        class="admin-login-card"
        id="admin-login-card"
      >
        <p class="eyebrow">
          ADMINISTRARE
        </p>

        <h1>
          Comenzi
        </h1>

        <p>
          Introdu parola de administrare pentru a vedea comenzile.
        </p>

        <form id="admin-login-form">
          <label for="admin-token">
            Parolă
          </label>

          <input
            type="password"
            id="admin-token"
            autocomplete="current-password"
            required
          >

          <button
            type="submit"
            class="button button-primary"
          >
            Intră în administrare
          </button>

          <div
            id="admin-login-error"
            class="checkout-error"
            hidden
          ></div>
        </form>
      </section>

      <section
        id="admin-orders-panel"
        class="admin-orders-panel"
        hidden
      >
        <div class="admin-orders-header">
          <div>
            <p class="eyebrow">
              ADMINISTRARE
            </p>

            <h1>
              Comenzi
            </h1>
          </div>

          <div class="admin-orders-actions">
            <button
              type="button"
              id="admin-refresh-orders"
              class="button"
            >
              Reîncarcă
            </button>

            <button
              type="button"
              id="admin-logout"
              class="button"
            >
              Ieșire
            </button>
          </div>
        </div>

        <div
          id="admin-orders-status"
          class="admin-orders-status"
        >
          Se încarcă comenzile...
        </div>

        <div
          id="admin-orders-list"
          class="admin-orders-list"
        ></div>
      </section>

    </div>
  </main>
${createFooter()}

  <script>
  window.ADMIN_PRODUCTS = ${adminProductsJson};
</script>

<script src="/assets/js/admin-orders.js"></script>

</body>
</html>
  `;

  const outputDir = path.join(
    distPath,
    "admin-comenzi"
  );

  fs.mkdirSync(outputDir, {
    recursive: true,
  });

  fs.writeFileSync(
    path.join(outputDir, "index.html"),
    pageHtml,
    "utf8"
  );

  console.log(
    "Generat: /admin-comenzi/"
  );
}

function createServicesPage() {
  return `<!DOCTYPE html>
<html lang="ro">

<head>
  <meta charset="UTF-8">
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  >

  <link
    rel="icon"
    type="image/png"
    href="/images/branding/logo-pomifructiferi.png"
  >

  <title>Servicii pentru livezi și plantații | Pomi Fructiferi Online</title>

  <meta
    name="description"
    content="Servicii profesionale pentru livezi și plantații: plantare pomi fructiferi, tăieri, tratamente fitosanitare și înființare plantații viticole."
  >

  <link
    rel="canonical"
    href="${SITE_URL}/servicii/"
  >

  <link
    rel="stylesheet"
    href="/assets/css/style.css"
  >
${GOOGLE_TAG}
</head>

<body>

  ${createHeader()}

  <main class="services-page">

    <section class="services-hero">

      <p class="home-eyebrow">
        Servicii profesionale
      </p>

      <h1>
        Servicii pentru livezi și plantații
      </h1>

      <p class="services-hero-text">
        Oferim servicii pentru înființarea și întreținerea
        livezilor și plantațiilor, de la plantare până la
        lucrările de întreținere.
      </p>

    </section>


    <section class="services-section">

      <div class="services-grid">

        <article class="service-card">
          <div class="service-icon">🌱</div>

          <h2>Plantare livezi</h2>

          <p>
            Plantăm livezi de pomi fructiferi profesional,
            cu material săditor de calitate și atenție la
            condițiile specifice terenului.
          </p>
        </article>


        <article class="service-card">
          <div class="service-icon">✂️</div>

          <h2>Tăieri livezi</h2>

          <p>
            Efectuăm tăieri de formare și întreținere pentru
            dezvoltarea unei coroane sănătoase și obținerea
            unor producții bune.
          </p>
        </article>


        <article class="service-card">
          <div class="service-icon">💧</div>

          <h2>Tratamente livezi</h2>

          <p>
            Realizăm lucrări și tratamente fitosanitare
            pentru protecția pomilor și menținerea unei
            livezi sănătoase.
          </p>
        </article>


        <article class="service-card">
          <div class="service-icon">🍇</div>

          <h2>Plantații viticole</h2>

          <p>
            Oferim servicii pentru înființarea plantațiilor
            viticole și alegerea materialului săditor
            potrivit proiectului.
          </p>
        </article>

      </div>

    </section>


    <section class="services-contact">

      <p class="home-eyebrow">
        Ai nevoie de ajutor?
      </p>

      <h2>
        Cere o ofertă pentru lucrarea ta
      </h2>

      <p>
        Spune-ne ce tip de lucrare dorești, suprafața
        aproximativă și localitatea, iar noi putem discuta
        detaliile proiectului.
      </p>

      <div class="services-phone-buttons">

  <a href="tel:0769929982" class="home-primary-button">
    Sună: 0769 929 982
  </a>
</div>

    </section>

  </main>
${createFooter()}

  <script src="/assets/js/cart.js"></script>

</body>
</html>`;
}

function writeSeoFiles() {
  const urls = new Set();
  const excludedPaths = [
    "/cos/",
    "/checkout/",
    "/comanda-plasata/",
    "/comanda-finalizata/",
    "/admin-comenzi/"
  ];

  function scanFolder(folder) {
    for (const entry of fs.readdirSync(folder, {
      withFileTypes: true
    })) {
      const fullPath = path.join(folder, entry.name);

      if (entry.isDirectory()) {
        scanFolder(fullPath);
        continue;
      }

      if (!entry.name.endsWith(".html")) continue;

      const html = fs.readFileSync(fullPath, "utf8");

      const tags = html.match(/<meta\b[^>]*>/gi) || [];
      const noindex = tags.some(tag =>
        /name\s*=\s*["']robots["']/i.test(tag) &&
        /content\s*=\s*["'][^"']*\bnoindex\b/i.test(tag)
      );

      if (noindex) continue;

      const links = html.match(/<link\b[^>]*>/gi) || [];
      const canonical = links.find(tag =>
        /rel\s*=\s*["']canonical["']/i.test(tag)
      );

      const href = canonical?.match(
        /href\s*=\s*["']([^"']+)["']/i
      );

      if (!href) continue;

      const url = new URL(
        href[1].replace(/&amp;/g, "&"),
        SITE_URL
      );

      if (url.origin !== new URL(SITE_URL).origin) continue;

      if (excludedPaths.some(p =>
        url.pathname === p.slice(0, -1) ||
        url.pathname.startsWith(p)
      )) continue;

      url.search = "";
      url.hash = "";
      urls.add(url.href);
    }
  }

  scanFolder(distPath);

  const entries = [...urls].sort().map(url =>
    `  <url><loc>${escapeHtml(url)}</loc></url>`
  ).join("\n");

  fs.writeFileSync(
    path.join(distPath, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`,
    "utf8"
  );

  fs.writeFileSync(
    path.join(distPath, "robots.txt"),
    `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`,
    "utf8"
  );

  console.log(`Sitemap generat: ${urls.size} pagini`);
}

function generatePlantingGuides() {
  const guides = [
    {
      slug: "ghid-plantare-pomi-fructiferi",
      title: "Plantarea pomilor fructiferi",
      description:
        "Ghid pentru plantarea pomilor fructiferi: alegerea locului, pregătirea rădăcinilor, udarea și îngrijirea după plantare.",
      catalog: "/pomi-fructiferi/",
      catalogText: "Vezi pomii fructiferi disponibili",
      sections: [
        {
          title: "Când se plantează pomii fructiferi?",
          text:
            "Pomii cu rădăcină nudă se plantează în perioada de repaus vegetativ, după căderea frunzelor sau primăvara înainte de pornirea în vegetație. Alege o zi în care solul nu este înghețat și nu este îmbibat cu apă."
        },
        {
          title: "Alegerea locului și a distanțelor",
          text:
            "Alege un loc luminos, cu sol bine drenat. Distanțele dintre pomi și dintre rânduri depind de specie, portaltoi, vigoare și forma coroanei. Pomii columnari, pomii pe portaltoi de vigoare mică și nucii au cerințe diferite. Verifică recomandarea pentru produsul cumpărat înainte să stabilești schema de plantare."
        },
        {
          title: "Pregătirea rădăcinilor",
          text:
            "Păstrează rădăcinile protejate de uscare până la plantare. Îndepărtează porțiunile rupte sau deteriorate. Dacă rădăcinile sunt uscate, hidratează-le înainte de plantare, conform instrucțiunilor primite pentru materialul săditor."
        },
        {
          title: "Groapa și adâncimea de plantare",
          text:
            "Sapă o groapă suficient de largă pentru ca rădăcinile să stea răsfirate, fără îndoire sau înghesuire. Așază coletul, zona de trecere dintre rădăcini și trunchi, la nivelul solului. La pomii altoiți, punctul de altoire trebuie să rămână deasupra solului și după tasare."
        },
        {
          title: "Acoperirea rădăcinilor și udarea",
          text:
            "Acoperă rădăcinile cu pământ mărunțit și tasează moderat. Udă bine după plantare pentru ca pământul să se așeze în jurul rădăcinilor. Adaptează cantitatea de apă la sol și umiditate, fără să menții apa băltită."
        },
        {
          title: "Susținerea și îngrijirea",
          text:
            "Montează un tutore dacă pomul sau portaltoiul necesită susținere. Folosește o legătură care nu rănește scoarța. Urmărește umiditatea solului și îndepărtează buruienile din jurul pomului. Tăierile de plantare se stabilesc după specie și forma de conducere; nu aplica aceeași tăiere tuturor pomilor."
        },
        {
          title: "Greșeli de evitat",
          text:
            "Nu îngropa punctul de altoire, nu lăsa rădăcinile să se usuce și nu planta într-un loc unde apa băltește. Nu pune gunoi de grajd proaspăt în contact direct cu rădăcinile."
        }
      ]
    },
    {
      slug: "ghid-plantare-vita-de-vie",
      title: "Plantarea viței de vie",
      description:
        "Ghid pentru plantarea viței de vie: alegerea locului, pregătirea plantei, adâncimea de plantare și îngrijirea după plantare.",
      catalog: "/vita-de-vie/",
      catalogText: "Vezi soiurile de viță de vie",
      sections: [
        {
          title: "Alegerea locului",
          text:
            "Alege un loc însorit, cu sol bine drenat. Evită zonele în care apa băltește și locurile expuse acumulării de aer rece. Dacă plantezi lângă o clădire, verifică umiditatea solului: streașina poate împiedica apa de ploaie să ajungă la plantă."
        },
        {
          title: "Distanțele și susținerea",
          text:
            "Stabilește distanțele înainte de plantare, în funcție de soi, vigoare și sistemul de conducere: spalier, araci sau pergolă. Prevede spațiu pentru dezvoltarea plantei și pentru lucrările de întreținere. Cere recomandări pentru soiul și sistemul ales."
        },
        {
          title: "Pregătirea materialului săditor",
          text:
            "Desfă ambalajul cu grijă și protejează rădăcinile de uscare. Îndepărtează doar porțiunile deteriorate. Pentru plantele cu rădăcină nudă, respectă instrucțiunile furnizorului privind hidratarea. La plantele în ghiveci, udă balotul înainte de plantare."
        },
        {
          title: "Groapa de plantare",
          text:
            "Sapă o groapă suficient de mare pentru a distribui rădăcinile natural, fără îndoire. Dimensiunea se adaptează rădăcinilor sau balotului plantei; nu este necesară o suprafață fixă de un metru pătrat pentru fiecare plantă."
        },
        {
          title: "Așezarea plantei",
          text:
            "La vița altoită, păstrează punctul de altoire deasupra nivelului final al solului și ține cont de tasarea pământului. Pentru materialul nealtoit sau crescut în ghiveci, urmează indicațiile specifice produsului. Acoperă rădăcinile cu pământ mărunțit și tasează moderat."
        },
        {
          title: "Udarea și îngrijirea",
          text:
            "Udă după plantare și urmărește umiditatea solului în perioada de prindere. Adaptează udarea la precipitații și tipul de sol. Montează susținerea necesară și păstrează zona din jurul plantei fără buruieni."
        },
        {
          title: "Protecția în sezonul rece",
          text:
            "Protecția plantelor tinere se adaptează soiului, temperaturilor locale și momentului plantării. Cere instrucțiuni privind mușuroirea și îndepărtarea protecției primăvara, în special pentru vița altoită."
        },
        {
          title: "Greșeli de evitat",
          text:
            "Nu lăsa rădăcinile expuse la soare sau vânt și nu planta în sol înghețat ori îmbibat cu apă. Nu pune gunoi de grajd proaspăt în contact direct cu rădăcinile."
        }
      ]
    }
  ];

  for (const guide of guides) {
    const sectionsHtml = guide.sections.map(section => `
      <section class="product-section">
        <h2>${escapeHtml(section.title)}</h2>
        <p>${escapeHtml(section.text)}</p>
      </section>
    `).join("");

    const pageHtml = `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(guide.title)} | Pomi Fructiferi Online</title>
  <meta name="description" content="${escapeHtml(guide.description)}">
  <link rel="canonical" href="${SITE_URL}/${guide.slug}/">
  <link rel="icon" type="image/png" href="/images/branding/logo-pomifructiferi.png">
  <link rel="stylesheet" href="/assets/css/style.css">
  ${GOOGLE_TAG}
</head>
<body>
  ${createHeader()}

  <main class="catalog-main">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Acasă</a>
      <span>›</span>
      <span>${escapeHtml(guide.title)}</span>
    </nav>

    <article>
      <header class="catalog-hero">
        <p class="catalog-eyebrow">Ghid de plantare</p>
        <h1>${escapeHtml(guide.title)}</h1>
        <p class="catalog-intro">${escapeHtml(guide.description)}</p>
      </header>

      ${sectionsHtml}

      <section class="product-section">
        <h2>Ai nevoie de ajutor pentru plantare?</h2>
        <p>
          Pentru recomandări despre produsul cumpărat,
          sună la <a href="tel:+40769929982">0769 929 982</a>.
        </p>
        <a href="${guide.catalog}" class="home-primary-button">
          ${escapeHtml(guide.catalogText)}
        </a>
      </section>
    </article>
  </main>

  ${createFooter()}
  <script src="/assets/js/cart.js"></script>
</body>
</html>`;

    const folder = path.join(distPath, guide.slug);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(
      path.join(folder, "index.html"),
      pageHtml,
      "utf8"
    );
    console.log(`Generat: /${guide.slug}/`);
  }
}


function generateChristmasPages(products) {
  const categories = [
    { slug: "brazi-artificiali", name: "Brazi artificiali",
      intro: "Descoperă brazi artificiali pentru decorul de Crăciun. Compară dimensiunile, materialele și aspectul fiecărui model." },
    { slug: "globuri-personalizate", name: "Globuri personalizate",
      intro: "Globuri personalizate pentru brad și cadouri de Crăciun. Alege modelul preferat și consultă opțiunile de personalizare." },
    { slug: "tavite-craciun", name: "Tăvițe de Crăciun", intro: "Tăvițe decorative din lemn pentru seara de Ajun, cu spații ilustrate pentru bunătățile Moșului și ale renilor." }
  ];
  const christmasProducts = products.filter(product =>
    categories.some(category => category.slug === product.subcategory)
  );
  function page(title, intro, route, body, isCategory) {
    return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} | Pomi Fructiferi Online</title>
  <meta name="description" content="${escapeHtml(intro)}">
  <link rel="canonical" href="${SITE_URL}${route}">
  <link rel="icon" type="image/png" href="/images/branding/logo-pomifructiferi.png">
  <link rel="stylesheet" href="/assets/css/style.css">
  ${GOOGLE_TAG}
</head>
<body>
  ${createHeader()}
  <main class="catalog-main">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Acasă</a><span>›</span>
      ${isCategory ? '<a href="/craciun/">Crăciun</a><span>›</span>' : ""}
      <span>${escapeHtml(title)}</span>
    </nav>
    <section class="catalog-hero">
      <p class="catalog-eyebrow">Sărbători de iarnă</p>
      <h1>${escapeHtml(title)}</h1>
      <p class="catalog-intro">${escapeHtml(intro)}</p>
    </section>
    ${body}
  </main>
  ${createFooter()}
  <script src="/assets/js/cart.js"></script>
</body>
</html>`;
  }
  function write(route, html) {
    const folder = path.join(distPath, route);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, "index.html"), html, "utf8");
  }
  const cards = categories.map(category => `
    <a class="home-category-card" href="/categorii/${category.slug}/">
      <span class="home-category-name">${category.name}</span>
      <span class="home-category-link">Descoperă categoria →</span>
    </a>`).join("");
  write("craciun", page("Crăciun",
    "Pregătește sărbătorile cu brazi artificiali, globuri personalizate și tăvițe de Crăciun pentru seara de Ajun.",
    "/craciun/", `<section class="home-categories"><h2>Alege categoria</h2><div class="home-category-grid">${cards}</div></section>` +
    (christmasProducts.length ? `<section><h2>Produse de Crăciun</h2><div class="products-grid">${christmasProducts.map(createProductCard).join("")}</div></section>` : ""), false));
  for (const category of categories) {
    const items = christmasProducts.filter(product => product.subcategory === category.slug);
    const body = items.length
      ? `<section><h2>${category.name}</h2><div class="products-grid">${items.map(createProductCard).join("")}</div></section>`
      : '<section class="product-section"><p>Pregătim produsele pentru această categorie. Revino în curând pentru modele și prețuri.</p><a href="/craciun/">← Înapoi la Crăciun</a></section>';
    write("categorii/" + category.slug, page(category.name, category.intro,
      "/categorii/" + category.slug + "/", body, true));
  }
}

function build() {
   const products = readProducts();

  const families = groupProducts(products, "family");
  const productTypes = groupProducts(products, "product_type");
  const categories = groupProducts(products, "category");
  const subcategories = groupProducts(products, "subcategory");

  if (fs.existsSync(distPath)) {
    fs.rmSync(distPath, {
      recursive: true,
      force: true
    });
  }

  fs.mkdirSync(distPath, {
    recursive: true
  });

  // CSS
  const cssDistFolder = path.join(
    distPath,
    "assets",
    "css"
  );

  fs.mkdirSync(cssDistFolder, {
    recursive: true
  });

  fs.copyFileSync(
    cssSourcePath,
    path.join(cssDistFolder, "style.css")
  );

  const jsDistFolder = path.join(
  distPath,
  "assets",
  "js"
);

fs.mkdirSync(jsDistFolder, {
  recursive: true
});

fs.copyFileSync(path.join(__dirname, "..", "src", "js", "lavender-popup.js"), path.join(jsDistFolder, "lavender-popup.js"));

fs.copyFileSync(
  path.join(__dirname, "..", "src", "js", "tawk-mobile.js"),
  path.join(jsDistFolder, "tawk-mobile.js")
);

fs.copyFileSync(
  path.join(__dirname, "..", "src", "js", "cart.js"),
  path.join(jsDistFolder, "cart.js")
);

  fs.copyFileSync(
  path.join(__dirname, "..", "src", "js", "search.js"),
  path.join(jsDistFolder, "search.js")
);

fs.copyFileSync(
  path.join(__dirname, "..", "src", "js", "checkout.js"),
  path.join(jsDistFolder, "checkout.js")
);

fs.copyFileSync(
  path.join(__dirname, "..", "src", "js", "order-success.js"),
  path.join(jsDistFolder, "order-success.js")
);

fs.copyFileSync(
  path.join(__dirname, "..", "src", "js", "admin-orders.js"),
  path.join(jsDistFolder, "admin-orders.js")
);

  const imagesDistPath = path.join(distPath, "images");

if (fs.existsSync(imagesSourcePath)) {
  fs.cpSync(imagesSourcePath, imagesDistPath, {
    recursive: true
  });

  console.log("Copiat: /images/");
}

const dataSourceFolder = path.join(
  __dirname,
  "..",
  "public",
  "data"
);

const dataDistFolder = path.join(
  distPath,
  "data"
);

if (fs.existsSync(dataSourceFolder)) {
  fs.cpSync(
    dataSourceFolder,
    dataDistFolder,
    {
      recursive: true
    }
  );

  console.log("Copiat: /data/");
}

  // Pagini produse individuale
  products.forEach((product) => {
    const productFolder = path.join(
      distPath,
      "produse",
      product.slug
    );

    fs.mkdirSync(productFolder, {
      recursive: true
    });

    
    fs.writeFileSync(
      path.join(productFolder, "index.html"),
      createProductPage(product),
      "utf8"
    );

    console.log(
      `Generat: /produse/${product.slug}/`
    );
  });

  // Pagina toate produsele
  const productsFolder = path.join(
    distPath,
    "produse"
  );

  fs.mkdirSync(productsFolder, {
    recursive: true
  });

  fs.writeFileSync(
    path.join(productsFolder, "index.html"),
    createProductsPage(products),
    "utf8"
  );

  console.log("Generat: /produse/");

  // Categorii generate automat
Object.entries(subcategories).forEach(
  ([categorySlug, categoryProducts]) => {

    const categoryFolder = path.join(
      distPath,
      "categorii",
      categorySlug
    );

    fs.mkdirSync(categoryFolder, {
      recursive: true
    });

    fs.writeFileSync(
      path.join(categoryFolder, "index.html"),
      createCategoryPage(
        categorySlug,
        categoryProducts
      ),
      "utf8"
    );

    console.log(
      `Generat: /categorii/${categorySlug}/ (${categoryProducts.length} produse)`
    );
  }
);

  // Familii de produse generate automat
  Object.entries(families).forEach(
    ([familySlug, familyProducts]) => {

      const familyFolder = path.join(
        distPath,
        familySlug
      );

      fs.mkdirSync(familyFolder, {
        recursive: true
      });

      fs.writeFileSync(
        path.join(familyFolder, "index.html"),
        createFamilyPage(
          familySlug,
          familyProducts
        ),
        "utf8"
      );

      console.log(
        `Generat: /${familySlug}/ (${familyProducts.length} produse)`
      );
    }
  );

// Pagina Servicii
const servicesFolder = path.join(
  distPath,
  "servicii"
);

fs.mkdirSync(servicesFolder, {
  recursive: true
});

fs.writeFileSync(
  path.join(servicesFolder, "index.html"),
  createServicesPage(),
  "utf8"
);

console.log("Generat: /servicii/");

  // Cart
const cartFolder = path.join(
  distPath,
  "cos"
);

fs.mkdirSync(cartFolder, {
  recursive: true
});

fs.writeFileSync(
  path.join(cartFolder, "index.html"),
  createCartPage(products),
  "utf8"
);

console.log("Generat: /cos/");

// Checkout
const checkoutFolder = path.join(
  distPath,
  "checkout"
);

fs.mkdirSync(checkoutFolder, {
  recursive: true
});

fs.writeFileSync(
  path.join(checkoutFolder, "index.html"),
  createCheckoutPage(products),
  "utf8"
);

console.log("Generat: /checkout/");

generateOrderSuccessPage();
generateAdminOrdersPage(products);

  // Homepage
  fs.writeFileSync(
    path.join(distPath, "index.html"),
    createHomePage(products),
    "utf8"
  );

  console.log("Generat: /");

    const returnPolicyFolder = path.join(
    distPath,
    "politica-de-retur"
  );

  fs.mkdirSync(returnPolicyFolder, { recursive: true });

  fs.writeFileSync(
    path.join(returnPolicyFolder, "index.html"),
    createReturnPolicyPage(),
    "utf8"
  );

  console.log("Generat: /politica-de-retur/");

  generateChristmasPages(products);
  generatePlantingGuides();
writeMerchantFeed(products);
writeSeoFiles();

  console.log("");
  console.log("Build finalizat.");
  console.log(`Produse generate: ${products.length}`);
  console.log(
  `Categorii principale: ${Object.keys(categories).length}`
);

console.log(
  `Subcategorii generate: ${Object.keys(subcategories).length}`
);

console.log(
  `Familii produse: ${Object.keys(families).length}`
);

console.log(
  `Tipuri produse: ${Object.keys(productTypes).length}`
);
}

build();
