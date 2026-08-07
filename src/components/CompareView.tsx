import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { provinces, destinationMeta, type DestinationId } from '@/data/phdData';

const provColors: Record<string, string> = {
  安徽: '#B45309',
  江苏: '#D97706',
  浙江: '#92400E',
  湖南: '#A8A29E',
  河北: '#78716C',
};

type Mode = 'max' | 'typical';

export default function CompareView() {
  const [mode, setMode] = useState<Mode>('typical');

  const destIds: DestinationId[] = ['talent', 'civil', 'university', 'enterprise'];

  const chartData = useMemo(() => {
    return destIds.map((dId) => {
      const row: Record<string, string | number> = { name: destinationMeta[dId].label };
      for (const p of provinces) {
        const dest = p.destinations.find((d) => d.id === dId)!;
        const amounts = dest.entries.map((e) => e.amount).sort((a, b) => b - a);
        const value = mode === 'max' ? amounts[0] : amounts.length >= 3 ? amounts[1] : amounts[0];
        row[p.short] = value;
      }
      return row;
    });
  }, [mode]);

  const highlights = useMemo(() => {
    return destIds.map((dId) => {
      let best = { prov: '', value: -1 };
      for (const p of provinces) {
        const dest = p.destinations.find((d) => d.id === dId)!;
        const amounts = dest.entries.map((e) => e.amount).sort((a, b) => b - a);
        const value = mode === 'max' ? amounts[0] : amounts.length >= 3 ? amounts[1] : amounts[0];
        if (value > best.value) best = { prov: p.short, value };
      }
      return { dId, ...best };
    });
  }, [mode]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">五省跨省对比</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            按四大去向对比五省待遇（万元）。注意：各去向金额口径不同（安家费/购房补贴为一次性，薪资为年度），请结合明细理解。
          </p>
        </div>
        <div className="flex rounded-full border border-border bg-card p-1 card-shadow">
          {(['typical', 'max'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                mode === m ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {m === 'typical' ? '典型值' : '最高值'}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 rounded-2xl border border-border bg-card p-6 card-shadow"
      >
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E0D4" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#7A7166', fontSize: 13 }} axisLine={{ stroke: '#DDD5C7' }} tickLine={false} />
              <YAxis tick={{ fill: '#7A7166', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(180,140,80,0.08)' }}
                contentStyle={{ borderRadius: 12, border: '1px solid #E0D8CA', background: '#FFFDF9', fontSize: 12 }}
                formatter={(v: number) => [`${v} 万元`]}
              />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              {provinces.map((p) => (
                <Bar key={p.id} dataKey={p.short} fill={provColors[p.short]} radius={[5, 5, 0, 0]} maxBarSize={38} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map((h, i) => (
          <motion.div
            key={h.dId}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="rounded-2xl border border-border bg-card p-4 card-shadow"
          >
            <p className="text-xs text-muted-foreground">{destinationMeta[h.dId].label} · {mode === 'typical' ? '典型值' : '最高值'}领先</p>
            <p className="mt-2 font-serif text-xl font-bold" style={{ color: provColors[h.prov] }}>{h.prov}</p>
            <p className="mt-1 text-sm text-muted-foreground">{h.value} 万元</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-amber-800/20 bg-amber-50/60 p-5 text-sm leading-7 text-amber-950/80">
        <p className="font-semibold">读图提示</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>"典型值"取各省该去向金额第 2 高条目，避免被顶尖人才层次（如合工大 270 万、湖大 265 万）拉高失真；"最高值"为该去向条目最大值。</li>
          <li>高校去向金额多为"年薪 + 安家费"合并口径（如南大 27 万年薪 + 100 万房补 ≈ 127 万），与纯年薪不可直接相比。</li>
          <li>公务员/选调去向官方普遍不公布薪资，图中为公告补贴或第三方估算收入，可信度以条目徽标为准。</li>
        </ul>
      </div>
    </div>
  );
}
