import { readFile } from "fs/promises";
import { join } from "path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const DEM_PATH = "/Users/zhangzhangmin/Downloads/西藏自治区_哥白尼DEM_公众号遥感之家.tif";
// .ovr pyramid file — level 5 = 1166×542, level 6 = 583×271
const OVR_PATH = "/Users/zhangzhangmin/Downloads/西藏自治区_哥白尼DEM_公众号遥感之家.tif.ovr";
const OVR_LEVEL = 5;
const DEM_BOUNDS: [number, number, number, number] = [
  78.39416667,
  26.85708333,
  99.11527778,
  36.48430556,
];
// 服务端降采样目标尺寸，避免传输过大
const DEFAULT_TARGET_W = 400;
const MAX_TARGET_W = 1200;

export async function GET(request: Request) {
  // ── 优先从哥白尼 .ovr 文件读取 ──────────────────────────────
  try {
    const { fromFile } = await import("geotiff");
    const tiff = await fromFile(OVR_PATH);
    const img = await tiff.getImage(OVR_LEVEL);
    let bounds = DEM_BOUNDS;
    try {
      const sourceTiff = await fromFile(DEM_PATH);
      const sourceImage = await sourceTiff.getImage();
      bounds = sourceImage.getBoundingBox() as [number, number, number, number];
    } catch (boundsError) {
      console.warn("[API] DEM bounds metadata unavailable, using verified bounds:", (boundsError as Error).message);
    }
    const boundsHeader = bounds.map((v: number) => v.toFixed(8)).join(",");
    const srcW = img.getWidth();
    const srcH = img.getHeight();
    const rasters = await img.readRasters();
    const raw = rasters[0] as ArrayLike<number>;
    const targetParam = Number(new URL(request.url).searchParams.get("target") ?? DEFAULT_TARGET_W);
    const targetW = Math.max(120, Math.min(MAX_TARGET_W, Number.isFinite(targetParam) ? targetParam : DEFAULT_TARGET_W));

    // 按目标宽度等比例降采样
    const stepX = Math.max(1, Math.round(srcW / targetW));
    const stepY = stepX;
    const outW = Math.floor(srcW / stepX);
    const outH = Math.floor(srcH / stepY);

    const downsampled = new Float32Array(outW * outH);
    for (let r = 0; r < outH; r++) {
      for (let c = 0; c < outW; c++) {
        downsampled[r * outW + c] = raw[r * stepY * srcW + c * stepX];
      }
    }

    return new NextResponse(Buffer.from(downsampled.buffer), {
      headers: {
        "Content-Type": "application/octet-stream",
        "X-DEM-Width": String(outW),
        "X-DEM-Height": String(outH),
        "X-DEM-Bounds": boundsHeader,
        "Cache-Control": "public, max-age=3600",
        "Access-Control-Expose-Headers": "X-DEM-Width,X-DEM-Height,X-DEM-Bounds",
      },
    });
  } catch (err) {
    console.warn("[API] OVR read failed, falling back to YJdem.tif:", (err as Error).message);
  }

  // ── 回退：返回原始 GeoTIFF 供前端解析 ──────────────────────
  // 注意：这个文件约 5GB。正常路径应始终命中上面的 .ovr 二进制返回。
  try {
    const demFilePath = join(process.cwd(), "public", "YJdem.tif");
    const fileBuffer = await readFile(demFilePath);
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": "image/tiff",
        "Content-Length": String(fileBuffer.length),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[API] Error reading DEM file:", error);
    return NextResponse.json({ error: "Failed to read DEM file" }, { status: 500 });
  }
}
