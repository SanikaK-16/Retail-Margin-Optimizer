export function getOptimizationAdvice(product: any, simulatedDiscount?: number) {
  const cost = parseFloat(product.cost_price);
  const basePrice = parseFloat(product.selling_price);
  const marketPrice = parseFloat(product.market_price || 250);
  const baseVolume = parseInt(product.monthly_volume || 100);
  const discount = simulatedDiscount !== undefined ? simulatedDiscount : parseFloat(product.discount_percent || 0);

  const effectivePrice = basePrice * (1 - discount / 100);
  const priceIndex = (effectivePrice / marketPrice) * 100;
  
  const marketPenalty = priceIndex > 105 ? (priceIndex - 105) * 0.5 : 0;
  const volumeBoost = ((discount * 1.5) - marketPenalty) / 100;
  const simulatedVolume = Math.max(0, baseVolume * (1 + volumeBoost));

  const marginPerUnit = effectivePrice - cost;
  const marginPercent = (marginPerUnit / effectivePrice) * 100;
  const totalProfit = marginPerUnit * simulatedVolume;

  // --- NEW STRATEGIC MESSAGING ---
  let message = "OPTIMAL STRATEGY";
  let description = "Your pricing is perfectly balanced. You are capturing maximum profit while staying competitive in the market.";
  let color = "bg-green-50 border-green-200 text-green-800";

  if (priceIndex > 120) {
    message = "MARKET RESISTANCE";
    description = "Your price is significantly higher than competitors. This is likely causing customers to switch to rivals. Consider a discount to recover sales volume.";
    color = "bg-orange-50 border-orange-200 text-orange-800";
  } else if (priceIndex < 90) {
    message = "MARGIN LEAKAGE";
    description = "You are priced much lower than the market. While volume is high, you are leaving profit on the table. Try a slight price increase.";
    color = "bg-blue-50 border-blue-200 text-blue-800";
  }

  if (marginPercent < 15) {
    message = "OPERATIONAL STRAIN";
    description = "Your profit margin is too thin. Even with high sales, a small increase in costs could make this product a loss. Review supplier costs.";
    color = "bg-red-50 border-red-200 text-red-800";
  }

  return {
    marginPercent: marginPercent.toFixed(1),
    simulatedVolume: Math.round(simulatedVolume),
    totalProfit: Math.round(totalProfit).toLocaleString('en-IN'),
    priceIndex: priceIndex.toFixed(0),
    color,
    message,
    description, // <--- New field
    effectivePrice: effectivePrice.toFixed(2)
  };
}