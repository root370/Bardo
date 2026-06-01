"use client";

import dynamic from "next/dynamic";
import { useState, useCallback, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SacredSite } from "@/lib/types";
import { supabaseClient } from "@/lib/supabase-client";
import DecodingPanel from "@/components/panel/DecodingPanel";
import LoadingState from "@/components/LoadingState";
import ErrorState from "@/components/ErrorState";
import LotusIcon from "@/components/svg/LotusIcon";
import DharmaWheel from "@/components/svg/DharmaWheel";
import MapViewToggle, { type MapView } from "@/components/map/MapViewToggle";

// Dynamically import the map to avoid SSR issues with Leaflet
const LiminalMap = dynamic(() => import("@/components/map/LiminalMap"), {
  ssr: false,
  loading: () => <LoadingState message="地图载入中…" />,
});

// Dynamically import the 3D terrain visualization
const TerrainVisualization = dynamic(() => import("@/components/map/TerrainVisualization"), {
  ssr: false,
  loading: () => <LoadingState message="3D 地形载入中…" />,
});

// Dynamically import the Local DEM visualization
const LocalDEMVisualization = dynamic(() => import("@/components/map/LocalDEMVisualization"), {
  ssr: false,
  loading: () => <LoadingState message="加载本地DEM数据…" />,
});

// Dynamically import the Chinese Style DEM visualization
const ChineseStyleDEM = dynamic(() => import("@/components/map/ChineseStyleDEM"), {
  ssr: false,
  loading: () => <LoadingState message="渲染青绿山水…" />,
});

// Dynamically import the ECharts DEM visualization (稳定展示本地 DEM)
const EChartsTerrainVisualization = dynamic(() => import("@/components/map/EChartsTerrainVisualization"), {
  ssr: false,
  loading: () => <LoadingState message="加载真实高程画卷…" />,
});

// Dynamically import the react-map-gl terrain map (稳定交互标注)
const QingGreenTerrainMap = dynamic(() => import("@/components/map/QingGreenTerrainMap"), {
  ssr: false,
  loading: () => <LoadingState message="加载真实高程画卷…" />,
});

// Dynamically import the DEM relief scroll map
const TibetanReliefMap = dynamic(() => import("@/components/map/TibetanReliefMap"), {
  ssr: false,
  loading: () => <LoadingState message="生成浮雕画卷…" />,
});

// Dynamically import the Scrollytelling controller
const ScrollytellingController = dynamic(() => import("@/components/map/ScrollytellingController"), {
  ssr: false,
});

// ── Cinematic site reveal card ─────────────────────────────────
function SiteRevealCard({ site, onDone }: { site: SacredSite; onDone: () => void }) {
  const [phase, setPhase] = useState<"in" | "hold" | "out">("in");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("hold"), 50);
    const t2 = setTimeout(() => setPhase("out"), 1800);
    const t3 = setTimeout(onDone, 2400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = phase !== "out";

  return (
    <div
      className="fixed inset-0 z-[900] flex flex-col items-center justify-center pointer-events-none"
      style={{
        background: "radial-gradient(ellipse 70% 60% at center, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0) 100%)",
        transition: "opacity 0.45s ease",
        opacity: visible ? 1 : 0,
      }}
    >
      {/* Hairlines */}
      <div style={{
        position: "absolute", left: 0, right: 0,
        top: "calc(50% - 88px)", height: "1px",
        background: "rgba(212,175,55,0.22)",
        transform: `scaleX(${visible ? 1 : 0})`,
        transition: "transform 0.5s ease",
      }} />
      <div style={{
        position: "absolute", left: 0, right: 0,
        top: "calc(50% + 74px)", height: "1px",
        background: "rgba(212,175,55,0.22)",
        transform: `scaleX(${visible ? 1 : 0})`,
        transition: "transform 0.5s ease",
      }} />

      <div
        className="text-center px-8"
        style={{
          transform: `translateY(${phase === "in" ? "16px" : phase === "out" ? "-10px" : "0"})`,
          opacity: visible ? 1 : 0,
          transition: "transform 0.5s ease, opacity 0.45s ease",
        }}
      >
        <div style={{
          fontFamily: "var(--font-tibetan)", fontSize: "15px",
          color: "rgba(212,175,55,0.7)", letterSpacing: "0.06em", marginBottom: "10px",
        }}>
          {site.name.tibetan}
        </div>
        <div style={{
          fontFamily: "var(--font-serif)", fontSize: "52px", fontWeight: 700,
          color: "#FFFFFF", letterSpacing: "0.12em", lineHeight: 1,
          textShadow: "0 0 80px rgba(212,175,55,0.35)",
        }}>
          {site.name.chinese}
        </div>
        <div style={{
          fontFamily: "var(--font-mono)", fontSize: "10px",
          color: "rgba(212,175,55,0.55)", letterSpacing: "0.28em",
          textTransform: "uppercase", marginTop: "14px",
        }}>
          {site.name.english}
        </div>
        <div style={{
          fontFamily: "var(--font-mono)", fontSize: "9px",
          color: "rgba(180,160,120,0.5)", letterSpacing: "0.2em", marginTop: "8px",
        }}>
          {site.altitude} · {site.coordinates_display}
        </div>
        <div style={{
          fontFamily: "var(--font-serif)", fontSize: "12px",
          color: "rgba(212,175,55,0.5)", marginTop: "10px", letterSpacing: "0.06em",
        }}>
          {site.subtitle}
        </div>
      </div>
    </div>
  );
}

export default function BardoPage() {
  const [sites, setSites] = useState<SacredSite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSite, setActiveSite] = useState<SacredSite | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [revealSite, setRevealSite] = useState<SacredSite | null>(null);
  const [mapView, setMapView] = useState<MapView>("qinggreen-terrain");
  const [scrollSection, setScrollSection] = useState(0);

  // Scrollytelling sections
  const scrollSections = useMemo(
    () => [
      {
        id: "overview",
        title: "雅鲁藏布江流域",
        description: "世界上最深的峡谷，孕育了无数圣地与传说。让我们开始这段神圣的旅程。",
        siteId: null,
      },
      ...sites.map((site) => ({
        id: site.id,
        title: site.name.chinese,
        description: site.subtitle,
        siteId: site.id,
      })),
    ],
    [sites]
  );

  // 控制 body 的 overflow
  useEffect(() => {
    if (mapView === "maplibre") {
      document.body.style.overflow = "auto";
    } else {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "hidden";
    };
  }, [mapView]);

  // 从 Supabase 获取圣地数据
  const fetchSites = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }
      setError(null);
      const data = await supabaseClient.getAllSites();
      setSites(data);
    } catch (err) {
      console.error('Failed to fetch sites:', err);
      // 使用默认数据而不是显示错误
      try {
        const { defaultSites } = await import('@/lib/default-sites') as { defaultSites: SacredSite[] };
        setSites(defaultSites);
      } catch {
        setError('无法加载圣地数据');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      void fetchSites(false);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [fetchSites]);

  const handleSiteSelect = useCallback((site: SacredSite) => {
    setActiveSite(site);
    setPanelOpen(true);
    setRevealSite(site);
  }, []);

  const handlePanelClose = useCallback(() => {
    setPanelOpen(false);
  }, []);

  const handleScrollSectionChange = useCallback((sectionIndex: number) => {
    setScrollSection(sectionIndex);
    const section = scrollSections[sectionIndex];
    if (section.siteId) {
      const site = sites.find(s => s.id === section.siteId);
      if (site) {
        setActiveSite(site);
      }
    } else {
      setActiveSite(null);
    }
  }, [sites, scrollSections]);

  // 加载状态
  if (loading) {
    return (
      <main className="relative w-screen h-screen overflow-hidden">
        <LoadingState message="载入圣地数据…" />
      </main>
    );
  }

  // 错误状态
  if (error) {
    return (
      <main className="relative w-screen h-screen overflow-hidden">
        <ErrorState
          title={error}
          message="请检查 .env.local 中的 Supabase 配置"
          onRetry={() => {
            void fetchSites();
          }}
        />
      </main>
    );
  }

  return (
    <main
      className="relative w-screen"
      style={{
        background: "var(--color-bardo-void)",
        height: mapView === "maplibre" ? "auto" : "100vh",
        overflow: mapView === "maplibre" ? "visible" : "hidden"
      }}
    >
      {/* ── Ambient Header Bar ─────────────────────────── */}
      <motion.header
        className="bardo-header fixed top-0 left-0 right-0 z-[400] flex items-center justify-between px-5"
        style={{
          height: "42px",
          background: "oklch(8% 0.008 45 / 0.94)",
          borderBottom: "1px solid var(--color-bardo-gold-faint)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 1px 0 var(--color-bardo-gold-faint), inset 0 -1px 0 oklch(0% 0 0 / 0.4)",
        }}
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.165, 0.84, 0.44, 1] }}
      >
        {/* Left — Project identity */}
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <LotusIcon size={16} color="var(--color-bardo-gold)" active />
          <div className="flex items-baseline gap-2">
            <span
              style={{
                fontFamily: "var(--font-tibetan)",
                fontSize: "14px",
                color: "var(--color-bardo-gold)",
                letterSpacing: "0.02em",
                lineHeight: 1,
              }}
            >
              བར་དོ།
            </span>
            <span
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "13px",
                color: "var(--color-bardo-white)",
                fontWeight: 700,
              }}
            >
              渡界
            </span>
          </div>
        </motion.div>

        {/* Center — Prayer flag color strip */}
        <motion.div
          className="flex items-center gap-0.5"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {[
            { color: "var(--color-flag-blue)", label: "སྔོན" },
            { color: "var(--color-flag-white)", label: "དཀར" },
            { color: "var(--color-flag-red)", label: "དམར" },
            { color: "var(--color-flag-green)", label: "ལྗང" },
            { color: "var(--color-flag-yellow)", label: "སེར" },
          ].map((flag, i) => (
            <motion.div
              key={flag.color}
              title={flag.label}
              style={{
                width: "3px",
                height: "14px",
                background: flag.color,
                opacity: 0.55,
              }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.3, delay: 0.4 + i * 0.05 }}
            />
          ))}
        </motion.div>

        {/* Right — Site selector pills */}
        <div className="site-nav-container flex items-center gap-0 overflow-x-auto">
          {sites.map((site, index) => {
            const isActive = activeSite?.id === site.id && panelOpen;
            return (
              <motion.button
                key={site.id}
                onClick={() => handleSiteSelect(site)}
                className="site-nav-btn flex flex-col items-center px-3 py-1.5 relative flex-shrink-0"
                style={{
                  background: isActive ? "var(--color-bardo-gold-faint)" : "transparent",
                  borderRight: "1px solid oklch(100% 0 0 / 0.04)",
                  cursor: "pointer",
                }}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                whileHover={{
                  background: isActive ? "var(--color-bardo-gold-faint)" : "oklch(100% 0 0 / 0.025)"
                }}
                whileTap={{ scale: 0.97 }}
                aria-label={`选择 ${site.name.chinese}`}
                aria-pressed={isActive}
              >
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 h-[2px]"
                      style={{
                        background: "var(--color-bardo-gold)",
                        boxShadow: "0 0 8px var(--color-bardo-gold-glow)"
                      }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      exit={{ scaleX: 0 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </AnimatePresence>
                <span
                  className="site-nav-cn text-[10px]"
                  style={{
                    fontFamily: "var(--font-serif)",
                    color: isActive ? "var(--color-bardo-gold)" : "var(--color-bardo-grey)",
                    transition: "color 0.2s",
                    fontWeight: isActive ? 600 : 400,
                  }}
                >
                  {site.name.chinese}
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.header>

      {/* ── Scrollytelling Layer (only for MapLibre view) ─────────────────────── */}
      {mapView === "maplibre" ? (
        <>
          {/* Fixed map background */}
          <div className="map-container fixed inset-0 pt-[42px] z-0" suppressHydrationWarning>
            <QingGreenTerrainMap
              sites={sites}
              activeSiteId={activeSite?.id ?? null}
              onSiteSelect={handleSiteSelect}
            />
          </div>
          {/* Scrollable content */}
          <div className="relative z-10">
            <ScrollytellingController
              sections={scrollSections}
              onSectionChange={handleScrollSectionChange}
              currentSection={scrollSection}
            />
          </div>
        </>
      ) : mapView === "localdem" ? (
        /* Local DEM view */
        <div className="map-container absolute inset-0 pt-[42px]" suppressHydrationWarning>
          <LocalDEMVisualization
            sites={sites}
            activeSiteId={activeSite?.id ?? null}
            onSiteSelect={handleSiteSelect}
          />
        </div>
      ) : mapView === "chinese" ? (
        /* Chinese Style DEM view */
        <div className="map-container absolute inset-0 pt-[42px]" suppressHydrationWarning>
          <ChineseStyleDEM
            sites={sites}
            activeSiteId={activeSite?.id ?? null}
            onSiteSelect={handleSiteSelect}
          />
        </div>
      ) : mapView === "qinggreen-terrain" ? (
        /* 本地 DEM 实时地形视图（由 /api/dem-data 提供） */
        <div className="map-container absolute inset-0 pt-[42px]" suppressHydrationWarning>
          <EChartsTerrainVisualization
            sites={sites}
            activeSiteId={activeSite?.id ?? null}
            onSiteSelect={handleSiteSelect}
          />
        </div>
      ) : mapView === "relief-scroll" ? (
        /* 真实 DEM 驱动的 2.5D 浮雕画卷 */
        <div className="map-container absolute inset-0 pt-[42px]" suppressHydrationWarning>
          <TibetanReliefMap
            sites={sites}
            activeSiteId={activeSite?.id ?? null}
            onSiteSelect={handleSiteSelect}
          />
        </div>
      ) : (
        /* Non-scrolling map views */
        <div className="map-container absolute inset-0 pt-[42px]" suppressHydrationWarning>
          {mapView === "2d" ? (
            <LiminalMap
              sites={sites}
              activeSiteId={activeSite?.id ?? null}
              panelOpen={panelOpen}
              onSiteSelect={handleSiteSelect}
            />
          ) : (
            <TerrainVisualization
              sites={sites}
              activeSiteId={activeSite?.id ?? null}
              onSiteSelect={handleSiteSelect}
            />
          )}
        </div>
      )}

      {/* ── Map View Toggle ─────────────────────────────── */}
      <MapViewToggle view={mapView} onToggle={setMapView} />

      {/* ── Decoding Panel ─────────────────────────────── */}
      {activeSite && (
        <DecodingPanel
          key={activeSite.id}
          site={activeSite}
          isOpen={panelOpen}
          onClose={handlePanelClose}
        />
      )}

      {/* ── Ambient State — no site selected ───────────── */}
      <AnimatePresence>
        {!panelOpen && (
          <motion.div
            className="ambient-hint absolute bottom-8 left-1/2 z-[300] text-center pointer-events-none"
            style={{ transform: "translateX(-50%)" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.5, ease: [0.165, 0.84, 0.44, 1] }}
          >
            <motion.div
              className="text-[8px] tracking-[0.35em] uppercase mb-2.5"
              style={{
                color: "var(--color-bardo-grey)",
                fontFamily: "var(--font-mono)",
                letterSpacing: "0.3em",
              }}
              animate={{ opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              点击圣地节点，进入档案
            </motion.div>
            <motion.div
              className="text-[12px]"
              style={{
                fontFamily: "var(--font-tibetan)",
                color: "var(--color-bardo-gold)",
                opacity: 0.45,
                letterSpacing: "0.04em",
              }}
              animate={{ opacity: [0.35, 0.55, 0.35] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              ཡི་གེ་འདི་ནི་བར་མ་དོ་བའི་མིང་།
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Coordinate Readout (bottom-left) ─────────── */}
      <motion.div
        className="coord-readout absolute bottom-4 left-5 z-[300] pointer-events-none"
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "8px",
          color: "var(--color-bardo-grey-dark)",
          letterSpacing: "0.1em",
          lineHeight: 1.6,
        }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
      >
        <div>渡界档案 · 空间版</div>
        <div style={{ color: "var(--color-bardo-grey-dark)", opacity: 0.6 }}>
          v0.1.0 · བར་དོ་མཛོད།
        </div>
      </motion.div>

      {/* ── Dharma Wheel ambient accent ───────────────── */}
      <motion.div
        className="absolute bottom-4 right-5 z-[300] pointer-events-none"
        style={{ mixBlendMode: "screen", opacity: 0.12 }}
        initial={{ opacity: 0, rotate: -45 }}
        animate={{ opacity: 0.12, rotate: 0 }}
        transition={{ duration: 1, delay: 1 }}
      >
        <DharmaWheel size={20} color="var(--color-bardo-gold)" spinning />
      </motion.div>

      {/* ── Cinematic site reveal card ─────────────────── */}
      <AnimatePresence>
        {revealSite && <SiteRevealCard key={revealSite.id} site={revealSite} onDone={() => setRevealSite(null)} />}
      </AnimatePresence>
    </main>
  );
}
