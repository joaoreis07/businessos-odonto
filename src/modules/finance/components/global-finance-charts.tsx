"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { moneyBrl, paymentMethodLabel } from "../utils/finance-status";

const PIE_COLORS = ["#0066FF", "#0D1B2A", "#1FA24A", "#F59E0B", "#6366F1", "#14B8A6", "#EF4444"];

type CashFlowPoint = { key: string; inflow: string; outflow: string; balance: string };
type CategoryPoint = { name: string; amount: string };
type MethodPoint = { method: string; amount: string };

export function GlobalFinanceCharts({
  cashFlowSeries,
  expenseByCategory,
  inflowByMethod,
}: {
  cashFlowSeries: CashFlowPoint[];
  expenseByCategory: CategoryPoint[];
  inflowByMethod: MethodPoint[];
}) {
  const flowData = cashFlowSeries.map((row) => ({
    label: row.key.slice(5),
    receitas: Number(row.inflow),
    despesas: Number(row.outflow),
  }));

  const categoryData = expenseByCategory.map((row) => ({
    name: row.name,
    value: Number(row.amount),
  }));

  const methodData = inflowByMethod.map((row) => ({
    name: paymentMethodLabel(row.method),
    value: Number(row.amount),
  }));

  return (
    <div className="grid min-w-0 gap-3 lg:grid-cols-3">
      <div className="surface-card min-w-0 p-4 lg:col-span-2">
        <h3 className="text-sm font-semibold text-foreground">Fluxo de caixa realizado</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">Entradas e saídas efetivamente registradas no período.</p>
        <div className="mt-4 h-56 min-w-0">
          {flowData.length === 0 ? (
            <p className="flex h-full items-center justify-center text-sm text-muted-foreground">Sem movimentações no período.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flowData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => moneyBrl.format(Number(v))} width={72} />
                <Tooltip formatter={(value: number) => moneyBrl.format(value)} />
                <Legend />
                <Bar dataKey="receitas" name="Recebido" fill="#48AC89" radius={[4, 4, 0, 0]} />
                <Bar dataKey="despesas" name="Pago" fill="#F05A64" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="surface-card min-w-0 space-y-4 p-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Despesas por categoria</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Pagamentos de contas a pagar no período.</p>
          <div className="mt-3 h-40">
            {categoryData.length === 0 ? (
              <p className="flex h-full items-center justify-center text-xs text-muted-foreground">Sem despesas pagas.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={36} outerRadius={58} paddingAngle={2}>
                    {categoryData.map((_, index) => (
                      <Cell key={categoryData[index].name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => moneyBrl.format(value)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">Recebimentos por forma</h3>
          <ul className="mt-2 space-y-1.5">
            {methodData.length === 0 ? (
              <li className="text-xs text-muted-foreground">Nenhum recebimento no período.</li>
            ) : (
              methodData.map((row) => (
                <li key={row.name} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{row.name}</span>
                  <span className="font-medium tabular-nums text-foreground">{moneyBrl.format(row.value)}</span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
