import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { mediaAbsPath } from "@/lib/media";

const CONTENT_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".opus": "audio/opus",
  ".vtt": "text/vtt",
  ".wav": "audio/wav",
  ".mp4": "video/mp4",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".dae": "model/vnd.collada+xml",
  ".stl": "model/stl",
};

// Phục vụ file media đã xử lý từ MEDIA_DIR (cache bất biến vì tên file có uuid).
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  const relative = segments.join("/");
  const abs = mediaAbsPath(relative);
  if (!abs) {
    return NextResponse.json({ error: "bad_path" }, { status: 400 });
  }
  try {
    const data = await fs.readFile(abs);
    const ext = path.extname(abs).toLowerCase();
    return new NextResponse(data, {
      headers: {
        "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream",
        "Cache-Control": relative.startsWith("3D_models/")
          ? "public, max-age=3600"
          : "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
}