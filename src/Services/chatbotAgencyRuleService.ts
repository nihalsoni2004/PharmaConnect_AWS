import { getAgencyOrders, Order } from "@/Services/rdsService";
import { medicineService } from "@/Services/amplifyService";

interface AgencyRuleResponse {
  messages: string[];
}

const fmtMoney = (n?: number) => (n === undefined || n === null ? "-" : `₹${Number(n).toFixed(2)}`);

const summarizeOrders = (orders: Order[], limit = 5) => {
  return orders.slice(0, limit).map((o) => {
    const date = o.order_date ? new Date(o.order_date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "";
    return `#${o.id} • ${o.shop_name} • ${o.status} • ${fmtMoney(o.total_amount)} • ${date}`;
  });
};

const summarizeOrderDetail = (order: Order) => {
  const lines: string[] = [];
  lines.push(`#${order.id} • ${order.shop_name} • ${order.status} • ${fmtMoney(order.total_amount)}`);
  if (order.items && order.items.length) {
    lines.push(...order.items.slice(0, 5).map((it) => `- ${it.medicine_name} (${it.variant || ""}) x${it.quantity} @ ${fmtMoney(it.price)}`));
    if (order.items.length > 5) lines.push(`… +${order.items.length - 5} more items`);
  }
  return lines;
};

export async function handleAgencyQueryRuleBased(text: string, agencyId: string): Promise<AgencyRuleResponse> {
  const q = text.toLowerCase();
  const messages: string[] = [];

  const wantRecentOrders = /recent orders|last orders|previous orders|past orders|new orders|incoming orders|any orders|show orders|my orders|orders\?|list orders/.test(q);
  const wantStatus = /status/.test(q) && /order/.test(q);
  const orderIdMatch = text.match(/order\s*#?\s*(\d+)/i);
  const wantInventory = /inventory|stock|medicines|products|how many|count|what.*have|list.*medicine/.test(q);
  const wantLowStock = /low stock|running out|less stock|need.*restock|lowest stock/.test(q);
  const wantSearchMedicine = /do.*have|have.*medicine|search|find|look for/.test(q);

  // Search for specific medicine
  if (wantSearchMedicine && !wantInventory && !wantLowStock) {
    const medicines = await medicineService.getMedicinesByAgency(agencyId).catch(() => []);
    if (!medicines.length) return { messages: ["No inventory found for your agency."] };
    
    // Extract medicine name from query
    const searchMatch = text.match(/(?:do.*have|have.*medicine|search|find|look for)\s+(.+?)(?:\?|$)/i);
    if (searchMatch) {
      const searchTerm = searchMatch[1].toLowerCase().trim();
      const found = medicines.filter((m: any) => 
        m.medicineName?.toLowerCase().includes(searchTerm) || 
        m.brandName?.toLowerCase().includes(searchTerm)
      );
      
      if (!found.length) return { messages: [`No, I couldn't find "${searchTerm}" in your inventory.`] };
      
      messages.push(`Yes! Found ${found.length} medicine(s) matching "${searchTerm}":`);
      messages.push(...found.map((m: any) => 
        `- ${m.medicineName} (${m.brandName || ""}) • ${m.packSize || ""} • Stock: ${m.quantity} • ${fmtMoney(m.sellingPrice)}`
      ));
      return { messages };
    }
  }

  // Order status by ID
  if (wantStatus && orderIdMatch) {
    const orderId = Number(orderIdMatch[1]);
    if (!orderId) return { messages: ["Please provide a valid order number."] };
    const orders = await getAgencyOrders(agencyId).catch(() => [] as Order[]);
    const order = orders.find((o) => o.id === orderId);
    if (!order || order.agency_id !== agencyId) return { messages: ["I couldn't find that order for your agency."] };
    messages.push(...summarizeOrderDetail(order));
    return { messages };
  }

  // Recent orders
  if (wantRecentOrders || wantStatus) {
    const orders = await getAgencyOrders(agencyId).catch(() => [] as Order[]);
    if (!orders.length) return { messages: ["No orders found for your agency yet."] };
    messages.push("Recent orders:");
    messages.push(...summarizeOrders(orders));
    return { messages };
  }

  // Inventory / medicines count
  if (wantInventory) {
    const medicines = await medicineService.getMedicinesByAgency(agencyId).catch(() => []);
    if (!medicines.length) return { messages: ["No inventory found for your agency."] };
    messages.push(`Total medicines: ${medicines.length}`);
    const totalStock = medicines.reduce((sum, m: any) => sum + (m.quantity || 0), 0);
    messages.push(`Total stock units: ${totalStock}`);
    const samples = medicines.slice(0, 5).map((m: any) => `- ${m.medicineName} (${m.packSize || ""}) • Stock: ${m.quantity}`);
    messages.push(...samples);
    if (medicines.length > 5) messages.push(`… +${medicines.length - 5} more items`);
    return { messages };
  }

  // Low stock items - sorted by quantity (lowest first)
  if (wantLowStock) {
    const medicines = await medicineService.getMedicinesByAgency(agencyId).catch(() => []);
    const lowStock = medicines
      .filter((m: any) => (m.quantity || 0) < (m.moq || 10))
      .sort((a: any, b: any) => (a.quantity || 0) - (b.quantity || 0)); // Sort by quantity ascending
    
    if (!lowStock.length) return { messages: ["Great news! No low-stock items found. All medicines are well-stocked."] };
    
    messages.push(`⚠️ Low-stock items (${lowStock.length}) - sorted by stock level:`);
    messages.push(...lowStock.slice(0, 10).map((m: any) => 
      `- ${m.medicineName} (${m.packSize || ""}) • Stock: ${m.quantity} • MOQ: ${m.moq || 10}`
    ));
    if (lowStock.length > 10) messages.push(`… +${lowStock.length - 10} more`);
    return { messages };
  }

  // Fallback guidance
  messages.push("I can help with: search medicines, recent orders, order status (#id), inventory count, low stock items.");
  return { messages };
}
