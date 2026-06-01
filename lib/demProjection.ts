"use client";

import proj4 from "proj4";

export type GeoBounds = [number, number, number, number];

type GeoKeys = Partial<{
  GeographicTypeGeoKey: number;
  ProjectedCSTypeGeoKey: number;
  ProjCoordTransGeoKey: number;
  ProjStdParallel1GeoKey: number;
  ProjStdParallel2GeoKey: number;
  ProjNatOriginLongGeoKey: number;
  ProjNatOriginLatGeoKey: number;
  ProjFalseEastingGeoKey: number;
  ProjFalseNorthingGeoKey: number;
  GeogSemiMajorAxisGeoKey: number;
  GeogInvFlatteningGeoKey: number;
}>;

type GeoTIFFImageLike = {
  getBoundingBox: () => number[];
  getGeoKeys?: () => GeoKeys | null;
};

type ProjectionTransforms = {
  isGeographic: boolean;
  forward: (lngLat: [number, number]) => [number, number];
  inverse: (xy: [number, number]) => [number, number];
};

export type ReprojectedDem = {
  bounds: GeoBounds;
  width: number;
  height: number;
  data: Float32Array;
};

const EPSG4326 = "EPSG:4326";

export function isValidGeospatialBounds(bounds: number[]): bounds is GeoBounds {
  if (bounds.length !== 4) return false;
  const [minLng, minLat, maxLng, maxLat] = bounds;
  return (
    Number.isFinite(minLng) &&
    Number.isFinite(minLat) &&
    Number.isFinite(maxLng) &&
    Number.isFinite(maxLat) &&
    minLng >= -180 &&
    maxLng <= 180 &&
    minLat >= -90 &&
    maxLat <= 90 &&
    minLng < maxLng &&
    minLat < maxLat
  );
}

function identityTransform(value: [number, number]): [number, number] {
  return value;
}

function buildProjectionFromGeoKeys(geoKeys: GeoKeys | undefined): ProjectionTransforms {
  if (!geoKeys) {
    return {
      isGeographic: true,
      forward: identityTransform,
      inverse: identityTransform,
    };
  }

  const projectedType = Number(geoKeys.ProjectedCSTypeGeoKey);
  const geographicType = Number(geoKeys.GeographicTypeGeoKey);

  if (projectedType === 4326 || geographicType === 4326) {
    return {
      isGeographic: true,
      forward: identityTransform,
      inverse: identityTransform,
    };
  }

  if (Number(geoKeys.ProjCoordTransGeoKey) !== 11) {
    return {
      isGeographic: true,
      forward: identityTransform,
      inverse: identityTransform,
    };
  }

  const lat1 = Number(geoKeys.ProjStdParallel1GeoKey);
  const lat2 = Number(geoKeys.ProjStdParallel2GeoKey);
  const lon0 = Number(geoKeys.ProjNatOriginLongGeoKey);
  const lat0 = Number(geoKeys.ProjNatOriginLatGeoKey ?? 0);
  const x0 = Number(geoKeys.ProjFalseEastingGeoKey ?? 0);
  const y0 = Number(geoKeys.ProjFalseNorthingGeoKey ?? 0);
  const semiMajorAxis = Number(geoKeys.GeogSemiMajorAxisGeoKey);
  const inverseFlattening = Number(geoKeys.GeogInvFlatteningGeoKey);

  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lon0) ||
    !Number.isFinite(lat0) ||
    !Number.isFinite(x0) ||
    !Number.isFinite(y0) ||
    !Number.isFinite(semiMajorAxis) ||
    !Number.isFinite(inverseFlattening)
  ) {
    return {
      isGeographic: true,
      forward: identityTransform,
      inverse: identityTransform,
    };
  }

  const projectionDefinition =
    `+proj=aea +lat_1=${lat1} +lat_2=${lat2} +lat_0=${lat0} +lon_0=${lon0} ` +
    `+x_0=${x0} +y_0=${y0} +a=${semiMajorAxis} +rf=${inverseFlattening} +units=m +no_defs`;

  const forward = proj4(EPSG4326, projectionDefinition).forward as (
    lngLat: [number, number]
  ) => [number, number];
  const inverse = proj4(projectionDefinition, EPSG4326).forward as (
    xy: [number, number]
  ) => [number, number];

  return {
    isGeographic: false,
    forward,
    inverse,
  };
}

export function getDemGeographicBounds(image: GeoTIFFImageLike, fallbackBounds: GeoBounds): GeoBounds {
  const bbox = image.getBoundingBox();
  if (isValidGeospatialBounds(bbox)) {
    return [bbox[0], bbox[1], bbox[2], bbox[3]];
  }

  const transforms = buildProjectionFromGeoKeys(image.getGeoKeys?.());
  if (transforms.isGeographic) {
    return fallbackBounds;
  }

  const [minX, minY, maxX, maxY] = bbox;
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;

  for (let yIndex = 0; yIndex <= 12; yIndex++) {
    const y = minY + ((maxY - minY) * yIndex) / 12;
    for (let xIndex = 0; xIndex <= 12; xIndex++) {
      const x = minX + ((maxX - minX) * xIndex) / 12;
      const [lng, lat] = transforms.inverse([x, y]);
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
      minLng = Math.min(minLng, lng);
      minLat = Math.min(minLat, lat);
      maxLng = Math.max(maxLng, lng);
      maxLat = Math.max(maxLat, lat);
    }
  }

  if (!isValidGeospatialBounds([minLng, minLat, maxLng, maxLat])) {
    return fallbackBounds;
  }

  return [minLng, minLat, maxLng, maxLat];
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function isValidElevation(value: number) {
  return Number.isFinite(value) && value > -9999 && value < 10000;
}

function bilinearSample(
  raster: Float32Array | Uint16Array | Int16Array,
  width: number,
  height: number,
  pixelX: number,
  pixelY: number,
  fallback: number
) {
  if (!Number.isFinite(pixelX) || !Number.isFinite(pixelY)) {
    return fallback;
  }

  const clampedX = clamp(pixelX, 0, width - 1);
  const clampedY = clamp(pixelY, 0, height - 1);
  const x0 = Math.floor(clampedX);
  const y0 = Math.floor(clampedY);
  const x1 = Math.min(width - 1, x0 + 1);
  const y1 = Math.min(height - 1, y0 + 1);
  const fx = clampedX - x0;
  const fy = clampedY - y0;

  const v00 = Number(raster[y0 * width + x0]);
  const v10 = Number(raster[y0 * width + x1]);
  const v01 = Number(raster[y1 * width + x0]);
  const v11 = Number(raster[y1 * width + x1]);

  const safeV00 = isValidElevation(v00) ? v00 : fallback;
  const safeV10 = isValidElevation(v10) ? v10 : fallback;
  const safeV01 = isValidElevation(v01) ? v01 : fallback;
  const safeV11 = isValidElevation(v11) ? v11 : fallback;
  const top = safeV00 * (1 - fx) + safeV10 * fx;
  const bottom = safeV01 * (1 - fx) + safeV11 * fx;

  return top * (1 - fy) + bottom * fy;
}

export function reprojectDemToGeographicGrid({
  image,
  raster,
  width,
  height,
  targetWidth,
  targetHeight,
  fallbackBounds,
  fallbackElevation,
}: {
  image: GeoTIFFImageLike;
  raster: Float32Array | Uint16Array | Int16Array;
  width: number;
  height: number;
  targetWidth: number;
  targetHeight: number;
  fallbackBounds: GeoBounds;
  fallbackElevation: number;
}): ReprojectedDem {
  const sourceBounds = image.getBoundingBox();
  const geographicBounds = getDemGeographicBounds(image, fallbackBounds);
  const transforms = buildProjectionFromGeoKeys(image.getGeoKeys?.());

  if (transforms.isGeographic) {
    const data = new Float32Array(targetWidth * targetHeight);
    for (let y = 0; y < targetHeight; y++) {
      const sourceY = (y / Math.max(1, targetHeight - 1)) * (height - 1);
      for (let x = 0; x < targetWidth; x++) {
        const sourceX = (x / Math.max(1, targetWidth - 1)) * (width - 1);
        data[y * targetWidth + x] = bilinearSample(raster, width, height, sourceX, sourceY, fallbackElevation);
      }
    }

    return {
      bounds: geographicBounds,
      width: targetWidth,
      height: targetHeight,
      data,
    };
  }

  const [sourceMinX, sourceMinY, sourceMaxX, sourceMaxY] = sourceBounds;
  const [minLng, minLat, maxLng, maxLat] = geographicBounds;
  const data = new Float32Array(targetWidth * targetHeight);

  for (let y = 0; y < targetHeight; y++) {
    const lat = maxLat - ((maxLat - minLat) * y) / Math.max(1, targetHeight - 1);
    for (let x = 0; x < targetWidth; x++) {
      const lng = minLng + ((maxLng - minLng) * x) / Math.max(1, targetWidth - 1);
      const [projectedX, projectedY] = transforms.forward([lng, lat]);

      if (
        !Number.isFinite(projectedX) ||
        !Number.isFinite(projectedY) ||
        projectedX < sourceMinX ||
        projectedX > sourceMaxX ||
        projectedY < sourceMinY ||
        projectedY > sourceMaxY
      ) {
        data[y * targetWidth + x] = fallbackElevation;
        continue;
      }

      const sourceX = ((projectedX - sourceMinX) / (sourceMaxX - sourceMinX)) * (width - 1);
      const sourceY = ((sourceMaxY - projectedY) / (sourceMaxY - sourceMinY)) * (height - 1);
      data[y * targetWidth + x] = bilinearSample(raster, width, height, sourceX, sourceY, fallbackElevation);
    }
  }

  return {
    bounds: geographicBounds,
    width: targetWidth,
    height: targetHeight,
    data,
  };
}
