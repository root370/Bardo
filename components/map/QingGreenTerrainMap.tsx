"use client";

import { useCallback, useMemo } from "react";
import Map, { Marker, type MapEvent } from "react-map-gl/maplibre";
import type { StyleSpecification } from "maplibre-gl";
import { SacredSite } from "@/lib/types";

interface QingGreenTerrainMapProps {
  sites: SacredSite[];
  activeSiteId: string | null;
  onSiteSelect: (site: SacredSite) => void;
}

const TERRAIN_SOURCE_ID = "aws-terrarium-dem";
const TERRAIN_TILE_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

const INITIAL_VIEW_STATE = {
  longitude: 86.0,
  latitude: 31.0,
  zoom: 5.5,
  pitch: 45,
  bearing: 0,
};

const MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: "xuan-paper-background",
      type: "background",
      paint: {
        "background-color": "#D5B996",
      },
    },
  ],
};

export default function QingGreenTerrainMap({
  sites,
  activeSiteId,
  onSiteSelect,
}: QingGreenTerrainMapProps) {
  const mapStyle = useMemo(() => MAP_STYLE, []);

  const handleLoad = useCallback((event: MapEvent) => {
    const map = event.target;

    if (!map.getSource(TERRAIN_SOURCE_ID)) {
      map.addSource(TERRAIN_SOURCE_ID, {
        type: "raster-dem",
        tiles: [TERRAIN_TILE_URL],
        tileSize: 256,
        encoding: "terrarium",
        maxzoom: 15,
      });
    }

    if (!map.getLayer("terrain-ink-shade")) {
      map.addLayer({
        id: "terrain-ink-shade",
        type: "hillshade",
        source: TERRAIN_SOURCE_ID,
        paint: {
          "hillshade-shadow-color": "#215A4F",
          "hillshade-highlight-color": "#F3E8D0",
          "hillshade-illumination-direction": 310,
          "hillshade-exaggeration": 0.8,
        },
      });
    }

    map.setTerrain({
      source: TERRAIN_SOURCE_ID,
      exaggeration: 2.5,
    });
  }, []);

  return (
    <div className="qinggreen-terrain-map relative h-full w-full overflow-hidden">
      <Map
        initialViewState={INITIAL_VIEW_STATE}
        mapStyle={mapStyle}
        attributionControl={false}
        maxPitch={85}
        minZoom={3}
        maxZoom={12}
        dragRotate
        touchPitch
        cursor="grab"
        onLoad={handleLoad}
        style={{ width: "100%", height: "100%" }}
      >
        {sites.map((site) => {
          const isActive = site.id === activeSiteId;
          return (
            <Marker
              key={site.id}
              longitude={site.coordinates[1]}
              latitude={site.coordinates[0]}
              anchor="center"
            >
              <div className="qinggreen-site-wrap">
                <button
                  type="button"
                  className="qinggreen-site-marker"
                  data-active={isActive}
                  aria-label={`选择 ${site.name.chinese}`}
                  aria-pressed={isActive}
                  onClick={() => onSiteSelect(site)}
                />
                <div className="qinggreen-site-label" data-active={isActive}>
                  {site.name.chinese}
                </div>
              </div>
            </Marker>
          );
        })}
      </Map>

      <div className="qinggreen-map-paper" aria-hidden="true" />
      <div className="qinggreen-map-vignette" aria-hidden="true" />
    </div>
  );
}
