function escapeCheckoutText(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}

const CHECKOUT_API_URL =
  "https://api.pomifructiferionline.ro/api/orders";

const CHECKOUT_CART_KEY = "pomi-fructiferi-cart";

const MINIMUM_ORDER_LEI = 120;

function getCheckoutSubtotalCents(items) {
  return items.reduce((total, item) => {
    return total +
      Math.round(item.unitPrice * 100) * item.quantity;
  }, 0);
}

function getCheckoutCart() {
  try {
    return JSON.parse(
      localStorage.getItem(CHECKOUT_CART_KEY)
    ) || [];
  } catch {
    return [];
  }
}

function getCheckoutProduct(slug) {
  if (!Array.isArray(window.PRODUCTS)) {
    return null;
  }

  return window.PRODUCTS.find(
    (product) => product.slug === slug
  );
}

function checkoutPrice(value) {
  return `${Number(value).toFixed(2)} lei`;
}

function getCheckoutItems() {
  const cart = getCheckoutCart();

  return cart
    .map((cartItem) => {
      const product =
        getCheckoutProduct(cartItem.slug);

      if (!product) {
        return null;
      }

      const quantity =
        Number(cartItem.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return null;
      }

      const unitPrice =
  cartItem.unit_price !== null &&
  cartItem.unit_price !== undefined
    ? Number(cartItem.unit_price)
    : Number(product.price);

return {
  product,
  quantity,
  variant: cartItem.variant || "",
  personalization: String(cartItem.personalization || "").trim(),
  unitPrice,
};
    })
    .filter(Boolean);
}

function renderCheckout() {
  const container =
    document.getElementById("checkout-items");

  const totalElement =
    document.getElementById("checkout-total");

    const shippingElement =
  document.getElementById("checkout-shipping");

  if (!container || !totalElement) {
    return;
  }

  const items = getCheckoutItems();

  if (items.length === 0) {
    window.location.href = "/cos/";
    return;
  }

  let productsTotal = 0;

  container.innerHTML = items
    .map(({ product, quantity, variant, unitPrice, personalization }) => {
  const subtotal =
    unitPrice * quantity;

      productsTotal += subtotal;

      return `
        <div class="checkout-summary-item">

          <img
            src="${product.image_1}"
            alt="${product.name}"
          >

          <div>
            <strong>
              ${product.name}
            </strong>

            <span>
              ${variant || ["pomi-fructiferi", "pomi-columnari"].includes(product.family) ? (product.product_type === "glob-personalizat" ? `Personalizare: ${variant.replace("-fara-text", " – fără text jos").replace("-cu-text", " – cu text jos")}<br>` : `${formatTreeVariant(product, variant)}<br>`) : ""}
${personalization ? `Text: ${escapeCheckoutText(personalization)}<br>` : ""}
${quantity} × ${checkoutPrice(unitPrice)}
            </span>
          </div>

          <strong>
            ${checkoutPrice(subtotal)}
          </strong>

        </div>
      `;
    })
    .join("");

    const shippingCost =
  items.length > 0 ? 30 : 0;

const grandTotal =
  productsTotal + shippingCost;

if (shippingElement) {
  shippingElement.textContent =
    checkoutPrice(shippingCost);
}

totalElement.textContent =
  checkoutPrice(grandTotal);
  const subtotalCents = getCheckoutSubtotalCents(items);
const minimumCents = MINIMUM_ORDER_LEI * 100;
const belowMinimum = subtotalCents < minimumCents;

const minimumMessage =
  document.getElementById("checkout-minimum-message");

const orderButton = document.querySelector(
  '#checkout-form button[type="submit"]'
);

if (minimumMessage) {
  minimumMessage.hidden = !belowMinimum;
  minimumMessage.textContent = belowMinimum
    ? `Mai adaugă produse de ${
        checkoutPrice((minimumCents - subtotalCents) / 100)
      } pentru a atinge comanda minimă de 120 lei.`
    : "";
}

if (orderButton) {
  orderButton.disabled = belowMinimum;
}
}

function getFormValue(form, selectors) {
  for (const selector of selectors) {
    const element =
      form.querySelector(selector);

    if (element) {
      return element.value.trim();
    }
  }

  return "";
}

async function submitOrder(form) {
  const error =
    document.getElementById("checkout-error");

  const submitButton =
    form.querySelector(
      'button[type="submit"], input[type="submit"]'
    );

  const items = getCheckoutItems();

  if (items.length === 0) {
    if (error) {
      error.hidden = false;
      error.textContent =
        "Coșul este gol.";
    }

    return;
  }

  const subtotalCents = getCheckoutSubtotalCents(items);

if (subtotalCents < MINIMUM_ORDER_LEI * 100) {
  if (error) {
    error.hidden = false;
    error.textContent =
      "Comanda minimă este de 120 lei în produse, fără transport.";
  }

  renderCheckout();
  return;
}

  const customerName =
    getFormValue(form, [
      "#customer-name",
      '[name="name"]',
      '[name="customer_name"]',
    ]);

  const phone =
    getFormValue(form, [
      "#customer-phone",
      '[name="phone"]',
    ]);

  const email =
    getFormValue(form, [
      "#customer-email",
      '[name="email"]',
    ]);

  const county =
    getFormValue(form, [
      "#customer-county",
      '[name="county"]',
    ]);

  const city =
  getFormValue(form, [
    "#customer-city",
    '[name="city"]',
  ]);

const postalCode =
  getFormValue(form, [
    "#customer-postal-code",
    '[name="postal_code"]',
  ]);

const address =
  getFormValue(form, [
    "#customer-address",
    '[name="address"]',
  ]);

  const notes =
    getFormValue(form, [
      "#customer-notes",
      '[name="notes"]',
    ]);

  const missingName = items.some(({ product, variant, personalization }) =>
    product.product_type === "glob-personalizat" && (!variant || variant.endsWith("-cu-text")) && !personalization);
  if (missingName) {
    if (error) { error.hidden = false; error.textContent = "Lipsește textul pentru un glob. Elimină-l din coș și adaugă-l din nou cu numele dorit."; }
    return;
  }
  const personalizationNotes = items.filter(item => item.personalization).map(item =>
    item.product.name + " | " + item.variant + " | " + item.quantity + " buc. | Text: " + item.personalization
  ).join("\n");
  const orderNotes = [notes, personalizationNotes ? "Personalizări globuri:\n" + personalizationNotes : ""].filter(Boolean).join("\n\n");

  const payload = {
    customer: {
  name: customerName,
  phone,
  email,
  county,
  city,
  postal_code: postalCode,
  address,
  notes: orderNotes,
},

    items: items.map(
  ({ product, quantity, variant }) => ({
    slug: product.slug,
    quantity,
    variant,
  })
),
  };

  try {
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }

    if (submitButton) {
      submitButton.disabled = true;

      submitButton.dataset.originalText =
        submitButton.textContent;

      submitButton.textContent =
        "Se trimite comanda...";
    }

    const response = await fetch(
      CHECKOUT_API_URL,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(payload),
      }
    );

    const result =
      await response.json();

    if (
      !response.ok ||
      !result.success
    ) {
      throw new Error(
        result.error ||
        "Comanda nu a putut fi trimisă."
      );
    }

    try {
  sessionStorage.setItem(
    "pomi-ads-confirmed-order",
    JSON.stringify({
      order_number: String(result.order_number),
      total: Number(result.total)
    })
  );
} catch (storageError) {
  console.warn("Conversia nu a putut fi pregătită:", storageError);
}

    localStorage.removeItem(CHECKOUT_CART_KEY);

    if (
      typeof updateCartBadge ===
      "function"
    ) {
      updateCartBadge();
    }

    const successUrl =
  `/comanda-trimisa/?order=${encodeURIComponent(
    result.order_number
  )}&total=${encodeURIComponent(
    result.total
  )}`;

window.location.href = successUrl;
  } catch (submitError) {
    console.error(submitError);

    if (error) {
      error.hidden = false;

      error.textContent =
        submitError.message ||
        "A apărut o eroare la trimiterea comenzii.";
    }
  } finally {
    if (submitButton) {
      submitButton.disabled = false;

      submitButton.textContent =
        submitButton.dataset.originalText ||
        "Trimite comanda";
    }
  }
}

document
  .getElementById("checkout-form")
  ?.addEventListener(
    "submit",
    async (event) => {
      event.preventDefault();

      const form =
        event.currentTarget;

      const error =
        document.getElementById(
          "checkout-error"
        );

      if (!form.checkValidity()) {
        if (error) {
          error.hidden = false;

          error.textContent =
            "Completează toate câmpurile obligatorii.";
        }

        form.reportValidity();
        return;
      }

      if (error) {
        error.hidden = true;
      }

      await submitOrder(form);
    }
  );

async function initRomaniaLocations() {
  const countySelect =
    document.getElementById(
      "customer-county"
    );

  const citySelect =
    document.getElementById(
      "customer-city"
    );

  if (
    !countySelect ||
    !citySelect
  ) {
    return;
  }

  try {
    const response =
      await fetch(
        "/data/romania-localitati.json"
      );

    if (!response.ok) {
      throw new Error(
        "Nu s-a putut încărca lista de localități."
      );
    }

    const data =
      await response.json();

    const counties =
      Array.isArray(data.judete)
        ? data.judete
        : [];

    counties.forEach(
      (county) => {
        const option =
          document.createElement(
            "option"
          );

        option.value =
          county.nume;

        option.textContent =
          county.nume;

        countySelect.appendChild(
          option
        );
      }
    );

    countySelect.addEventListener(
      "change",
      () => {
        const selectedCounty =
          counties.find(
            (county) =>
              county.nume ===
              countySelect.value
          );

        citySelect.innerHTML = "";

        if (
          !selectedCounty ||
          !Array.isArray(
            selectedCounty.localitati
          )
        ) {
          citySelect.disabled = true;

          citySelect.innerHTML = `
            <option value="">
              Alege mai întâi județul
            </option>
          `;

          return;
        }

        citySelect.disabled = false;

        const placeholder =
          document.createElement(
            "option"
          );

        placeholder.value = "";

        placeholder.textContent =
          "Alege localitatea";

        placeholder.selected = true;

        citySelect.appendChild(
          placeholder
        );

        selectedCounty.localitati.forEach(
          (city) => {
            const option =
              document.createElement(
                "option"
              );

            option.value =
              city.nume;

            option.textContent =
              city.nume;

            citySelect.appendChild(
              option
            );
          }
        );
      }
    );
  } catch (error) {
    console.error(error);

    countySelect.innerHTML = `
      <option value="">
        Lista județelor nu a putut fi încărcată
      </option>
    `;

    countySelect.disabled = true;

    citySelect.innerHTML = `
      <option value="">
        Lista localităților nu a putut fi încărcată
      </option>
    `;

    citySelect.disabled = true;
  }
}

initRomaniaLocations();
renderCheckout();
