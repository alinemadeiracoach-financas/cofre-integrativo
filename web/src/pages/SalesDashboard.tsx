import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Layout } from '@/components/Layout';

interface SalesMetric {
  date: string;
  revenue: number;
  orders: number;
}

interface EbookSales {
  title: string;
  sales: number;
  revenue: number;
}

interface ConversionMetric {
  name: string;
  value: number;
}

export default function SalesDashboard() {
  const [salesData, setSalesData] = useState<SalesMetric[]>([]);
  const [ebookSales, setEbookSales] = useState<EbookSales[]>([]);
  const [conversionData, setConversionData] = useState<ConversionMetric[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [conversionRate, setConversionRate] = useState(0);
  const [avgOrderValue, setAvgOrderValue] = useState(0);

  useEffect(() => {
    // Fetch sales data from API
    fetchSalesData();
  }, []);

  const fetchSalesData = async () => {
    try {
      // Mock data - replace with real API call
      const mockSalesData: SalesMetric[] = [
        { date: '01/03', revenue: 2500, orders: 5 },
        { date: '02/03', revenue: 3200, orders: 8 },
        { date: '03/03', revenue: 2800, orders: 6 },
        { date: '04/03', revenue: 4100, orders: 10 },
        { date: '05/03', revenue: 3500, orders: 7 },
        { date: '06/03', revenue: 5200, orders: 12 },
        { date: '07/03', revenue: 4800, orders: 11 },
      ];

      const mockEbookSales: EbookSales[] = [
        { title: 'Finanças Básicas', sales: 45, revenue: 3555 },
        { title: 'Organize as finanças', sales: 32, revenue: 6368 },
        { title: '03 Erros Financeiros', sales: 128, revenue: 0 },
        { title: 'Explorando a Rotina', sales: 38, revenue: 3762 },
        { title: 'Curando a Vida Financeira', sales: 25, revenue: 4975 },
      ];

      const mockConversionData: ConversionMetric[] = [
        { name: 'Visitantes', value: 2500 },
        { name: 'Carrinho', value: 450 },
        { name: 'Compras', value: 168 },
      ];

      setSalesData(mockSalesData);
      setEbookSales(mockEbookSales);
      setConversionData(mockConversionData);

      // Calculate metrics
      const total = mockSalesData.reduce((sum, item) => sum + item.revenue, 0);
      const orders = mockSalesData.reduce((sum, item) => sum + item.orders, 0);
      const conversion = ((168 / 2500) * 100).toFixed(2);
      const avgOrder = (total / orders).toFixed(2);

      setTotalRevenue(total);
      setTotalOrders(orders);
      setConversionRate(parseFloat(conversion));
      setAvgOrderValue(parseFloat(avgOrder));
    } catch (error) {
      console.error('Error fetching sales data:', error);
    }
  };

  const COLORS = ['#C6A756', '#D9A5A5', '#8B1E2D', '#F3E8E2', '#0B0B0B'];

  return (
    <Layout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard de Vendas</h1>
          <p className="text-muted mt-2">Métricas e análise de desempenho do mês</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted">Receita Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                R$ {(totalRevenue / 100).toFixed(2)}
              </div>
              <p className="text-xs text-muted mt-1">+12% vs mês anterior</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted">Total de Pedidos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{totalOrders}</div>
              <p className="text-xs text-muted mt-1">+8% vs mês anterior</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted">Ticket Médio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">R$ {avgOrderValue}</div>
              <p className="text-xs text-muted mt-1">+5% vs mês anterior</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted">Taxa de Conversão</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{conversionRate}%</div>
              <p className="text-xs text-muted mt-1">+2% vs mês anterior</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Receita por Dia</CardTitle>
              <CardDescription>Últimos 7 dias</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#C6A756"
                    strokeWidth={2}
                    name="Receita (R$)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Orders Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Pedidos por Dia</CardTitle>
              <CardDescription>Últimos 7 dias</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="orders" fill="#C6A756" name="Pedidos" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* E-book Sales */}
          <Card>
            <CardHeader>
              <CardTitle>E-books Mais Vendidos</CardTitle>
              <CardDescription>Top 5 e-books</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={ebookSales}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 200 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="title" type="category" width={190} />
                  <Tooltip />
                  <Bar dataKey="sales" fill="#C6A756" name="Vendas" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Conversion Funnel */}
          <Card>
            <CardHeader>
              <CardTitle>Funil de Conversão</CardTitle>
              <CardDescription>Visitantes → Compras</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={conversionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {conversionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* E-book Revenue Table */}
        <Card>
          <CardHeader>
            <CardTitle>Receita por E-book</CardTitle>
            <CardDescription>Detalhamento de vendas e receita</CardDescription>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4 text-muted">E-book</th>
                  <th className="text-right py-2 px-4 text-muted">Vendas</th>
                  <th className="text-right py-2 px-4 text-muted">Receita</th>
                  <th className="text-right py-2 px-4 text-muted">% do Total</th>
                </tr>
              </thead>
              <tbody>
                {ebookSales.map((ebook, index) => (
                  <tr key={index} className="border-b hover:bg-surface">
                    <td className="py-3 px-4 text-foreground">{ebook.title}</td>
                    <td className="text-right py-3 px-4 text-foreground">{ebook.sales}</td>
                    <td className="text-right py-3 px-4 text-foreground">
                      R$ {(ebook.revenue / 100).toFixed(2)}
                    </td>
                    <td className="text-right py-3 px-4 text-primary font-semibold">
                      {((ebook.revenue / totalRevenue) * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
