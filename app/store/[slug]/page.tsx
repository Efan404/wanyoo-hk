"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { STORES, SLUG_TO_CODE } from "@/lib/wanyoo";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import type { ReactZoomPanPinchContentRef } from "react-zoom-pan-pinch";

interface ElementData {
  id: number;
  elementCode: string;
  displayName?: string | null;
  pointX?: number;
  pointY?: number;
  width?: number;
  height?: number;
  rotate?: number;
  refEntityNo?: string | null;
}

interface LayoutData {
  data?: {
    areas?: {
      elements: ElementData[];
    }[];
  };
}

interface ClientInfo {
  clientNo: string;
  status: number;
}

interface LiveData {
  data?: {
    totalNos?: number;
    onlineNos?: number;
    availableNos?: number;
    clients?: ClientInfo[];
  };
}

const IDLE_TIMEOUT_MS = 10 * 60 * 1000;
const REFRESH_INTERVAL_MS = 30 * 1000;
const WATCHDOG_INTERVAL_MS = 10 * 1000;

export default function StorePage() {
  const params = useParams();
  const slug = (params.slug as string).toLowerCase();
  const code = SLUG_TO_CODE[slug];
  const name = code ? STORES[code] || code : slug;

  const [layout, setLayout] = useState<LayoutData | null>(null);
  const [live, setLive] = useState<LiveData | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);

  const lastInteractionRef = useRef<number>(Date.now());
  const pausedRef = useRef<boolean>(false);
  const transformRef = useRef<ReactZoomPanPinchContentRef | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const fetchLayout = useCallback(async () => {
    if (!code) return;
    try {
      const res = await fetch(`/api/store/${code}/layout`);
      setLayout(await res.json());
    } catch (e: any) {
      setError(e.message || "平面图加载失败");
    }
  }, [code]);

  const fetchLive = useCallback(async () => {
    if (!code) return;
    setRefreshing(true);
    try {
      const res = await fetch(`/api/store/${code}/live`);
      setLive(await res.json());
    } catch (e: any) {
      // Keep old data on refresh error
      console.error("Live refresh failed:", e);
    } finally {
      setRefreshing(false);
    }
  }, [code]);

  // Initial load
  useEffect(() => {
    if (!code) {
      setError("未知的门店链接");
      setInitialLoading(false);
      return;
    }

    let mounted = true;
    const load = async () => {
      setInitialLoading(true);
      await Promise.all([fetchLayout(), fetchLive()]);
      if (mounted) setInitialLoading(false);
    };
    load();

    return () => {
      mounted = false;
    };
  }, [code, fetchLayout, fetchLive]);

  // Auto refresh interval
  useEffect(() => {
    if (!code || initialLoading) return;
    const id = setInterval(() => {
      if (!pausedRef.current) {
        fetchLive();
      }
    }, REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [code, initialLoading, fetchLive]);

  // Idle watchdog
  useEffect(() => {
    const id = setInterval(() => {
      if (!pausedRef.current && Date.now() - lastInteractionRef.current > IDLE_TIMEOUT_MS) {
        setPaused(true);
      }
    }, WATCHDOG_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const resume = useCallback(() => {
    lastInteractionRef.current = Date.now();
    setPaused(false);
    fetchLive();
  }, [fetchLive]);

  const onInteraction = useCallback(() => {
    lastInteractionRef.current = Date.now();
  }, []);

  const statusMap = useMemo(() => {
    const map: Record<string, number> = {};
    live?.data?.clients?.forEach((c) => {
      map[c.clientNo] = c.status;
    });
    return map;
  }, [live]);

  const elements = useMemo(() => {
    return layout?.data?.areas?.[0]?.elements || [];
  }, [layout]);

  const { minX, minY, width, height } = useMemo(() => {
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    elements.forEach((el) => {
      const x = el.pointX || 0;
      const y = el.pointY || 0;
      const w = el.width || 0;
      const h = el.height || 0;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + w);
      maxY = Math.max(maxY, y + h);
    });

    const hasElements = elements.length > 0;
    const padding = 200;
    if (hasElements) {
      minX -= padding;
      minY -= padding;
      maxX += padding;
      maxY += padding;
    } else {
      minX = 0;
      minY = 0;
      maxX = 100;
      maxY = 100;
    }
    return { minX, minY, width: maxX - minX, height: maxY - minY };
  }, [elements]);

  const svgContent = useMemo(() => {
    return elements.map((el) => {
      const x = el.pointX || 0;
      const y = el.pointY || 0;
      const w = el.width || 0;
      const h = el.height || 0;
      const rotate = el.rotate || 0;
      const codeType = el.elementCode;
      const label = el.displayName || "";
      const refNo = el.refEntityNo;
      const transformAttr = rotate
        ? `rotate(${rotate}, ${x + w / 2}, ${y + h / 2})`
        : undefined;

      if (codeType === "SEAT") {
        const status =
          refNo && statusMap[refNo] !== undefined ? statusMap[refNo] : -1;
        let fill = "rgba(16,185,129,0.75)"; // idle
        if (status === 1) fill = "rgba(239,68,68,0.75)";
        else if (status === 2) fill = "rgba(245,158,11,0.75)";
        else if (status === 3) fill = "rgba(107,114,128,0.75)";
        const cx = x + w / 2;
        const cy = y + h / 2;
        // Counter-rotate the label so it always reads upright
        const textTransform = rotate
          ? `rotate(${-rotate}, ${cx}, ${cy})`
          : undefined;
        const fontSize = Math.max(10, Math.min(w, h) * 0.38);
        return (
          <g key={el.id}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={6}
              ry={6}
              fill={fill}
              stroke="#374151"
              strokeWidth={2}
              transform={transformAttr}
            />
            {w > 20 && h > 20 && label && (
              <text
                x={cx}
                y={cy}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#ffffff"
                fontSize={fontSize}
                fontWeight="bold"
                fontFamily="var(--font-geist-sans), system-ui, sans-serif"
                pointerEvents="none"
                transform={textTransform}
              >
                {label}
              </text>
            )}
          </g>
        );
      }

      if (codeType === "PRIVATE_ROOM") {
        return (
          <g key={el.id}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={4}
              ry={4}
              fill="rgba(75,85,99,0.25)"
              stroke="#4b5563"
              strokeWidth={2}
              transform={transformAttr}
            />
            {label && (
              <text
                x={x + w / 2}
                y={y + h / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#9ca3af"
                fontSize={14}
                fontWeight="bold"
                fontFamily="var(--font-geist-sans), system-ui, sans-serif"
                pointerEvents="none"
                transform={transformAttr}
              >
                {label}
              </text>
            )}
          </g>
        );
      }

      if (codeType === "BAR_COUNTER") {
        return (
          <g key={el.id}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={4}
              ry={4}
              fill="rgba(139,92,246,0.2)"
              stroke="#8b5cf6"
              strokeWidth={2}
              transform={transformAttr}
            />
            {label && (
              <text
                x={x + w / 2}
                y={y + h / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#c4b5fd"
                fontSize={10}
                fontFamily="var(--font-geist-sans), system-ui, sans-serif"
                pointerEvents="none"
                transform={transformAttr}
              >
                {label}
              </text>
            )}
          </g>
        );
      }

      if (codeType === "ENTER") {
        return (
          <g key={el.id}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={2}
              ry={2}
              fill="rgba(59,130,246,0.2)"
              stroke="#3b82f6"
              strokeWidth={2}
              transform={transformAttr}
            />
            <text
              x={x + w / 2}
              y={y + h / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#93c5fd"
              fontSize={10}
              fontFamily="var(--font-geist-sans), system-ui, sans-serif"
              pointerEvents="none"
              transform={transformAttr}
            >
              入口
            </text>
          </g>
        );
      }

      if (codeType === "NOT_OPEN_AREA") {
        return (
          <rect
            key={el.id}
            x={x}
            y={y}
            width={w}
            height={h}
            fill="#111827"
            stroke="#374151"
            strokeWidth={1}
            transform={transformAttr}
          />
        );
      }

      return (
        <rect
          key={el.id}
          x={x}
          y={y}
          width={w}
          height={h}
          fill="#374151"
          stroke="#4b5563"
          strokeWidth={1}
          transform={transformAttr}
        />
      );
    });
  }, [elements, statusMap]);

  const total = live?.data?.totalNos ?? 0;
  const online = live?.data?.onlineNos ?? 0;
  const idle = live?.data?.availableNos ?? 0;
  const broken = live?.data?.clients?.filter((c) => c.status === 3).length ?? 0;

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-bold text-emerald-400 tracking-tight">
            网鱼电竞 · 香港
          </h1>
          <span className="text-xs text-muted-foreground">实时座位查询</span>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-4 pb-24">
        {error ? (
          <div className="text-center py-20 text-muted-foreground">
            <div className="text-lg font-semibold text-red-400 mb-2">{error}</div>
            <div>门店链接不存在，请检查 URL</div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold mt-2">{name}</h2>
              {refreshing && (
                <Badge variant="outline" className="text-amber-400 border-amber-400/40">
                  刷新中…
                </Badge>
              )}
            </div>
            <div className="flex gap-4 text-sm mt-2 flex-wrap">
              <span className="text-muted-foreground">
                总: <b className="text-foreground">{total || "-"}</b>
              </span>
              <span className="text-red-400">
                使用中: <b className="text-foreground">{online ?? "-"}</b>
              </span>
              <span className="text-emerald-400">
                空闲: <b className="text-foreground">{idle ?? "-"}</b>
              </span>
              <span className="text-muted-foreground">
                故障: <b className="text-foreground">{broken}</b>
              </span>
            </div>

            <div className="flex flex-wrap gap-2 text-xs my-3">
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30">
                空闲
              </Badge>
              <Badge className="bg-red-500/20 text-red-300 border-red-500/40 hover:bg-red-500/30">
                使用中
              </Badge>
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30">
                已预订
              </Badge>
              <Badge className="bg-gray-500/20 text-gray-300 border-gray-500/40 hover:bg-gray-500/30">
                故障
              </Badge>
              <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/40 hover:bg-purple-500/30">
                吧台
              </Badge>
              <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/40 hover:bg-blue-500/30">
                入口
              </Badge>
            </div>

            <Card className="overflow-hidden">
              <CardContent className="p-0">
                {initialLoading ? (
                  <Skeleton className="h-96 w-full" />
                ) : (
                  <div className="relative h-[520px] w-full bg-muted/40">
                    <div className="w-full h-full overflow-hidden">
                    <TransformWrapper
                      ref={transformRef}
                      minScale={0.3}
                      maxScale={8}
                      centerOnInit
                      doubleClick={{ mode: "reset" }}
                      wheel={{ step: 0.1 }}
                      pinch={{ step: 5 }}
                      panning={{ allowLeftClickPan: true, allowMiddleClickPan: false, allowRightClickPan: false }}
                      onPanningStart={onInteraction}
                      onPanning={onInteraction}
                      onPanningStop={onInteraction}
                      onPinchStart={onInteraction}
                      onPinch={onInteraction}
                      onPinchStop={onInteraction}
                      onWheelStart={onInteraction}
                      onWheel={onInteraction}
                      onWheelStop={onInteraction}
                    >
                      <TransformComponent
                        wrapperStyle={{ width: "100%", height: "100%" }}
                        contentStyle={{ display: "block" }}
                      >
                        <svg
                          viewBox={`${minX} ${minY} ${width} ${height}`}
                          xmlns="http://www.w3.org/2000/svg"
                          width={width > height ? 520 * (width / height) : 520}
                          height={width > height ? 520 : 520 * (height / width)}
                        >
                          <g>{svgContent}</g>
                        </svg>
                      </TransformComponent>
                    </TransformWrapper>
                    </div>

                    {paused && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60">
                        <Button onClick={resume} size="lg" className="text-base">
                          已暂停，点击可查看
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="text-xs text-muted-foreground mt-2 text-center">
              双指捏合缩放 · 单指拖拽移动 · 双击重置
              {paused && (
                <span className="ml-2 text-amber-400">· 自动刷新已暂停</span>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
