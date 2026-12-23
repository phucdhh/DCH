// Tìm các file ứng viên trên Wikimedia Commons cho manifest hiện vật (chạy local, chỉ đọc).
// node scripts/search-commons-artifacts.mjs
const UA = "DCH-EduProject/1.0 (student project; contact phucdhh)";
const API = "https://commons.wikimedia.org/w/api.php";

const TOPICS = [
  ["bo-cong-chieng-tay-nguyen", ["cồng chiêng", "gong Vietnam"]],
  ["cong-chieng-bao-tang-lam-dong", ["museum Vietnam", "Bảo tàng"]],
  ["cong-chieng-tay-nguyen-trung-bay", ["gong", "nhà truyền thống"]],
  ["chieng-dong", ["gong disc", "bronze gong"]],
  ["drum-go-da-voi-gia-rai", ["stone drum", "trống đồng"]],
  ["ca-phe-buon-ma-thuot", ["coffee Buôn Ma Thuột", "coffee plantation Vietnam"]],
  ["com-lam-tay-nguyen", ["cơm lam", "bamboo rice"]],
  ["ruou-can", ["rice wine", "rượu cần"]],
  ["le-hoi-ca-phe-buon-ma-thuot", ["coffee festival", "Buôn Ma Thuột"]],
  ["le-hoi-thuong-nien-m-nong-buon-don", ["M'nong", "Buôn Đôn"]],
];

async function search(q) {
  const qs = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: q,
    srnamespace: "6",
    srlimit: "8",
    format: "json",
  });
  // Commons rate-limit: retry có backoff khi gặp 403/429.
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(`${API}?${qs}`, { headers: { "User-Agent": UA } });
    if (res.ok) {
      const d = await res.json();
      return (d.query?.search || []).map((r) => r.title);
    }
    if (res.status !== 403 && res.status !== 429) return [];
    const wait = (attempt + 1) * 10;
    console.log(`  (rate-limited ${res.status}, chờ ${wait}s)...`);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
  return [];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

for (const [slug, queries] of TOPICS) {
  console.log("== " + slug);
  const seen = new Set();
  for (const q of queries) {
    const titles = await search(q);
    for (const t of titles) {
      if (seen.has(t)) continue;
      seen.add(t);
      console.log(`  [${q}] ${t}`);
    }
    await sleep(2500);
  }
}