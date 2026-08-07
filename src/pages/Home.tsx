import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, Map, Compass } from 'lucide-react';
import { provinces, dataSources } from '@/data/phdData';
import ProvinceExplorer from '@/components/ProvinceExplorer';
import CompareView from '@/components/CompareView';
import RouteView from '@/components/RouteView';

type View = 'province' | 'compare' | 'route';

const views: { id: View; label: string; icon: typeof Map }[] = [
  { id: 'province', label: '分省浏览', icon: Map },
  { id: 'compare', label: '五省对比', icon: GraduationCap },
  { id: 'route', label: '职业路线分析', icon: Compass },
];

export default function Home() {
  const [view, setView] = useState<View>('province');

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight tracking-wide">五省博士就业待遇对比</h1>
              <p className="text-xs text-muted-foreground">皖 · 苏 · 浙 · 湘 · 冀 / 2023–2026 公开数据</p>
            </div>
          </div>
          <nav className="flex items-center gap-1 rounded-full border border-border bg-card p-1 card-shadow">
            {views.map((v) => {
              const active = view === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setView(v.id)}
                  className={`relative rounded-full px-3 py-1.5 text-sm transition-colors sm:px-4 ${
                    active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <v.icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{v.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            {view === 'province' && <ProvinceExplorer />}
            {view === 'compare' && <CompareView />}
            {view === 'route' && <RouteView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 页脚 */}
      <footer className="border-t border-border/70 bg-secondary/50">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <h3 className="text-sm font-semibold">数据来源</h3>
          <ul className="mt-2 space-y-1 text-xs leading-relaxed text-muted-foreground">
            {dataSources.map((s) => (
              <li key={s}>· {s}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            免责声明：本站数据整理自政府官网、人社局公告、高校人事处招聘公告及公开媒体，条目均标注来源与可信度（官方 / 第三方参考 / 估算）。
            政策时效性强，实际待遇以官方最新文件及用人单位正式 offer 为准；"职业路线分析"中的收入为基于公开典型值的估算，不构成职业建议。
            共收录 {provinces.reduce((n, p) => n + p.destinations.reduce((m, d) => m + d.entries.length, 0), 0)} 条数据。
          </p>
        </div>
      </footer>
    </div>
  );
}
