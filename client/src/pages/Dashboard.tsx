import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import {
  BarChart3,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
  AlertCircle,
} from "lucide-react";
import { useMemo } from "react";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: materials } = trpc.materials.list.useQuery();
  const { data: mixtures } = trpc.mixtures.list.useQuery();
  const { data: customers } = trpc.sales.listCustomers.useQuery();
  const { data: sales } = trpc.sales.listSales.useQuery();
  const { data: expenses } = trpc.expenses.list.useQuery();

  const stats = useMemo(() => {
    const totalMaterials = materials?.length || 0;
    const totalMixtures = mixtures?.length || 0;
    const totalCustomers = customers?.length || 0;
    const totalSales = sales?.length || 0;

    const totalRevenue = sales?.reduce(
      (sum, sale) => sum + parseFloat(sale.finalTotal || "0"),
      0
    ) || 0;

    const totalExpenses = expenses?.reduce(
      (sum, exp) => sum + parseFloat(exp.amount || "0"),
      0
    ) || 0;

    const netProfit = totalRevenue - totalExpenses;

    const lowStockMaterials = materials?.filter(
      (m) =>
        parseFloat(m.currentQuantity || "0") <
        parseFloat(m.minimumThreshold || "0")
    ) || [];

    return {
      totalMaterials,
      totalMixtures,
      totalCustomers,
      totalSales,
      totalRevenue,
      totalExpenses,
      netProfit,
      lowStockMaterials,
    };
  }, [materials, mixtures, customers, sales, expenses]);

  const StatCard = ({
    title,
    value,
    icon: Icon,
    color,
  }: {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className={`p-2 rounded-lg ${color}`}>{Icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          مرحبا، {user?.name}! 👋
        </h1>
        <p className="text-muted-foreground mt-2">
          إليك ملخص أداء مصنعك اليوم
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="إجمالي المواد الخام"
          value={stats.totalMaterials}
          icon={<Package className="w-5 h-5 text-blue-600" />}
          color="bg-blue-100"
        />
        <StatCard
          title="الخلطات المُنتجة"
          value={stats.totalMixtures}
          icon={<BarChart3 className="w-5 h-5 text-green-600" />}
          color="bg-green-100"
        />
        <StatCard
          title="الزبائن النشطين"
          value={stats.totalCustomers}
          icon={<Users className="w-5 h-5 text-purple-600" />}
          color="bg-purple-100"
        />
        <StatCard
          title="إجمالي المبيعات"
          value={stats.totalSales}
          icon={<ShoppingCart className="w-5 h-5 text-orange-600" />}
          color="bg-orange-100"
        />
      </div>

      {/* Financial Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              إجمالي الإيرادات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {stats.totalRevenue.toFixed(2)} د.ع
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              إجمالي المصروفات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              {stats.totalExpenses.toFixed(2)} د.ع
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              الربح الصافي
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-3xl font-bold ${
                stats.netProfit >= 0 ? "text-blue-600" : "text-red-600"
              }`}
            >
              {stats.netProfit.toFixed(2)} د.ع
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {stats.lowStockMaterials.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertCircle className="w-5 h-5" />
              تنبيهات المخزون المنخفض
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.lowStockMaterials.map((material) => (
                <div
                  key={material.id}
                  className="flex justify-between items-center p-2 bg-white rounded border border-yellow-200"
                >
                  <span className="font-medium">{material.name}</span>
                  <span className="text-sm text-muted-foreground">
                    المتاح: {material.currentQuantity} {material.unit} (الحد الأدنى:{" "}
                    {material.minimumThreshold})
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>النشاط الأخير</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>لا توجد بيانات حالياً</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

