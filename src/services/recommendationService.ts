import { storageService } from './storageService';
import type { Recommendation, Order, Product } from '../types';

export const recommendationService = {
  /**
   * Core recommendation engine.
   * Predicts/recommends products based on purchase patterns, favorite category, and global popularity.
   */
  getRecommendationsForCustomer: (customerId: string): Recommendation[] => {
    const orders = storageService.get<Order[]>(storageService.KEYS.ORDERS) || [];
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];

    // Filter valid orders placed by this customer
    const customerOrders = orders.filter(
      (o) => o.customerId === customerId && o.orderStatus !== 'CANCELLED' && o.orderStatus !== 'RETURNED'
    );

    // List of productIds already purchased by the customer
    const purchasedProductIds = new Set<string>();
    customerOrders.forEach((o) => {
      o.items.forEach((item) => purchasedProductIds.add(item.productId));
    });

    const recommendations: Recommendation[] = [];

    // Scenario A: Customer has purchase history
    if (customerOrders.length > 0) {
      // 1. Find favorite category based on item purchase counts
      const categoryCounts: { [cat: string]: number } = {};
      const productPurchaseCounts: { [prodId: string]: number } = {};

      customerOrders.forEach((o) => {
        o.items.forEach((item) => {
          productPurchaseCounts[item.productId] = (productPurchaseCounts[item.productId] || 0) + item.quantity;
          
          // Find product category
          const prod = products.find((p) => p.productId === item.productId);
          if (prod) {
            categoryCounts[prod.category] = (categoryCounts[prod.category] || 0) + item.quantity;
          }
        });
      });

      // Sort categories to find favorite
      const sortedCategories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
      const favoriteCategory = sortedCategories[0]?.[0];

      if (favoriteCategory) {
        // Recommend products from favorite category that they haven't bought yet
        const categoryProducts = products.filter(
          (p) => p.category === favoriteCategory && !purchasedProductIds.has(p.productId) && p.status === 'ACTIVE'
        );

        categoryProducts.slice(0, 2).forEach((p) => {
          recommendations.push({
            productId: p.productId,
            name: p.name,
            reason: `Recommended because it belongs to your favorite category: "${favoriteCategory}"`
          });
        });
      }

      // 2. Recommend based on a specific past purchase (cross-sell similar category products)
      const mostPurchasedProductId = Object.entries(productPurchaseCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
      const referenceProduct = products.find((p) => p.productId === mostPurchasedProductId);
      
      if (referenceProduct) {
        const relatedProducts = products.filter(
          (p) => p.category === referenceProduct.category &&
            p.productId !== referenceProduct.productId &&
            !purchasedProductIds.has(p.productId) &&
            p.status === 'ACTIVE'
        );

        relatedProducts.slice(0, 1).forEach((p) => {
          // Prevent duplicates
          if (!recommendations.some((r) => r.productId === p.productId)) {
            recommendations.push({
              productId: p.productId,
              name: p.name,
              reason: `Since you bought "${referenceProduct.name}", you might like this alternative from the same shelf.`
            });
          }
        });
      }
    }

    // Scenario B: Fallback / Padding (New or Low Activity Customer) -> Recommend Top Sellers globally
    const topGlobalSellers = [...products]
      .filter((p) => p.status === 'ACTIVE' && !purchasedProductIds.has(p.productId))
      .sort((a, b) => b.totalSales - a.totalSales)
      .slice(0, 3);

    topGlobalSellers.forEach((p) => {
      // Pad recommendations up to a total of 3 items
      if (recommendations.length < 3 && !recommendations.some((r) => r.productId === p.productId)) {
        recommendations.push({
          productId: p.productId,
          name: p.name,
          reason: `Highly popular! One of our overall top-selling items with a rating of ${p.rating.toFixed(1)}.`
        });
      }
    });

    return recommendations.slice(0, 3);
  }
};
export default recommendationService;
