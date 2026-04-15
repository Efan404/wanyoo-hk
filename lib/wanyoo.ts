export const STORES: Record<string, string> = {
  HKB0002: "旺角金鸡广场店",
  HKB0003: "湾仔店",
  HKB0005: "铜锣湾店",
  HKB0006: "荃湾店",
  HKB0007: "坚尼地城店",
  HKB0008: "深水埗店",
  HKB0009: "观塘店",
  HKB0010: "佐敦店",
  HKB0012: "元朗店",
};

export const SLUG_TO_CODE: Record<string, string> = {
  mongkok: "HKB0002",
  wanchai: "HKB0003",
  "causeway-bay": "HKB0005",
  "tsuen-wan": "HKB0006",
  "kennedy-town": "HKB0007",
  "sham-shui-po": "HKB0008",
  "kwun-tong": "HKB0009",
  jordan: "HKB0010",
  "yuen-long": "HKB0012",
};

export const CODE_TO_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(SLUG_TO_CODE).map(([slug, code]) => [code, slug])
);

const BASE_URL = "https://vip-gateway.hk.wanyoo.com";
const HEADERS = {
  Accept: "application/json",
  "i18n-chain": "hk001",
  "i18n-language": "zh_CN",
};

export function encodeCommonCode(code: string): string {
  return Buffer.from(code).toString("base64").replace(/=+$/, "");
}

export async function fetchWanyooJson(
  path: string,
  params: Record<string, string>
): Promise<any> {
  // Wanyoo API certificate requires skipping verification
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  const qs = new URLSearchParams(params).toString();
  const url = `${BASE_URL}${path}?${qs}`;
  const res = await fetch(url, {
    headers: HEADERS,
    next: { revalidate: 0 },
  });
  if (!res.ok) {
    throw new Error(`Wanyoo API error: ${res.status}`);
  }
  return res.json();
}
