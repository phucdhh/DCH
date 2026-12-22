// Seed place "Nghệ thuật Dệt thổ cẩm Tây Nguyên" + PlaceDetail song ngữ.
// Ba card hành trình ở trang chủ cần place thật để liên kết; riêng chủ đề dệt
// chưa có place trong DB (cồng chiêng + nhà dài đã có từ seed-content).
// Chạy TRÊN SERVER (cần DATABASE_URL):
//   cd /opt/dch && set -a && . /etc/dch/db-secrets && set +a \
//     && node scripts/seed/seed-det-tho-cam.mjs
// Idempotent: place/detail đã tồn tại thì ghi đè nội dung (upsert theo slug).
// Tư liệu: Nhân Dân, VOV, Bảo tàng Đắk Lắk, Trường ĐH Mỹ thuật TP.HCM (2021-2025).
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SLUG = "nghe-thuat-det-tho-cam-tay-nguyen";

const NAME = {
  vi: "Nghệ thuật Dệt thổ cẩm Tây Nguyên",
  en: "Brocade Weaving Art of the Central Highlands",
};

const DETAIL = {
  summaryVi:
    "Dệt thổ cẩm là nghề thủ công gắn bó với đời sống tinh thần của các dân tộc Tây Nguyên. Trên khung dệt gỗ đơn sơ, người phụ nữ Ê Đê, Gia Rai, Mnông gửi vào tấm vải hoa văn của núi rừng, ước vọng bình yên và ký ức lịch sử của tộc người mình.",
  summaryEn:
    "Brocade weaving is a craft bound to the spiritual life of the Central Highlands peoples. On simple wooden looms, Ê Đê, Gia Rai and Mnông women weave into cloth the patterns of the forests, hopes for a peaceful life and the historical memory of their communities.",
  infoVi:
    "Nguyên liệu chính là bông gòn (blang) tự trồng và nhuộm màu tự nhiên. Sản phẩm gồm váy, áo, chăn, địu con; thổ cẩm còn là của hồi môn khi cưới, quà tặng trong dịp lễ và của cải tiễn người mất. Ngày nay nghề được duy trì qua các hợp tác xã như Tơng Bông (Ea Kao, Buôn Ma Thuột, Đắk Lắk) và được trưng bày, lưu giữ tại Bảo tàng Đắk Lắk.",
  infoEn:
    "The main material is hand-grown cotton (blang in Ê Đê) dyed with natural colours. Products include skirts, blouses, blankets and baby carriers; brocade also serves as dowry at weddings, gifts during festivals and even wealth laid to rest with the deceased. Today the craft lives on through cooperatives such as Tơng Bông (Ea Kao, Buôn Ma Thuột, Đắk Lắk) and is exhibited and preserved at the Đắk Lắk Museum.",
  storyVi:
    "Với người Ê Đê và các dân tộc anh em, dệt vải là việc của người phụ nữ từ khi còn là con nít đã học ngồi với khung dệt của mẹ. Tấm thổ cẩm không chỉ để mặc mà còn ghi chép: mỗi đường nét là một lời kể về núi rừng, sông nước và vận mệnh cộng đồng.\n\nNgười Gia Rai gọi hoa văn là p'nga hay rúp — \"hình\". Đó là một ngôn ngữ biểu trưng: hình con chuồn chuồn, con rùa, con thằn lằn, quả trám, chéo cành trúc, chéo 13 sợi, hoa văn 15 sợi tạo hình rùa và baba… hiện lên như ký ức xa xưa về lịch sử tộc người được viết trên vải.\n\nMàu nền vải cũng mang ý nghĩa: màu đen tượng trưng cho đất, màu đỏ cho sự dũng cảm và khát vọng tình yêu, màu xanh cho trời, sông, núi, màu vàng cho sự hài hòa và mơ ước trong cuộc sống. Bố cục hoa văn được sắp đặt chặt chẽ theo chiều dọc của tấm vải, mỗi họa tiết đặt đúng vị trí của nó.\n\nBước sang thời mới, nghề dệt vẫn giữ vai trò bản sắc nhưng mở rộng sang sản phẩm du lịch: khăn, túi, đồ trang trí. Các hợp tác xã và bảo tàng xem đây là cách giữ nghề cho thế hệ trẻ — để thổ cẩm tiếp tục \"kể chuyện\" của núi rừng Tây Nguyên.",
  storyEn:
    "For the Ê Đê and neighbouring peoples, weaving is women's work: from childhood girls sit at their mother's loom. A brocade cloth is not merely clothing but a record — every line tells of forests, rivers and the fate of the community.\n\nThe Gia Rai call motifs p'nga or rúp, meaning \"figures\": a symbolic language of dragonflies, turtles, lizards, diamond checks, crossed bamboo branches, thirteen-thread crosses and fifteen-thread turtle motifs — old memories of ethnic history written on cloth.\n\nGround colours carry meaning too: black for the earth, red for courage and the yearning for love, blue-green for sky, rivers and mountains, yellow for harmony and aspiration. Motifs are composed in strict vertical order, each figure placed where it belongs.\n\nIn modern times the craft keeps its identity while expanding into tourism products such as scarves, bags and décor. Cooperatives and museums see this as a way to keep the craft alive for younger generations — so that brocade continues to \"tell the story\" of the Central Highlands forests.",
  locationVi: "Tây Nguyên — tiêu biểu tại Buôn Ma Thuột, Đắk Lắk",
  locationEn: "Central Highlands — notably Buôn Ma Thuột, Đắk Lắk",
  periodVi: "Có từ lâu đời; nghề còn sống trong cộng đồng",
  periodEn: "Of long origin; the craft is still living in communities",
  typeVi: "Nghề thủ công truyền thống",
  typeEn: "Traditional craft",
  community: "Ê Đê · Gia Rai · Mnông · Xê Đăng",
  keywords: "thổ cẩm, dệt, hoa văn, Ê Đê, Gia Rai, Tây Nguyên",
  minutes: 5,
  credit: "Tư liệu dự án DCH (2026-12-22)",
  sources: "Nhân Dân · VOV · Bảo tàng Đắk Lắk · Trường Đại học Mỹ thuật TP.HCM",
};

async function main() {
  const place = await prisma.place.upsert({
    where: { slug: SLUG },
    create: {
      slug: SLUG,
      category: "nghề thủ công truyền thống",
      status: "published",
    },
    update: {
      category: "nghề thủ công truyền thống",
      status: "published",
    },
  });

  for (const locale of ["vi", "en"]) {
    await prisma.translation.upsert({
      where: {
        entityType_entityId_locale_field: {
          entityType: "place",
          entityId: place.id,
          locale,
          field: "name",
        },
      },
      create: {
        entityType: "place",
        entityId: place.id,
        locale,
        field: "name",
        value: NAME[locale],
      },
      update: { value: NAME[locale] },
    });
  }

  await prisma.placeDetail.upsert({
    where: { placeId: place.id },
    create: { placeId: place.id, ...DETAIL },
    update: { ...DETAIL },
  });

  console.log(`✓ ${SLUG}: place #${place.id}, translations vi/en, PlaceDetail đã seed.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());