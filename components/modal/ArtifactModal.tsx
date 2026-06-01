"use client";

import { useState, useEffect } from "react";
import { ArtifactDossier } from "@/lib/types";
import EndlessKnot from "@/components/svg/EndlessKnot";
import DharmaWheel from "@/components/svg/DharmaWheel";

interface ArtifactModalProps {
  artifact: ArtifactDossier | null;
  onClose: () => void;
}

const TYPE_LABELS = {
  expedition: { cn: "勘探档案", en: "勘探档案" },
  artifact: { cn: "圣物结缘", en: "圣物结缘" },
  "ritual-kit": { cn: "仪轨套组", en: "仪轨套组" },
};

export default function ArtifactModal({ artifact, onClose }: ArtifactModalProps) {
  const [phase, setPhase] = useState<"idle" | "submitting" | "karmic">("idle");
  const [contact, setContact] = useState({ email: "", wechat: "", intent: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when modal closes
  if (!artifact && phase !== "idle") {
    setPhase("idle");
    setContact({ email: "", wechat: "", intent: "" });
    setErrors({});
  }

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  if (!artifact) return null;

  const label = TYPE_LABELS[artifact.type] ?? { cn: "档案", en: "档案" };

  function validate() {
    const errs: Record<string, string> = {};
    if (!contact.email && !contact.wechat) {
      errs.contact = "请至少提供一种联系方式 — 电子邮件或微信号。";
    } else if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
      errs.email = "邮箱格式无效。";
    }
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setPhase("submitting");
    setTimeout(() => setPhase("karmic"), 1400);
  }

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center"
      style={{ background: "rgba(5,4,4,0.88)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="relative w-full max-w-[520px] mx-4 animate-fade-in"
        style={{
          background: "#080808",
          border: "1px solid rgba(228,155,15,0.18)",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        {/* Background endless knot watermark */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ opacity: 0.03, mixBlendMode: "screen" }}
        >
          <EndlessKnot size={340} color="#E49B0F" />
        </div>

        {/* Header bar */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid rgba(228,155,15,0.1)" }}
        >
          <div className="flex items-center gap-3">
            <DharmaWheel size={14} color="#E49B0F" />
            <div>
              <div
                className="text-[8px] tracking-[0.25em] uppercase"
                style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
              >
                {label.cn}
              </div>
              <div
                className="text-[9px] tracking-wider"
                style={{ color: "#E49B0F", fontFamily: "JetBrains Mono, monospace" }}
              >
                {artifact.code}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="transition-all duration-150"
            style={{
              color: "#5a5a5a",
              fontFamily: "JetBrains Mono, monospace",
              fontSize: "10px",
              lineHeight: 1,
              padding: "4px 6px",
              border: "1px solid rgba(255,255,255,0.06)",
              letterSpacing: "0.05em",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = "#D3C4A5";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(228,155,15,0.2)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = "#5a5a5a";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)";
            }}
          >
            ESC
          </button>
        </div>

        <div className="px-6 py-6 relative z-10">
          {phase !== "karmic" ? (
            <>
              {/* Artifact name */}
              <div className="mb-5">
                <div
                  className="text-base leading-tight mb-1"
                  style={{
                    fontFamily: "Tibetan Machine Uni, serif",
                    color: "#E49B0F",
                    opacity: 0.9,
                  }}
                >
                  {artifact.name.tibetan}
                </div>
                <div
                  className="text-lg leading-snug"
                  style={{
                    fontFamily: "Noto Serif SC, serif",
                    color: "#F5F0E8",
                    fontWeight: 700,
                  }}
                >
                  {artifact.name.chinese}
                </div>
                <div
                  className="text-[10px] tracking-[0.12em] uppercase mt-1"
                  style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
                >
                  {artifact.name.english}
                </div>
              </div>

              {/* Tagline */}
              <div
                className="text-xs italic mb-4"
                style={{
                  color: "#8a7d62",
                  fontFamily: "Noto Serif, Georgia, serif",
                  fontStyle: "italic",
                }}
              >
                &ldquo;{artifact.tagline}&rdquo;
              </div>

              {/* Description */}
              <div
                className="text-[11px] leading-[1.8] mb-6"
                style={{
                  color: "#D3C4A5",
                  fontFamily: "Noto Serif, Georgia, serif",
                }}
              >
                {artifact.description}
              </div>

              {/* Divider */}
              <div
                className="mb-6 pb-1"
                style={{ borderTop: "1px solid rgba(228,155,15,0.1)" }}
              >
                <div
                  className="text-[9px] tracking-[0.25em] uppercase pt-4"
                  style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
                >
                  结缘 · 登记意向
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email */}
                <div>
                  <label
                    className="block text-[9px] tracking-[0.18em] uppercase mb-1.5"
                    style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
                  >
                    电子邮件
                  </label>
                  <input
                    type="email"
                    value={contact.email}
                    onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                    placeholder="your@address.com"
                    className="w-full px-3 py-2 text-xs outline-none"
                    style={{
                      background: "#0a0a0b",
                      border: `1px solid ${errors.email ? "rgba(139,0,0,0.6)" : "rgba(255,255,255,0.08)"}`,
                      color: "#D3C4A5",
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                  />
                  {errors.email && (
                    <div className="text-[9px] mt-1" style={{ color: "#8B0000", fontFamily: "JetBrains Mono, monospace" }}>
                      {errors.email}
                    </div>
                  )}
                </div>

                {/* WeChat */}
                <div>
                  <label
                    className="block text-[9px] tracking-[0.18em] uppercase mb-1.5"
                    style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
                  >
                    微信号
                  </label>
                  <input
                    type="text"
                    value={contact.wechat}
                    onChange={(e) => setContact((c) => ({ ...c, wechat: e.target.value }))}
                    placeholder="可选"
                    className="w-full px-3 py-2 text-xs outline-none"
                    style={{
                      background: "#0a0a0b",
                      border: "1px solid rgba(255,255,255,0.08)",
                      color: "#D3C4A5",
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                  />
                </div>

                {/* Expedition intent */}
                {artifact.type === "expedition" && (
                  <div>
                    <label
                      className="block text-[9px] tracking-[0.18em] uppercase mb-1.5"
                      style={{ color: "#4a4a4a", fontFamily: "JetBrains Mono, monospace" }}
                    >
                      计划出发季节
                    </label>
                    <select
                      value={contact.intent}
                      onChange={(e) => setContact((c) => ({ ...c, intent: e.target.value }))}
                      className="w-full px-3 py-2 text-xs outline-none appearance-none"
                      style={{
                        background: "#0a0a0b",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: contact.intent ? "#D3C4A5" : "#3a3a3a",
                        fontFamily: "JetBrains Mono, monospace",
                      }}
                    >
                      <option value="">选择季节</option>
                      <option value="spring">春季（3–5月）— 朝圣旺季</option>
                      <option value="summer">夏季（6–8月）— 节庆季</option>
                      <option value="autumn">秋季（9–11月）— 晴空万里</option>
                      <option value="winter">冬季（12–2月）— 冰封静寂</option>
                    </select>
                  </div>
                )}

                {errors.contact && (
                  <div className="text-[9px]" style={{ color: "#8B0000", fontFamily: "JetBrains Mono, monospace" }}>
                    {errors.contact}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={phase === "submitting"}
                  className="w-full py-3 text-[10px] tracking-[0.25em] uppercase transition-all"
                  style={{
                    background: phase === "submitting" ? "rgba(228,155,15,0.08)" : "rgba(228,155,15,0.12)",
                    border: "1px solid rgba(228,155,15,0.3)",
                    color: "#E49B0F",
                    fontFamily: "JetBrains Mono, monospace",
                    cursor: phase === "submitting" ? "wait" : "pointer",
                  }}
                >
                  {phase === "submitting" ? (
                    <span className="animate-glow">因缘信号传送中…</span>
                  ) : (
                    artifact.type === "expedition" ? "登记勘探" : "申请结缘"
                  )}
                </button>

                <div
                  className="text-[8px] text-center leading-relaxed"
                  style={{ color: "#3a3a3a", fontFamily: "JetBrains Mono, monospace" }}
                >
                  仅登记您的意向，无需付款。
                  <br />
                  档案馆将通过您选择的方式与您联系。
                </div>
              </form>
            </>
          ) : (
            /* Karmic confirmation state */
            <div className="text-center py-8 animate-fade-in">
              <div
                className="text-3xl mb-4"
                style={{ fontFamily: "Tibetan Machine Uni, serif", color: "#E49B0F" }}
              >
                བཀྲ་ཤིས།
              </div>
              <div
                className="text-sm mb-3"
                style={{ fontFamily: "Noto Serif SC, serif", color: "#F5F0E8" }}
              >
                吉祥如意
              </div>
              <div
                className="text-[10px] leading-[1.9] max-w-xs mx-auto"
                style={{ color: "#8a7d62", fontFamily: "Noto Serif, Georgia, serif" }}
              >
                您的因缘信号已收到。档案馆将通过您提供的方式与您联系。愿此缘分在适当时机成熟。
              </div>
              <div
                className="text-[8px] mt-6 tracking-[0.15em]"
                style={{ color: "#3a3a3a", fontFamily: "JetBrains Mono, monospace" }}
              >
                您可以关闭此窗口
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
