// Paste AFTER the closing }; of const PRODUCTS, before handleAdminPaymentStatus.
// This runs once when the Worker starts. It keeps existing nude prices.
for (const product of Object.values(PRODUCTS)) {
  const imagePath = new URL(product.image || "/", "https://pomifructiferionline.ro").pathname;
  if (!/^\/images\/(pomi-fructiferi|pomi-columnari)\//.test(imagePath)) continue;
  const baseVariants = product.variants || { "": Number(product.price) };
  product.variants = { ...baseVariants };
  for (const [age, price] of Object.entries(baseVariants)) {
    if (age === "ambalata" || age.endsWith("-ambalata")) continue;
    if (!Number.isFinite(Number(price))) continue;
    product.variants[age ? `${age}-ambalata` : "ambalata"] =
      Math.round((Number(price) + 2) * 100) / 100;
  }
}

function formatOrderVariant(variant) {
  if (variant === "ambalata") return "Rădăcină ambalată";
  if (/^\d+-ambalata$/.test(variant)) {
    return `${variant.replace("-ambalata", "")} ani · Rădăcină ambalată`;
  }
  if (/^\d+$/.test(variant)) return `${variant} ani`;
  return String(variant || "").replace("-fara-text", " – fără text jos")
    .replace("-cu-text", " – cu text jos");
}
