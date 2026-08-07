import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { ExternalLink, X, Landmark, Building2, School, Briefcase, ArrowRight } from 'lucide-react';
import { provinces, destinationMeta, type DestinationId, type Reliability } from '@/data/phdData';
import { Badge } from '@/components/ui/badge';

const destIcons: Record<DestinationId, typeof Landmark> = {
  talent: Landmark,
  civil: Building2,
  university: School,
  enterprise: Briefcase,
};

const reliabilityStyle: Record<Reliability, string> = {
  官方: 'bg-emerald-800/10 text-emerald-900 border-emerald-800/20',
  第三方参考: 'bg-amber-700/10 text-amber-900 border-amber-700/25',
  估算: 'bg-stone-500/10 text-stone-600 border-stone-400/30',
};

export default function ProvinceExplorer() {
  const [provinceId, setProvinceId] = useState('anhui');
  const [destId, setDestId] = useState<DestinationId | null>(null);

  const province = provinces.find((p) => p.id === provinceId)!;
  const activeDest = province.destinations.find((d) => d.id === destId) ?? null;

  const chartData = useMemo(
    () =>
      province.destinations.map((d) => {
        const amounts = d.entries.map((e) => e.amount).sort((a, b) => b - a);
        const typical = amounts.length >= 3 ? amounts[1] : amounts[0];
        return {
          name: d.label,
          典型待遇: typical,
          最高待遇: amounts[0],
          color: destinationMeta[d.id].color,
        };
      }),
    [province],
  );

  return (
    <div>
      {/* 省份 Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {provinces.map((p) => {
          const active = p.id === provinceId;
          return (
            <button
              key={p.id}
              onClick={() => {
                setProvinceId(p.id);
                setDestId(null);
              }}
              className={`relative rounded-xl px-5 py-2.5 text-base transition-colors ${
                active ? 'text-primary-foreground' : 'bg-card text-muted-foreground hover:text-foreground card-shadow'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="prov-pill"
                  className="absolute inset-0 rounded-xl bg-primary card-shadow"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10 font-medium">{p.name}</span>
            </button>
          );
        })}
      </div>

      {/* 省情概览 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={province.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <p className="mt-5 max-w-4xl rounded-2xl border border-border bg-card p-5 text-sm leading-7 text-muted-foreground card-shadow">
            <span className="mr-2 font-serif text-base font-semibold text-foreground">{province.name}概览</span>
            {province.summary}
          </p>

          {/* 四大去向卡片 */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {province.destinations.map((d, i) => {
              const Icon = destIcons[d.id];
              const max = Math.max(...d.entries.map((e) => e.amount));
              return (
                <motion.button
                  key={d.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                  whileHover={{ y: -4 }}
                  onClick={() => setDestId(d.id)}
                  className="group rounded-2xl border border-border bg-card p-5 text-left card-shadow transition-shadow hover:card-shadow-lg"
                >
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${destinationMeta[d.id].color}18`, color: destinationMeta[d.id].color }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-lg font-semibold">{d.label}</h3>
                  <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-xs leading-5 text-muted-foreground">{d.tagline}</p>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-[11px] text-muted-foreground">最高条目金额</p>
                      <p className="font-serif text-xl font-bold" style={{ color: destinationMeta[d.id].color }}>
                        {max}<span className="ml-0.5 text-xs font-normal">万元</span>
                      </p>
                    </div>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground transition-colors group-hover:text-primary">
                      {d.entries.length} 条 <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* 省内对比图表 */}
          <div className="mt-6 rounded-2xl border border-border bg-card p-6 card-shadow">
            <h3 className="text-base font-semibold">{province.short} · 各去向待遇对比（万元）</h3>
            <p className="mt-1 text-xs text-muted-foreground">"典型待遇"取该去向金额第 2 高条目（更贴近普通博士）；"最高待遇"为条目最大值。点击上方卡片查看明细。</p>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E0D4" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#7A7166', fontSize: 12 }} axisLine={{ stroke: '#DDD5C7' }} tickLine={false} />
                  <YAxis tick={{ fill: '#7A7166', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(180,140,80,0.08)' }}
                    contentStyle={{ borderRadius: 12, border: '1px solid #E0D8CA', background: '#FFFDF9', fontSize: 12 }}
                    formatter={(v: number) => [`${v} 万元`]}
                  />
                  <Bar dataKey="典型待遇" radius={[6, 6, 0, 0]}>
                    {chartData.map((d) => (
                      <Cell key={d.name} fill={d.color} fillOpacity={0.9} />
                    ))}
                  </Bar>
                  <Bar dataKey="最高待遇" radius={[6, 6, 0, 0]}>
                    {chartData.map((d) => (
                      <Cell key={d.name} fill={d.color} fillOpacity={0.35} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* 详情滑入面板 */}
      <AnimatePresence>
        {activeDest && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDestId(null)}
              className="fixed inset-0 z-40 bg-stone-900/30 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 34 }}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-xl overflow-y-auto border-l border-border bg-background p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{province.name}</p>
                  <h2 className="mt-1 text-2xl font-bold" style={{ color: destinationMeta[activeDest.id].color }}>
                    {activeDest.label}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">{activeDest.tagline}</p>
                </div>
                <button
                  onClick={() => setDestId(null)}
                  className="rounded-full border border-border bg-card p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  aria-label="关闭"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {activeDest.entries.map((e, i) => (
                  <motion.article
                    key={e.title + i}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + i * 0.05 }}
                    className="rounded-2xl border border-border bg-card p-5 card-shadow"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-serif text-base font-semibold leading-snug">{e.title}</h4>
                        <p className="mt-0.5 text-xs text-muted-foreground">{e.org} · {e.year}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-serif text-2xl font-bold text-primary">{e.amount}</p>
                        <p className="text-[10px] text-muted-foreground">万元</p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-foreground/85">{e.amountLabel}</p>
                    <p className="mt-2 rounded-lg bg-secondary/70 px-3 py-2 text-xs leading-5 text-muted-foreground">
                      条件：{e.conditions}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className={reliabilityStyle[e.reliability]}>{e.reliability}</Badge>
                      <a
                        href={e.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary/90 underline-offset-2 hover:underline"
                      >
                        {e.source.length > 30 ? e.source.slice(0, 30) + '…' : e.source}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </motion.article>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
