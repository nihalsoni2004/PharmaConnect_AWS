import { getCart, getOrder, getShopOrders, Order } from "@/Services/rdsService";
import { medicineService } from "@/Services/amplifyService";

interface RuleResponse {
  messages: string[];
}

const fmtMoney = (n?: number) => (n === undefined || n === null ? "-" : `₹${Number(n).toFixed(2)}`);

const summarizeOrders = (orders: Order[], limit = 5) => {
  return orders.slice(0, limit).map((o) => {
    const date = o.order_date ? new Date(o.order_date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "";
    return `#${o.id} • ${o.status} • ${fmtMoney(o.total_amount)} • ${date}`;
  });
};

const summarizeOrderDetail = (order: Order) => {
  const lines: string[] = [];
  lines.push(`#${order.id} • ${order.status} • ${fmtMoney(order.total_amount)}`);
  if (order.items && order.items.length) {
    lines.push(...order.items.slice(0, 5).map((it) => `- ${it.medicine_name} (${it.variant || ""}) x${it.quantity} @ ${fmtMoney(it.price)}`));
    if (order.items.length > 5) lines.push(`… +${order.items.length - 5} more items`);
  }
  return lines;
};

export async function handleRetailerQueryRuleBased(text: string, shopId: string, opts?: { shopName?: string }): Promise<RuleResponse> {
  const q = text.toLowerCase();
  const messages: string[] = [];

  const wantRecentOrders = /recent orders|last orders|previous orders|past orders|any orders|show orders|my orders|orders\?|list.*orders|order history/.test(q);
  const wantStatus = /status/.test(q) && /order/.test(q);
  const orderIdMatch = text.match(/order\s*#?\s*(\d+)/i);
  const wantCart = /cart|basket|my cart|what.*cart|cart\?/.test(q);
  const wantReorder = /reorder|order again|repeat order|buy again/.test(q);
  const wantMedicines = /medicines|inventory|products|available|what.*have|browse|catalog|stock|list.*medicine|medicine list/.test(q);
  const wantTotalCost = /total.*cost|total.*sum|total.*amount|how much.*total|sum.*orders/.test(q) && /order/.test(q);
  const wantSearch = /search|find|look for/.test(q);

  // Medicines/inventory query
  if (wantMedicines || wantSearch) {
    const medicines = await medicineService.getAllMedicines().catch(() => []);
    if (!medicines.length) return { messages: ["No medicines available at the moment."] };

    // If searching for specific medicine
    const searchMatch = text.match(/(?:search|find|look for)\s+(.+)/i);
    if (searchMatch) {
      const searchTerm = searchMatch[1].toLowerCase().trim();
      const filtered = medicines.filter((m: any) =>
        m.medicineName?.toLowerCase().includes(searchTerm) ||
        m.brandName?.toLowerCase().includes(searchTerm)
      );
      if (!filtered.length) return { messages: [`No medicines found matching "${searchTerm}".`] };
      messages.push(`Found ${filtered.length} medicine(s):`);
      messages.push(...filtered.slice(0, 5).map((m: any) =>
        `- ${m.medicineName} (${m.brandName || ""}) • ${m.packSize || ""} • ${fmtMoney(m.sellingPrice)}`
      ));
      if (filtered.length > 5) messages.push(`… +${filtered.length - 5} more`);
      return { messages };
    }

    // General inventory
    messages.push(`Total medicines available: ${medicines.length}`);
    const sample = medicines.slice(0, 8).map((m: any) =>
      `- ${m.medicineName} (${m.brandName || ""}) • ${m.packSize || ""} • ${fmtMoney(m.sellingPrice)}`
    );
    messages.push(...sample);
    if (medicines.length > 8) messages.push(`… +${medicines.length - 8} more items`);
    messages.push("\nYou can browse all medicines on the Dashboard.");
    return { messages };
  }

  // Order status by ID
  if (wantStatus && orderIdMatch) {
    const orderId = Number(orderIdMatch[1]);
    if (!orderId) return { messages: ["Please provide a valid order number."] };
    const order = await getOrder(orderId).catch(() => null as Order | null);
    if (!order || order.shop_id !== shopId) return { messages: ["I couldn't find that order for your shop."] };
    messages.push(...summarizeOrderDetail(order));
    return { messages };
  }

  // Recent orders
  if (wantRecentOrders || wantStatus || wantReorder) {
    const orders = await getShopOrders(shopId).catch(() => [] as Order[]);
    if (!orders.length) return { messages: ["No orders found for your shop yet."] };
    if (wantReorder) {
      const last = orders[0];
      messages.push(`Last order #${last.id} • ${fmtMoney(last.total_amount)} • ${last.status}`);
      messages.push("You can reorder this from the Orders page.");
      return { messages };
    }
    messages.push("Recent orders:");
    messages.push(...summarizeOrders(orders));
    return { messages };
  }

  // Total cost of all orders
  if (wantTotalCost) {
    const orders = await getShopOrders(shopId).catch(() => [] as Order[]);
    if (!orders.length) return { messages: ["No orders found for your shop yet."] };
    const total = orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
    messages.push(`The total cost of all your ${orders.length} orders is ${fmtMoney(total)}.`);
    messages.push("\nYou can see the detailed breakdown on your Orders page.");
    return { messages };
  }

  // Cart summary
  if (wantCart) {
    const cart = await getCart(shopId).catch(() => null);
    if (!cart || !cart.items?.length) return { messages: ["Your cart is empty."] };
    messages.push(`Cart items (${cart.items.length}):`);
    messages.push(...cart.items.slice(0, 6).map((it) => `- ${it.medicine_name} (${it.variant || ""}) x${it.quantity} @ ${fmtMoney(it.price)}`));
    if (cart.items.length > 6) messages.push(`… +${cart.items.length - 6} more items`);
    return { messages };
  }

  // Fallback guidance
  messages.push("I can help with: browse medicines, search medicines, recent orders, order status (#id), reorder, and cart summary.");
  return { messages };
}
