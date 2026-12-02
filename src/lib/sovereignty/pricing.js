export const money = (amount) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);

export function areaFee(index) {
  return [36000, 30000, 24000][index] ?? 18000;
}

export function priceAreas(selection) {
  const total = selection.reduce((sum, _, index) => sum + areaFee(index), 0);
  return { count: selection.length, total, signing: total / 2, delivery: total / 2 };
}

export const pricingDisclosure = "Each area's fee covers its written plan and one prepared grant application. Fees are owed whether or not any grant is awarded. Building comes later, priced separately in writing. No grant award or savings is promised. All terms are confirmed in writing.";
