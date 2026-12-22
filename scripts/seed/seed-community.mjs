// Seed bài viết cộng đồng mẫu theo mockup trang 8 (chạy trên server:
// set -a; . /etc/dch/db-secrets; set +a; node scripts/seed/seed-community.mjs)
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const POSTS = [
  {
    authorName: "Nguyễn Happy Time",
    kind: "story",
    title: "Hành trình học tiếng Anh qua di sản",
    body: "Mình bắt đầu ghi chép từ vựng Di sản Tây Nguyên vào sổ tay mỗi tuần. Vừa học tiếng Anh vừa hiểu văn hóa quê mình, thấy học có lý do hơn.",
    bodyEn:
      "I start recording Central Highlands heritage vocabulary in my notebook every week. Learning English while understanding my own culture makes studying feel more purposeful.",
    points: 540,
    createdAt: new Date("2026-12-14T09:00:00+07:00"),
  },
  {
    authorName: "Lê Minh Khôi",
    kind: "poster",
    title: "Poster “Giữ tiếng mẹ, kể chuyện mới”",
    body: "Mình làm poster song ngữ về văn hóa Cồng chiêng cho câu lạc bộ trường. Mọi người phản hồi tích cực và mình được thêm 40 điểm hoạt động.",
    bodyEn:
      "I made a bilingual poster about Gong culture for my school club. The feedback was positive and I earned 40 activity points.",
    points: 480,
    createdAt: new Date("2026-12-12T14:30:00+07:00"),
  },
  {
    authorName: "Trần Asia",
    kind: "lesson",
    title: "Bài học tự làm: Dam San kể bằng tiếng Anh",
    body: "Mình tóm tắt sử thi Dam San bằng 10 câu tiếng Anh đơn giản rồi đọc cho bạn nghe. Cách này giúp mình nhớ mạch truyện lâu hơn.",
    bodyEn:
      "I summarized the Dam San epic in 10 simple English sentences and read them to my friends. This helps me remember the story line longer.",
    points: 420,
    createdAt: new Date("2026-12-10T20:00:00+07:00"),
  },
  {
    authorName: "Phạm Hòa An",
    kind: "story",
    title: "Ghi chép từ chuyến đi Buôn Ma Thuột",
    body: "Tháng này mình check-in Bảo tàng Tây Nguyên và ghi lại 12 từ mới. Mỗi từ đều có phiên âm và một câu ví dụ bằng tiếng Anh.",
    bodyEn:
      "This month I checked in at the Central Highlands Museum and recorded 12 new words. Each word has phonetics and an English example sentence.",
    points: 360,
    createdAt: new Date("2026-12-08T11:15:00+07:00"),
  },
];

async function main() {
  await prisma.communityPost.deleteMany({});
  const res = await prisma.communityPost.createMany({ data: POSTS });
  console.log("DONE", { created: res.count });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());