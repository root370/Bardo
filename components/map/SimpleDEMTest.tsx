"use client";

import { useEffect, useRef } from "react";
import { Deck } from "@deck.gl/core";
import { ScatterplotLayer } from "@deck.gl/layers";

export default function SimpleDEMTest() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // 创建一些测试点
    const testData = [
      { position: [88.5, 31.75, 0], color: [255, 0, 0] },
      { position: [89, 32, 1000], color: [0, 255, 0] },
      { position: [87.5, 31, 500], color: [0, 0, 255] },
    ];

    const deck = new Deck({
      canvas: 'test-canvas',
      width: '100%',
      height: '100%',
      initialViewState: {
        latitude: 31.75,
        longitude: 88.5,
        zoom: 6,
        pitch: 45,
        bearing: 0,
      },
      controller: true,
      layers: [
        new ScatterplotLayer({
          id: 'test-points',
          data: testData,
          getPosition: (d: any) => d.position,
          getFillColor: (d: any) => d.color,
          getRadius: 50000,
          radiusUnits: 'meters',
        })
      ],
    });

    return () => {
      deck.finalize();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <canvas
        id="test-canvas"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          background: '#1a2332',
        }}
      />
      <div className="absolute top-4 left-4 text-white bg-black/50 p-4 rounded">
        <h3>Simple Deck.gl Test</h3>
        <p>应该能看到3个彩色圆点</p>
      </div>
    </div>
  );
}
