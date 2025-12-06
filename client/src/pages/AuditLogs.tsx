import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";

export default function AuditLogs() {
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [selectedUser, setSelectedUser] = useState<string>("");

  // الحصول على جميع سجلات التدقيق
  const { data: allLogs = [] } = trpc.audit.getAllLogs.useQuery();

  // تصفية السجلات
  const filteredLogs = allLogs.filter((log) => {
    if (selectedTable && log.tableName !== selectedTable) return false;
    if (selectedUser && log.userId !== selectedUser) return false;
    return true;
  });

  // الحصول على قائمة الجداول الفريدة
  const tables = Array.from(new Set(allLogs.map((log) => log.tableName)));
  const users = Array.from(new Set(allLogs.map((log) => log.userId)));

  const getActionBadge = (action: string) => {
    const variants: Record<string, "default" | "destructive" | "secondary"> = {
      CREATE: "secondary",
      UPDATE: "default",
      DELETE: "destructive",
    };
    const labels: Record<string, string> = {
      CREATE: "إنشاء",
      UPDATE: "تعديل",
      DELETE: "حذف",
    };
    return (
      <Badge variant={variants[action] || "default"}>
        {labels[action] || action}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">سجل التدقيق</h1>
        <p className="text-muted-foreground">
          عرض جميع عمليات الحذف والتعديل على البيانات
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>التصفية</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">الجدول</label>
              <select
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md"
              >
                <option value="">جميع الجداول</option>
                {tables.map((table) => (
                  <option key={table} value={table}>
                    {table}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">المستخدم</label>
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md"
              >
                <option value="">جميع المستخدمين</option>
                {users.map((user) => (
                  <option key={user} value={user}>
                    {user}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setSelectedTable("");
              setSelectedUser("");
            }}
          >
            إعادة تعيين
          </Button>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>السجلات ({filteredLogs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>العملية</TableHead>
                  <TableHead>الجدول</TableHead>
                  <TableHead>المستخدم</TableHead>
                  <TableHead>الوصف</TableHead>
                  <TableHead>التاريخ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      لا توجد سجلات
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{getActionBadge(log.action)}</TableCell>
                      <TableCell className="font-medium">{log.tableName}</TableCell>
                      <TableCell>{log.userId}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {log.description}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDistanceToNow(new Date(log.createdAt), {
                          locale: ar,
                          addSuffix: true,
                        })}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

