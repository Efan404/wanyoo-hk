import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { STORES, CODE_TO_SLUG } from "@/lib/wanyoo";

export default function HomePage() {
  const stores = Object.entries(STORES).map(([code, name]) => ({
    code,
    name,
    slug: CODE_TO_SLUG[code],
  }));

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-3xl px-4 py-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-emerald-400 tracking-tight">
            网鱼电竞 · 香港
          </h1>
          <span className="text-xs text-muted-foreground">选择门店查看实时座位</span>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-6 pb-24">
        <h2 className="text-xl font-bold mb-4">门店列表</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {stores.map((store) => (
            <Link
              key={store.code}
              href={`/store/${store.slug}`}
              className="group block"
            >
              <Card className="transition-colors hover:bg-muted/50">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">
                      {store.name}
                    </span>
                    <span className="text-sm text-muted-foreground group-hover:text-emerald-400 transition-colors">
                      查看座位 →
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
