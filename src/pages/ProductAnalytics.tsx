import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { BarChart3, TrendingUp, DollarSign, Star, AlertCircle } from 'lucide-react';
import { productService } from '../services/productService';
import { cartService } from '../services/cartService';
import type { Product } from '../types';
import { Badge } from '../components/common/Badge';

export const ProductAnalytics: React.FC = () => {
  const [topRevenueProducts, setTopRevenueProducts] = useState<any[]>([]);
  const [topSalesProducts, setTopSalesProducts] = useState<any[]>([]);
  const [underperformingProducts, setUnderperformingProducts] = useState<Product[]>([]);
  const [funnelData, setFunnelData] = useState<any[]>([]);
  
  // KPI highlights
  const [kpis, setKpis] = useState({
    bestSeller: 'N/A',
    topEarner: 'N/A',
    highestRated: 'N/A',
    avgRating: 0
  });

  const loadData = () => {
    const products = productService.getProducts();
    const activities = cartService.getActivities();

    // 1. Calculations for Top Revenue Products
    const sortedByRevenue = [...products]
      .map((p) => ({
        id: p.productId,
        name: p.name,
        revenue: p.totalSales * p.price,
        sales: p.totalSales,
        category: p.category
      }))
      .sort((a, b) => b.revenue - a.revenue);

    setTopRevenueProducts(sortedByRevenue.slice(0, 10));

    // 2. Calculations for Top Sales Volume
    const sortedBySales = [...products]
      .map((p) => ({
        id: p.productId,
        name: p.name,
        sales: p.totalSales,
        revenue: p.totalSales * p.price,
        category: p.category
      }))
      .sort((a, b) => b.sales - a.sales);

    setTopSalesProducts(sortedBySales.slice(0, 10));

    // 3. Underperforming Listings: STOCK > 0 but Sales == 0 (sorted by stock count descending)
    const slackers = products
      .filter((p) => p.stock > 0 && p.totalSales === 0)
      .sort((a, b) => b.stock - a.stock);
    setUnderperformingProducts(slackers);

    // 4. Product Funnel Conversion details: Views -> Add to Carts -> Purchases
    const funnel = products.map((p) => {
      const pActivities = activities.filter((a) => a.productId === p.productId);
      const views = pActivities.filter((a) => a.activityType === 'VIEW').length;
      const addCarts = pActivities.filter((a) => a.activityType === 'ADD_TO_CART').length;
      const purchases = pActivities.filter((a) => a.activityType === 'PURCHASE').length;
      
      const convRate = views > 0 ? (purchases / views) * 100 : 0;
      const abandonRate = addCarts > 0 ? ((addCarts - purchases) / addCarts) * 100 : 0;

      return {
        productId: p.productId,
        name: p.name,
        views,
        addCarts,
        purchases,
        conversion: parseFloat(convRate.toFixed(1)),
        abandonment: parseFloat(Math.max(0, abandonRate).toFixed(1))
      };
    });

    setFunnelData(funnel.sort((a, b) => b.views - a.views).slice(0, 8));

    // KPI Summary
    const bestSellerName = sortedBySales[0]?.name || 'N/A';
    const topEarnerName = sortedByRevenue[0]?.name || 'N/A';
    
    const sortedByRating = [...products].sort((a, b) => b.rating - a.rating);
    const highestRatedName = sortedByRating[0]?.name || 'N/A';

    const sumRating = products.reduce((sum, p) => sum + p.rating, 0);
    const avgRatingVal = products.length > 0 ? sumRating / products.length : 0;

    setKpis({
      bestSeller: bestSellerName,
      topEarner: topEarnerName,
      highestRated: highestRatedName,
      avgRating: avgRatingVal
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <BarChart3 size={26} color="#10b981" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Product Performance Analytics
        </h1>
      </div>

      {/* KPI stats highlight row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        {/* Best seller */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#d1fae5', color: '#10b981', padding: '0.75rem', borderRadius: '10px' }}>
            <TrendingUp size={22} />
          </div>
          <div style={{ textAlign: 'left', overflow: 'hidden' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Best Seller (Units)</span>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '180px' }}>
              {kpis.bestSeller}
            </h4>
          </div>
        </div>

        {/* Top revenue earner */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.75rem', borderRadius: '10px' }}>
            <DollarSign size={22} />
          </div>
          <div style={{ textAlign: 'left', overflow: 'hidden' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Top Earner (Revenue)</span>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '180px' }}>
              {kpis.topEarner}
            </h4>
          </div>
        </div>

        {/* Highest Rated */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#fef3c7', color: '#d97706', padding: '0.75rem', borderRadius: '10px' }}>
            <Star size={22} fill="#ea580c" color="#ea580c" />
          </div>
          <div style={{ textAlign: 'left', overflow: 'hidden' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Highest Rated</span>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '180px' }}>
              {kpis.highestRated}
            </h4>
          </div>
        </div>

        {/* Avg Rating */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#f3e8ff', color: '#9333ea', padding: '0.75rem', borderRadius: '10px' }}>
            <Star size={22} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Average Review Score</span>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {kpis.avgRating.toFixed(2)} / 5.0
            </h3>
          </div>
        </div>
      </div>

      {/* Recharts Product Rank Graphs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Top 10 revenue bar chart */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Top 10 Products by Sales Revenue ($)
          </h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topRevenueProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-color, #e2e8f0)" />
                <XAxis type="number" stroke="var(--text-muted, #64748b)" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="var(--text-muted, #64748b)" fontSize={10} width={120} />
                <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                <Legend />
                <Bar dataKey="revenue" fill="#10b981" name="Revenue ($)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Product Conversion Funnels */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Product Conversions Funnel (% of views converted)
          </h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color, #e2e8f0)" />
                <XAxis dataKey="name" stroke="var(--text-muted, #64748b)" fontSize={10} />
                <YAxis stroke="var(--text-muted, #64748b)" fontSize={12} />
                <Tooltip formatter={(value) => [`${value}%`, 'Rate']} />
                <Legend />
                <Bar dataKey="conversion" fill="#22c55e" name="Conversion Rate (%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="abandonment" fill="#ef4444" name="Cart Abandonment Rate (%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tables layout for details */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        {/* Top 5 Products Table details */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem', overflow: 'hidden' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Product Performance Detailed ranking
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-main, #f8fafc)' }}>
                  <th style={{ padding: '0.5rem 1rem' }}>Product Name</th>
                  <th style={{ padding: '0.5rem 1rem' }}>Category</th>
                  <th style={{ padding: '0.5rem 1rem', textAlign: 'center' }}>Units Sold</th>
                  <th style={{ padding: '0.5rem 1rem', textAlign: 'right' }}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topSalesProducts.slice(0, 5).map((prod, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                    <td style={{ padding: '0.65rem 1rem', fontWeight: '600' }}>{prod.name}</td>
                    <td style={{ padding: '0.65rem 1rem' }}>
                      <Badge label={prod.category} variant="info" />
                    </td>
                    <td style={{ padding: '0.65rem 1rem', textAlign: 'center', fontWeight: '500' }}>{prod.sales}</td>
                    <td style={{ padding: '0.65rem 1rem', textAlign: 'right', fontWeight: '600', color: '#16a34a' }}>${prod.revenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cold/Underperforming Listings Table */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem', overflow: 'hidden' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem' }}>
            <AlertCircle size={18} color="#ea580c" />
            <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: 0, color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
              Cold Listings (Active stock, 0 sales)
            </h3>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-main, #f8fafc)' }}>
                  <th style={{ padding: '0.5rem 1rem' }}>Product Name</th>
                  <th style={{ padding: '0.5rem 1rem' }}>Category</th>
                  <th style={{ padding: '0.5rem 1rem', textAlign: 'center' }}>Stock</th>
                  <th style={{ padding: '0.5rem 1rem', textAlign: 'right' }}>Price</th>
                </tr>
              </thead>
              <tbody>
                {underperformingProducts.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
                      No cold listings found! All active products have sales.
                    </td>
                  </tr>
                ) : (
                  underperformingProducts.slice(0, 5).map((prod, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                      <td style={{ padding: '0.65rem 1rem', fontWeight: '500' }}>{prod.name}</td>
                      <td style={{ padding: '0.65rem 1rem' }}>{prod.category}</td>
                      <td style={{ padding: '0.65rem 1rem', textAlign: 'center', fontWeight: '600', color: '#ea580c' }}>{prod.stock}</td>
                      <td style={{ padding: '0.65rem 1rem', textAlign: 'right', fontWeight: '500' }}>${prod.price.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductAnalytics;
