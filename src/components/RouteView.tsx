import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { User, TrendingUp, Milestone } from 'lucide-react';
import { routeSeries, routeStages } from '@/data/phdData';

export default function RouteView() {
  const cumData = useMemo(() => {
    const acc: Record<string, number> = {};
    return Array.from({ length: 10 }, (_, i) => {
      const row: Record<string, number | string> = { year: `第${i + 1}年` };
      for (const s of routeSeries) {
        acc[s.key] = (acc[s.key] ?? 0) + s.yearly[i];
        row[s.name] = Math.round(acc[s.key]);
      }
      return row;
    });
  }, []);

  const totals = routeSeries.map((s) => ({
    name: s.name,
    color: s.color,
    total: Math.round(s.yearly.reduce((a, b) => a + b, 0)),
  }));

  return (
    <div>
      {/* 用户画像 */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5 card-shadow">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <User className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold">职业路线分析 · 用户画像</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            安徽大学计算机博士 · 1998 年生（2026 年毕业约 28 岁）· 目标：<span className="font-medium text-primary">先挣钱，后稳定</span>
          </p>
        </div>
      </div>

      {/* 分阶段路线 */}
      <div className="mt-6 space-y-4">
        {routeStages.map((stage, i) => (
          <motion.section
            key={stage.phase}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="relative rounded-2xl border border-border bg-card p-6 card-shadow"
          >
            <div className="flex items-center gap-2">
              <Milestone className="h-4 w-4 text-primary" />
              <p className="text-xs font-medium uppercase tracking-wide text-primary">{stage.phase}</p>
            </div>
            <h3 className="mt-2 text-lg font-semibold">{stage.title}</h3>
            <ul className="mt-3 space-y-2">
              {stage.points.map((pt) => (
                <li key={pt.slice(0, 12)} className="flex gap-2 text-sm leading-6 text-foreground/85">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/50" />
                  {pt}
                </li>
              ))}
            </ul>
          </motion.section>
        ))}
      </div>

      {/* 10 年累计收入估算 */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mt-8 rounded-2xl border border-border bg-card p-6 card-shadow"
      >
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h3 className="text-lg font-semibold">10 年累计收入估算（万元）</h3>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">三条路线均基于数据文件中的真实典型值建模，估算口径见下方说明。</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {totals.map((t) => (
            <div key={t.name} className="rounded-xl border border-border bg-secondary/50 p-4">
              <p className="text-xs leading-5 text-muted-foreground">{t.name}</p>
              <p className="mt-1 font-serif text-2xl font-bold" style={{ color: t.color }}>
                {t.total}<span className="ml-1 text-xs font-normal text-muted-foreground">万 / 10 年</span>
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={cumData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E0D4" vertical={false} />
              <XAxis dataKey="year" tick={{ fill: '#7A7166', fontSize: 12 }} axisLine={{ stroke: '#DDD5C7' }} tickLine={false} />
              <YAxis tick={{ fill: '#7A7166', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #E0D8CA', background: '#FFFDF9', fontSize: 12 }}
                formatter={(v: number) => [`${v} 万元`]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {routeSeries.map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.name}
                  stroke={s.color}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: s.color }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 space-y-2">
          {routeSeries.map((s) => (
            <p key={s.key} className="rounded-lg bg-secondary/60 px-4 py-2.5 text-xs leading-5 text-muted-foreground">
              <span className="font-medium" style={{ color: s.color }}>{s.name}：</span>{s.note}
            </p>
          ))}
        </div>
      </motion.div>

      {/* 结论 */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32 }}
        className="mt-6 rounded-2xl border border-primary/25 bg-primary/5 p-6"
      >
        <h3 className="text-base font-semibold text-primary">结论：先企业、后高校，选调作兜底</h3>
        <p className="mt-2 text-sm leading-7 text-foreground/85">
          按估算，企业路线 10 年累计约 {totals[0].total} 万，分别是高校路线（{totals[1].total} 万）的约 {(totals[0].total / totals[1].total).toFixed(1)} 倍、
          选调路线（{totals[2].total} 万）的约 {(totals[0].total / totals[2].total).toFixed(1)} 倍。建议毕业先去杭州（蚂蚁/海康/之江实验室，叠加杭州 10 万生活补贴）
          或合肥（科大讯飞/长鑫存储，叠加 12 万购房补贴）工作 3–5 年；32 岁前带着成果回安徽高校走人才引进（安大青年俊才年薪可达 30 万 + 安家费可达 100 万，
          或省属高校安家费 50–110 万），安徽定向选调（32 周岁红线）作为兜底通道。注意 2030 年前后是选调与 35 岁购房补贴的年龄窗口，切换宜早不宜迟。
        </p>
      </motion.div>
    </div>
  );
}
