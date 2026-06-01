import { fromUrl, fromArrayBuffer } from 'geotiff';

export interface DEMData {
  width: number;
  height: number;
  data: Float32Array;
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  minElevation: number;
  maxElevation: number;
}

export async function loadDEM(url: string): Promise<DEMData> {
  try {
    const tiff = await fromUrl(url);
    const image = await tiff.getImage();
    const rasters = await image.readRasters();

    const width = image.getWidth();
    const height = image.getHeight();
    const bbox = image.getBoundingBox();

    // 获取高程数据（通常是第一个波段）
    const elevationData = rasters[0] as Float32Array | Uint16Array | Int16Array;

    // 转换为Float32Array
    let data: Float32Array;
    if (elevationData instanceof Float32Array) {
      data = elevationData;
    } else {
      data = new Float32Array(elevationData);
    }

    // 计算最小和最大高程
    let minElevation = Infinity;
    let maxElevation = -Infinity;

    for (let i = 0; i < data.length; i++) {
      const value = data[i];
      // 跳过无效值（通常是负值或极大值）
      if (value > -9999 && value < 10000) {
        if (value < minElevation) minElevation = value;
        if (value > maxElevation) maxElevation = value;
      }
    }

    console.log('[DEM Loader] Loaded DEM:', {
      width,
      height,
      minElevation,
      maxElevation,
      bounds: bbox,
    });

    return {
      width,
      height,
      data,
      bounds: {
        minX: bbox[0],
        maxX: bbox[2],
        minY: bbox[1],
        maxY: bbox[3],
      },
      minElevation,
      maxElevation,
    };
  } catch (error) {
    console.error('[DEM Loader] Error loading DEM:', error);
    throw error;
  }
}

/**
 * 从DEM数据中采样高程值
 * @param dem DEM数据
 * @param x 归一化的x坐标 (0-1)
 * @param y 归一化的y坐标 (0-1)
 * @returns 高程值
 */
export function sampleDEM(dem: DEMData, x: number, y: number): number {
  // 将归一化坐标转换为像素坐标
  const px = Math.floor(x * (dem.width - 1));
  const py = Math.floor(y * (dem.height - 1));

  // 确保在范围内
  const clampedX = Math.max(0, Math.min(dem.width - 1, px));
  const clampedY = Math.max(0, Math.min(dem.height - 1, py));

  const index = clampedY * dem.width + clampedX;
  return dem.data[index];
}

/**
 * 使用双线性插值从DEM采样
 */
export function sampleDEMBilinear(dem: DEMData, x: number, y: number): number {
  const px = x * (dem.width - 1);
  const py = y * (dem.height - 1);

  const x0 = Math.floor(px);
  const x1 = Math.min(x0 + 1, dem.width - 1);
  const y0 = Math.floor(py);
  const y1 = Math.min(y0 + 1, dem.height - 1);

  const fx = px - x0;
  const fy = py - y0;

  const v00 = dem.data[y0 * dem.width + x0];
  const v10 = dem.data[y0 * dem.width + x1];
  const v01 = dem.data[y1 * dem.width + x0];
  const v11 = dem.data[y1 * dem.width + x1];

  // 双线性插值
  const v0 = v00 * (1 - fx) + v10 * fx;
  const v1 = v01 * (1 - fx) + v11 * fx;

  return v0 * (1 - fy) + v1 * fy;
}
