import { NextResponse } from "next/server";
import { encodeCommonCode, fetchWanyooJson } from "@/lib/wanyoo";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const b64 = encodeCommonCode(code.toUpperCase());
  try {
    const data = await fetchWanyooJson(
      "/asset-web/shop/screen/getLastPublished",
      {
        commonCode: b64,
        platform: "pc",
      }
    );
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}
