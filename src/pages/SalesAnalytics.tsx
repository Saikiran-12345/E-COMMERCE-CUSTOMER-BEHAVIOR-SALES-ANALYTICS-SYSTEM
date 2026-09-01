import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line
} from 'recharts';
import { DollarSign, TrendingUp, Calendar, ShoppingBag, BarChart3 } from 'lucide-react';
import { orderService } from '../services/orderService';
import { mlService } from '../services/mlService';

export const SalesAnalytics: React.FC = () => {
  const [monthlyRevenue, setMonthlyRevenue] = useState<any[]>([]);
  const [weeklyRevenue, setWeeklyRevenue] = useState<any[]>([]);
  const [dayOfWeekRevenue, setDayOfWeekRevenue] = useState<any[]>([]);
  const [forecastData, setForecastData] = useState<any[]>([]);

  const [stats, setStats] = useState({
    dailyRev: 0,
    weeklyRev: 0,
    monthlyRev: 0,
    aov: 0,
    totalOrders: 0
  });

  const loadData = () => {
    const allOrders = orderService.getOrders().filter(
      (o) => o.orderStatus !== 'CANCELLED' && o.orderStatus !== 'RETURNED'
    );

    // 1. Calculate stats (Daily, Weekly, Monthly) based on reference date (let's assume "2026-08-29" is today)
    const todayStr = '2026-08-29';
    const today = new Date(todayStr);

    let dailySum = 0;
    let weeklySum = 0;
    let monthlySum = 0;

    allOrders.forEach((o) => {
      const orderDate = new Date(o.orderDate);
      const diffTime = Math.abs(today.getTime() - orderDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Daily: Same day
      if (o.orderDate === todayStr) {
        dailySum += o.totalAmount;
      }
      // Weekly: within 7 days
      if (diffDays <= 7) {
        weeklySum += o.totalAmount;
      }
      // Monthly: within 30 days
      if (diffDays <= 30) {
        monthlySum += o.totalAmount;
      }
    });

    const totalRevenue = allOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const avgOrderVal = allOrders.length > 0 ? totalRevenue / allOrders.length : 0;

    setStats({
      dailyRev: dailySum,
      weeklyRev: weeklySum,
      monthlyRev: monthlySum,
      aov: avgOrderVal,
      totalOrders: allOrders.length
    });

    // 2. Monthly Trend Grouping
    const monthlyGroups: { [month: string]: { revenue: number; orders: number } } = {
      'Jan': { revenue: 0, orders: 0 },
      'Feb': { revenue: 0, orders: 0 },
      'Mar': { revenue: 0, orders: 0 },
      'Apr': { revenue: 0, orders: 0 },
      'May': { revenue: 0, orders: 0 },
      'Jun': { revenue: 0, orders: 0 },
      'Jul': { revenue: 0, orders: 0 },
      'Aug': { revenue: 0, orders: 0 }
    };

    const monthMap: { [key: string]: string } = {
      '01': 'Jan',
      '02': 'Feb',
      '03': 'Mar',
      '04': 'Apr',
      '05': 'May',
      '06': 'Jun',
      '07': 'Jul',
      '08': 'Aug'
    };

    allOrders.forEach((o) => {
      const monthPart = o.orderDate.split('-')[1]; // YYYY-MM-DD
      const monthName = monthMap[monthPart];
      if (monthName in monthlyGroups) {
        monthlyGroups[monthName].revenue += o.totalAmount;
        monthlyGroups[monthName].orders += 1;
      }
    });

    setMonthlyRevenue(
      Object.entries(monthlyGroups).map(([name, data]) => ({
        month: name,
        revenue: parseFloat(data.revenue.toFixed(2)),
        orders: data.orders
      }))
    );

    // 3. Weekly Trend (Grouping orders by standard Weeks in August 2026)
    const weeklyData = [
      { week: 'Week 31 (Aug 1-7)', revenue: 0, orders: 0 },
      { week: 'Week 32 (Aug 8-14)', revenue: 0, orders: 0 },
      { week: 'Week 33 (Aug 15-21)', revenue: 0, orders: 0 },
      { week: 'Week 34 (Aug 22-28)', revenue: 0, orders: 0 }
    ];

    allOrders.forEach((o) => {
      if (o.orderDate.startsWith('2026-08-')) {
        const day = parseInt(o.orderDate.split('-')[2], 10);
        if (day >= 1 && day <= 7) {
          weeklyData[0].revenue += o.totalAmount;
          weeklyData[0].orders += 1;
        } else if (day >= 8 && day <= 14) {
          weeklyData[1].revenue += o.totalAmount;
          weeklyData[1].orders += 1;
        } else if (day >= 15 && day <= 21) {
          weeklyData[2].revenue += o.totalAmount;
          weeklyData[2].orders += 1;
        } else if (day >= 22 && day <= 28) {
          weeklyData[3].revenue += o.totalAmount;
          weeklyData[3].orders += 1;
        }
      }
    });

    setWeeklyRevenue(weeklyData.map((d) => ({
      ...d,
      revenue: parseFloat(d.revenue.toFixed(2))
    })));

    // 4. Day of Week distribution (Mon-Sun)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekdayDistribution = [
      { day: 'Mon', revenue: 0, orders: 0 },
      { day: 'Tue', revenue: 0, orders: 0 },
      { day: 'Wed', revenue: 0, orders: 0 },
      { day: 'Thu', revenue: 0, orders: 0 },
      { day: 'Fri', revenue: 0, orders: 0 },
      { day: 'Sat', revenue: 0, orders: 0 },
      { day: 'Sun', revenue: 0, orders: 0 }
    ];

    allOrders.forEach((o) => {
      const date = new Date(o.orderDate);
      const dayName = dayNames[date.getDay()];
      const item = weekdayDistribution.find((d) => d.day === dayName);
      if (item) {
        item.revenue += o.totalAmount;
        item.orders += 1;
      }
    });

    setDayOfWeekRevenue(weekdayDistribution.map((d) => ({
      ...d,
      revenue: parseFloat(d.revenue.toFixed(2))
    })));

    setForecastData(mlService.getSalesForecasts());
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <BarChart3 size={26} color="#10b981" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Sales Revenue Analytics
        </h1>
      </div>

      {/* Stats Summary cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        {/* Daily */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '0.6rem', borderRadius: '8px' }}>
            <DollarSign size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>Daily Sales (Today)</span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '0.1rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              ${stats.dailyRev.toFixed(2)}
            </h3>
          </div>
        </div>

        {/* Weekly */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ backgroundColor: '#d1fae5', color: '#10b981', padding: '0.6rem', borderRadius: '8px' }}>
            <Calendar size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>Weekly Sales (L7D)</span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '0.1rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              ${stats.weeklyRev.toFixed(2)}
            </h3>
          </div>
        </div>

        {/* Monthly */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.6rem', borderRadius: '8px' }}>
            <TrendingUp size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>Monthly Sales (L30D)</span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '0.1rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              ${stats.monthlyRev.toFixed(2)}
            </h3>
          </div>
        </div>

        {/* AOV */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ backgroundColor: '#f3e8ff', color: '#9333ea', padding: '0.6rem', borderRadius: '8px' }}>
            <ShoppingBag size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>Average Order Value</span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '0.1rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              ${stats.aov.toFixed(2)}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Monthly Trend Area Chart */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: 0, color: 'var(--text-dark, #0f172a)' }}>
              Monthly Sales Revenue Curve (2026 Year-to-Date)
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#16a34a', backgroundColor: '#dcfce7', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: '600' }}>
              Total Orders: {stats.totalOrders}
            </span>
          </div>
          <div style={{ width: '100%', height: '320px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenue}>
                <defs>
                  <linearGradient id="colorSalesRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color, #e2e8f0)" />
                <XAxis dataKey="month" stroke="var(--text-muted, #64748b)" fontSize={12} />
                <YAxis stroke="var(--text-muted, #64748b)" fontSize={12} />
                <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSalesRev)" name="Revenue ($)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Weekly & Daily breakdown row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '1.5rem'
      }}>
        {/* Weekly sales bar chart */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1.5rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Weekly Performance Breakdown (August 2026)
          </h3>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyRevenue}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color, #e2e8f0)" />
                <XAxis dataKey="week" stroke="var(--text-muted, #64748b)" fontSize={10} />
                <YAxis stroke="var(--text-muted, #64748b)" fontSize={12} />
                <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} name="Weekly Revenue ($)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Day of Week line chart */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1.5rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Revenue Distribution by Day of Week
          </h3>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dayOfWeekRevenue}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color, #e2e8f0)" />
                <XAxis dataKey="day" stroke="var(--text-muted, #64748b)" fontSize={12} />
                <YAxis stroke="var(--text-muted, #64748b)" fontSize={12} />
                <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                <Line type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={3} activeDot={{ r: 8 }} name="Revenue ($)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sales Forecast Section (ML Feature) */}
      <div style={{ marginTop: '1.5rem', backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ backgroundColor: '#d1fae5', color: '#10b981', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700' }}>AI MODEL</span>
              Predictive Sales Forecast (Next 6 Months)
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748b)', margin: '0.25rem 0 0' }}>
              Demo sales forecast based on synthetic historical data.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', alignItems: 'center' }} className="grid-forecast-layout">
          <div style={{ width: '100%', height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color, #e2e8f0)" />
                <XAxis dataKey="date" stroke="var(--text-muted, #64748b)" fontSize={12} />
                <YAxis stroke="var(--text-muted, #64748b)" fontSize={12} />
                <Tooltip formatter={(value) => [`$${value}`, 'Predicted Revenue']} />
                <Bar dataKey="predictedRevenue" fill="#8b5cf6" name="Forecasted Revenue ($)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color, #e2e8f0)' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: '700', margin: '0 0 0.75rem', color: 'var(--text-dark, #0f172a)' }}>Expected Trends</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem' }}>
              {forecastData.slice(0, 3).map((f, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color, #e2e8f0)', paddingBottom: '0.25rem' }}>
                  <span>Period: <strong>{f.date}</strong></span>
                  <span>Est: <strong style={{ color: '#8b5cf6' }}>${f.predictedRevenue.toFixed(2)}</strong> ({f.expectedTrend})</span>
                </div>
              ))}
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748b)', marginTop: '0.5rem', fontStyle: 'italic', lineHeight: '1.3' }}>
                Note: This simulation model uses Ridge Regression to project trends based on seasonal indicators.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesAnalytics;
