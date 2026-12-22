// Seed 13 bài học tiếng Anh — mỗi bài gắn với một di sản (slug trùng slug Place).
// Chạy trên server:  set -a; . /etc/dch/db-secrets; set +a; URL="${DATABASE_URL%%\?*}"; \
//   DATABASE_URL="$URL" node scripts/seed-lessons.mjs
// Idempotent: upsert theo slug, xoá vocab/quizzes cũ của bài rồi ghi bộ mới.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Mỗi bài: vi/en {name, short, info}, vocab[], quizzes[]
// quiz: {listen?, qVi, qEn, optsVi[4], optsEn[4], correct, explainVi, explainEn, passage?}
//   listen  = câu tiếng Anh HeyTTS sẽ đọc (lưu vào passage + sinh track audio)
//   passage = bài đọc (hiện sau khi chấm)
const LESSONS = [
  {
    slug: "nha-rong-ba-na",
    level: "A2",
    vi: {
      name: "Nhà Rông Ba Na — ngôi nhà chung của buôn",
      short: "Tìm hiểu nhà Rông — không gian văn hóa nơi buôn làng Ba Na sum họp và giao lưu cồng chiêng.",
      info: "Nhà Rông là ngôi nhà nhà chung của buôn làng Ba Na, nơi tổ chức lễ hội, đãi khách và lưu giữ cồng chiêng. ngôi nhà luôn orient quay về hướng mặt trời mọc, phía trước là sân rộng để đập chiêng. Ngày nay, nhà Rông còn là trường học sống động cho thế hệ trẻ học tiếng nói và điệu múa truyền thống.",
    },
    en: {
      name: "Ba Na Stilt House — the village communal house",
      short: "Explore the Rong house, the cultural space where Ba Na villagers gather and share gong music.",
      info: "The Rong house is the communal house of a Ba Na village, used for festivals, hosting guests and keeping the gong set. It always faces east, with a wide yard in front for beating the gongs. Today the Rong house is also a living school where young people learn the language and traditional dances.",
    },
    vocab: [
      { termEn: "communal house", termVi: "nhà nhà chung", pos: "n.", defEn: "a building used by a whole village", exampleVi: "Nhà Rông là nhà chung của buôn.", topic: "house" },
      { termEn: "village", termVi: "buôn, làng", pos: "n.", defEn: "a small group of houses in the countryside", exampleVi: "Buôn có khoảng fifty households.", topic: "house" },
      { termEn: "festival", termVi: "lễ hội", pos: "n.", defEn: "a special day for celebration", exampleVi: "Lễ hội hội tại nhà Rông.", topic: "culture" },
      { termEn: "east", termVi: "phía đông", pos: "n.", defEn: "the direction where the sun rises", exampleVi: "Nhà quay về hướng đông.", topic: "place" },
      { termEn: "gather", termVi: "sum họp", pos: "v.", defEn: "to come together in one place", exampleVi: "Cả buôn sum họp tại nhà Rông.", topic: "culture" },
      { termEn: "generation", termVi: "thế hệ", pos: "n.", defEn: "all people born around the same time", exampleVi: "Thế hệ trẻ học điệu múa.", topic: "culture" },
    ],
    quizzes: [
      { qVi: "Nhà Rông Ba Na được dùng để làm gì?", qEn: "What is the Ba Na Rong house used for?", optsVi: ["Chơi thể thao", "Tổ chức lễ hội, đãi khách, lưu cồng chiêng", "Trồng rau", "Chỗ ở của một gia đình"], optsEn: ["Playing sport", "Festivals, hosting guests, keeping gongs", "Growing vegetables", "Housing one family"], correct: "B", explainVi: "Nhà Rông là không gian công cộng của buôn: lễ hội, khách khứa và cồng chiêng.", explainEn: "The Rong house is the village public space: festivals, guests and gong music." },
      { qVi: "Nhà Rông thường quay về hướng nào?", qEn: "Which direction does the Rong house face?", optsVi: ["Tây", "Bắc", "Đông (mặt trời mọc)", "Nam"], optsEn: ["West", "North", "East (sunrise)", "South"], correct: "C", explainVi: "Nhà luôn orient về hướng mặt trời mọc — biểu tượng của sự sống.", explainEn: "The house always faces the sunrise — a symbol of life." },
      { qVi: "Từ 'generation' nghĩa là gì?", qEn: "What does 'generation' mean?", optsVi: ["Thế hệ", "Ngôi nhà", "Lễ hội", "Khu vườn"], optsEn: ["A house", "A festival", "A generation", "A garden"], correct: "A", explainVi: "Generation = thế hệ; ví dụ the young generation = thế hệ trẻ.", explainEn: "Generation = thế hệ; the young generation = thế hệ trẻ." },
      { listen: "Good morning everyone. Welcome to our village. Today we will visit the Rong house, the communal house where our people gather for festivals and ceremonies.", qVi: "Bạn vừa nghe thấy gì?", qEn: "What did you just hear?", optsVi: ["Người dẫn mời đến nhà Rông — nhà chung của buôn", "Người dẫn giới thiệu瀑布", "Một bài hát ru", "Lời chào buổi tối"], optsEn: ["A guide inviting you to the Rong house, the communal house", "A guide showing a waterfall", "A lullaby", "A night greeting"], correct: "A", explainVi: "Đoạn nghe: lời mời tham quan nhà Rông, nơi buôn làng sum họp.", explainEn: "The listening: an invitation to visit the Rong house, the village gathering place." },
      { listen: "The Rong house always faces east, because the sun rises in the east and brings a new day for the village.", qVi: "Vì sao nhà Rông quay về hướng đông?", qEn: "Why does the Rong house face east?", optsVi: ["Vì gió mạnh từ hướng đông", "Vì mặt trời mọc mang ngày mới cho buôn làng", "Vì gần sông", "Vì truyền thống cấm quay hướng khác"], optsEn: ["Because the wind is strong from the east", "Because the sunrise brings a new day to the village", "Because it is near a river", "Because a rule forbids other directions"], correct: "B", explainVi: "Hướng đông = mặt trời mọc = ngày mới — biểu tượng tích cực trong văn hóa Ba Na.", explainEn: "East = sunrise = a new day — a positive symbol in Ba Na culture." },
      { passage: "In the Ba Na village, the Rong house is not just a building. It is the heart of the village. When a family has good news, the news travels to the Rong house first. When there is a festival, everyone meets there. Children learn dances in front of it, and visitors are welcomed with gong music.", qVi: "Theo đoạn văn, nhà Rông là gì của buôn làng?", qEn: "According to the passage, what is the Rong house to the village?", optsVi: ["Một công trình phụ", "Tấm trái tim của buôn làng", "Một kho粮食", "Một trường học riêng"], optsEn: ["A storage room", "The heart of the village", "A granary", "A private school"], correct: "B", explainVi: "Đoạn văn ví nhà Rông như 'trái tim' buôn làng — nơi thông tin và lễ hội bắt đầu.", explainEn: "The passage calls the Rong house the 'heart' of the village — where news and festivals begin." },
    ],
  },
  {
    slug: "nha-rong-go-giua-buon",
    level: "A2",
    vi: {
      name: "Nhà Rông giữa buôn — giọng nói của đại ngàn",
      short: "Nghe và đọc về nhà Rông giữa những ngôi nhà sàn, nơi cồng chiêng Tây Nguyên cất lên.",
      info: "Giữa buôn làng san sát, nhà Rông đứng cao nhất và rộng nhất — tiếng chiêng từ đây vang khắp bản. Nhà Rông cũng là nơi gửi gắm ước vọng: mùa mới, mưa thuận gió hoà. Du khách đến buôn thường được mời một chén rượu cần và nghe kể chuyện về vị tù trưởng đầu tiên.",
    },
    en: {
      name: "The Rong house in the middle of the village",
      short: "Listen and read about the Rong house standing among stilt houses, where Central Highlands gong sounds rise.",
      info: "Among the rows of stilt houses, the Rong house stands tallest and widest — gong sounds from here echo across the village. The Rong house also carries hopes: a new season, friendly rain and wind. Visitors to the village are often offered a cup of rice wine and stories about the first chief.",
    },
    vocab: [
      { termEn: "stilt house", termVi: "nhà sàn", pos: "n.", defEn: "a house built on wooden poles", exampleVi: "Buôn có nhiều nhà sàn.", topic: "house" },
      { termEn: "echo", termVi: "tiếng vang", pos: "n./v.", defEn: "a sound bouncing back", exampleVi: "Tiếng chiêng vang khắp bản.", topic: "sound" },
      { termEn: "hope", termVi: "ước vọng", pos: "n.", defEn: "a wish for the future", exampleVi: "Nhà Rông gửi gắm ước vọng.", topic: "culture" },
      { termEn: "visitor", termVi: "du khách", pos: "n.", defEn: "a person visiting a place", exampleVi: "Du khách được mời rượu cần.", topic: "travel" },
      { termEn: "rice wine", termVi: "rượu cần", pos: "n.", defEn: "traditional wine drunk with a straw", exampleVi: "Một chén rượu cần đãi khách.", topic: "culture" },
      { termEn: "chief", termVi: "tù trưởng", pos: "n.", defEn: "the leader of a village", exampleVi: "Chuyện về vị tù trưởng đầu tiên.", topic: "culture" },
    ],
    quizzes: [
      { qVi: "Ngôi nhà nào cao nhất và rộng nhất trong buôn?", qEn: "Which house is tallest and widest in the village?", optsVi: ["Nhà sàn của tù trưởng", "Nhà Rông", "Nhà trưng bày", "Nhà ăn"], optsEn: ["The chief's stilt house", "The Rong house", "A museum house", "A canteen"], correct: "B", explainVi: "Nhà Rông luôn cao và rộng nhất buôn — công trình cộng đồng.", explainEn: "The Rong house always stands tallest and widest — the community building." },
      { qVi: "Du khách đến buôn thường được đãi gì?", qEn: "What are visitors often offered in the village?", optsVi: ["Cà phê và bánh", "Rượu cần và chuyện kể", "Nước lọc", "Trà đá"], optsEn: ["Coffee and cake", "Rice wine and stories", "Plain water", "Iced tea"], correct: "B", explainVi: "Mời chén rượu cần và kể chuyện tù trưởng là lễ đãi khách truyền thống.", explainEn: "Offering rice wine and telling chief stories is the traditional welcome." },
      { qVi: "Từ 'echo' nghĩa là gì?", qEn: "What does 'echo' mean?", optsVi: ["Tiếng vang", "Ngôi nhà", "Loại cây", "Công cụ"], optsEn: ["A house", "A tree", "An echo", "A tool"], correct: "C", explainVi: "Echo = tiếng vang; ví dụ the gong echo across the valley.", explainEn: "Echo = tiếng vang; the gong echo across the valley." },
      { listen: "Listen carefully. In my village, the Rong house stands in the middle. When we beat the gongs, everyone hears the sound, even far away in the fields.", qVi: "Điều gì xảy ra khi buôn làng đập chiêng?", qEn: "What happens when the village beats the gongs?", optsVi: ["Chỉ ai ở gần mới nghe", "Mọi người đều nghe, dù ở xa ngoài đồng", "Chiêng chỉ vang vào ban đêm", "Chiêng vang trong nhà Rông thôi"], optsEn: ["Only people nearby hear it", "Everyone hears it, even far in the fields", "The gong sounds only at night", "The gong sounds only inside the Rong house"], correct: "B", explainVi: "Âm thanh chiêng từ nhà Rông vang khắp bản, kể cả những rẫy xa.", explainEn: "Gong sound from the Rong house carries across the village, even to far fields." },
      { listen: "Our guests are welcome. Please, sit down and try our rice wine. It is made from rice and mountain herbs, and it tastes sweet like friendship.", qVi: "Rượu cần của buôn được làm từ gì?", qEn: "What is the village rice wine made from?", optsVi: ["Gạo và thảo mộc trên núi", "Nho và đường", "Lúa mì", "Hoa quả nhiệt đới"], optsEn: ["Rice and mountain herbs", "Grapes and sugar", "Wheat", "Tropical fruit"], correct: "A", explainVi: "Rượu cần lên men từ gạo kèm thảo mộc núi — vị 'ngọt như tình bạn'.", explainEn: "Rice wine ferments from rice with mountain herbs — sweet like friendship." },
      { passage: "Every morning in the village, you can hear birds and a distant gong. The gong tells people what is happening: a festival, a wedding, or a meeting at the Rong house. For the people here, the gong is a voice that keeps the village together.", qVi: "Tiếng chiêng trong buôn mang ý nghĩa gì?", qEn: "What does the gong mean in the village?", optsVi: ["Một loại nhạc giải trí", "Giọng nói giữ buôn làng gắn kết", "Tín hiệu nguy hiểm", "Tiếng đồng hồ"], optsEn: ["Entertainment music only", "A voice that keeps the village together", "A danger signal", "A clock sound"], correct: "B", explainVi: "Chiêng như 'giọng nói' báo tin và kết nối buôn làng.", explainEn: "The gong is a 'voice' announcing news and connecting the village." },
    ],
  },
  {
    slug: "nha-rong-co-dang-mai-loi-rua",
    level: "B1",
    vi: {
      name: "Nhà Rông cổ Đằng Mai — dấu ấn thời gian",
      short: "Đọc về ngôi nhà Rông cổ với những cột gỗ hàng trăm năm và các hoa văn mang câu chuyện.",
      info: "Nhiều nhà Rông cổ còn lưu giữ cột gỗ lớn qua nhiều thế hệ, mặt trước chạm khắc hoa văn hình三角 và nhà ở. Mỗi đường khắc là một câu chuyện: về rừng, về sông, về tổ tiên. Người già trong buôn vẫn nhớ tên từng hoa văn và ý nghĩa của chúng.",
    },
    en: {
      name: "The ancient Rong house of Dang Mai — marks of time",
      short: "Read about an ancient Rong house with hundreds-year-old wooden pillars and story-carrying carvings.",
      info: "Many ancient Rong houses keep huge wooden pillars that have survived for generations, with triangle and house-shaped carvings on the front. Each carved line tells a story: about the forest, the river, the ancestors. Old people in the village still remember the name and meaning of every pattern.",
    },
    vocab: [
      { termEn: "ancient", termVi: "cổ, xưa", pos: "adj.", defEn: "very old", exampleVi: "Nhà Rông cổ hàng trăm tuổi.", topic: "history" },
      { termEn: "pillar", termVi: "cột gỗ", pos: "n.", defEn: "a tall post supporting a building", exampleVi: "Cột gỗ nhà Rông rất lớn.", topic: "house" },
      { termEn: "carving", termVi: "hoa văn chạm khắc", pos: "n.", defEn: "a design cut into wood or stone", exampleVi: "Hoa văn chạm trên cột.", topic: "art" },
      { termEn: "ancestor", termVi: "tổ tiên", pos: "n.", defEn: "people in your family long ago", exampleVi: "Hoa văn kể chuyện tổ tiên.", topic: "culture" },
      { termEn: "pattern", termVi: "họa tiết, hoa văn", pos: "n.", defEn: "a repeated design", exampleVi: "Mỗi hoa văn một tên.", topic: "art" },
      { termEn: "survive", termVi: "tồn tại, lưu giữ", pos: "v.", defEn: "to continue living after a long time", exampleVi: "Cột gỗ tồn tại hàng thế kỷ.", topic: "history" },
    ],
    quizzes: [
      { qVi: "Điều gì đặc biệt ở các nhà Rông cổ?", qEn: "What is special about ancient Rong houses?", optsVi: ["Cột gỗ lớn qua nhiều thế hệ và hoa văn chạm khắc", "Mái tôn", "Sơn hiện đại", "Cửa kính"], optsEn: ["Huge generations-old wooden pillars and carved patterns", "Metal roofs", "Modern paint", "Glass doors"], correct: "A", explainVi: "Cột gỗ và hoa văn chạm là dấu ấn thời gian của nhà Rông cổ.", explainEn: "Wooden pillars and carvings are the marks of time on ancient Rong houses." },
      { qVi: "Mỗi đường khắc trên nhà Rông kể về điều gì?", qEn: "What does each carved line tell about?", optsVi: ["Chỉ về rừng", "Chỉ về sông", "Rừng, sông, tổ tiên", "Không kể gì"], optsEn: ["Only the forest", "Only the river", "Forest, river, ancestors", "Nothing"], correct: "C", explainVi: "Hoa văn mang câu chuyện về thiên nhiên và tổ tiên.", explainEn: "Carvings carry stories of nature and ancestors." },
      { qVi: "Từ 'survive' nghĩa là gì?", qEn: "What does 'survive' mean?", optsVi: ["Phá hủy", "Tồn tại qua thời gian", "Xây mới", "Sửa chữa"], optsEn: ["To destroy", "To continue living through time", "To build new", "To repair"], correct: "B", explainVi: "Survive = tồn tại, sống sót qua thời gian.", explainEn: "Survive = tồn tại, sống sót qua thời gian." },
      { listen: "This old house is more than three hundred years old. Its big wooden pillars were cut from one tree, and the carvings on the front were made by hand, generation after generation.", qVi: "Cột gỗ của ngôi nhà cổ được làm như thế nào?", qEn: "How were the wooden pillars of the old house made?", optsVi: ["Ghép từ nhiều cây nhỏ", "Đẽo từ một cây gỗ lớn", "Bằng bê tông", "Nhôm tổng hợp"], optsEn: ["Joined from many small trees", "Cut from one big tree", "Made of concrete", "Synthetic aluminium"], correct: "B", explainVi: "Cột lớn đẽo từ một cây — kỹ thuật xây dựng truyền thống.", explainEn: "Big pillars were cut from a single tree — traditional building skill." },
      { listen: "Look at the triangle patterns on the wood. They represent the mountains around our village. And the house shape stands for our home, the Rong house, always open to guests.", qVi: "Hoa văn hình tam giác tượng trưng cho điều gì?", qEn: "What do the triangle patterns represent?", optsVi: ["Những ngôi nhà", "Ngọn núi quanh buôn", "Con sông", "Đường đi"], optsEn: ["Houses", "The mountains around the village", "A river", "Roads"], correct: "B", explainVi: "Tam giác = núi; hình nhà = buôn nhà mở cửa đón khách.", explainEn: "Triangles = mountains; the house shape = the home always open to guests." },
      { passage: "Young people in the village learn carving from the elders. They practise on soft wood first, and only after many years may they carve on important pillars. Slow work, they say, is how respect is built.", qVi: "Người trẻ học chạm khắc như thế nào?", qEn: "How do young people learn carving?", optsVi: ["Học ngay trên cột quan trọng", "Tập gỗ mềm trước, nhiều năm mới chạm cột quan trọng", "Không cần học", "Học qua sách vở"], optsEn: ["They carve important pillars right away", "They practise on soft wood for years before important pillars", "No learning needed", "They learn from books only"], correct: "B", explainVi: "Học chạm khắc là con đường chậm rãi: gỗ mềm trước, cột quan trọng sau.", explainEn: "Carving training is slow: soft wood first, important pillars only after years." },
    ],
  },
  {
    slug: "nha-cong-dong-gia-rai",
    level: "A2",
    vi: {
      name: "Nhà cộng đồng Gia Rai — chỗ dựa tinh thần",
      short: "Làm quen với nhà cộng đồng của người Gia Rai — nơi lưu giữ cồng chiêng và tổ chức lễ hội Kon Tum.",
      info: "Với người Gia Rai, nhà cộng đồng (nhà Rông) là chỗ dựa tinh thần: nơi tổ chức lễ bỏ nhà, mừng lúa mới và ghi lại lịch sử buôn làng qua tiếng chiêng. Arap — nghệ nhân ưu tú — thường chỉ bảo người trẻ cách giữ chiêng và điệu đánh. Du khách có thể xem biểu diễn chiêng tại nhiều nhà cộng đồng trong tỉnh.",
    },
    en: {
      name: "The Gia Rai community house — a spiritual anchor",
      short: "Meet the Gia Rai community house, where gongs are kept and Kon Tum festivals are held.",
      info: "For the Gia Rai people, the community house (Rong house) is a spiritual anchor: home of house-warming and new-rice festivals, and of village history kept in gong music. Expert artisans often teach young people how to care for the gongs and play them. Visitors can watch gong performances at many community houses in the province.",
    },
    vocab: [
      { termEn: "community", termVi: "cộng đồng", pos: "n.", defEn: "a group of people living together", exampleVi: "Nhà cộng đồng của buôn.", topic: "culture" },
      { termEn: "spiritual", termVi: "tinh thần", pos: "adj.", defEn: "related to the soul and beliefs", exampleVi: "Chỗ dựa tinh thần.", topic: "culture" },
      { termEn: "festival", termVi: "lễ hội", pos: "n.", defEn: "a celebration day", exampleVi: "Lễ hội mừng lúa mới.", topic: "culture" },
      { termEn: "artisan", termVi: "nghệ nhân", pos: "n.", defEn: "a skilled craftsperson", exampleVi: "Nghệ nhân chỉ bảo người trẻ.", topic: "art" },
      { termEn: "perform", termVi: "biểu diễn", pos: "v.", defEn: "to show a performance", exampleVi: "Biểu diễn chiêng cho khách.", topic: "art" },
      { termEn: "history", termVi: "lịch sử", pos: "n.", defEn: "past events that are recorded", exampleVi: "Lịch sử buôn làng qua tiếng chiêng.", topic: "history" },
    ],
    quizzes: [
      { qVi: "Nhà cộng đồng Gia Rai được coi là gì?", qEn: "What is the Gia Rai community house considered?", optsVi: ["Chỗ ở của tù trưởng", "Chỗ dựa tinh thần của buôn làng", "Kho dự trữ", "Trại nghỉ dưỡng"], optsEn: ["The chief's home", "A spiritual anchor of the village", "A storage", "A resort"], correct: "B", explainVi: "Nhà cộng đồng là trung tâm đời sống tinh thần: lễ hội, chiêng, lịch sử.", explainEn: "The community house is the centre of spiritual life: festivals, gongs, history." },
      { qVi: "Lễ hội nào được tổ chức tại nhà cộng đồng?", qEn: "Which festivals are held at the community house?", optsVi: ["Lễ bỏ nhà, mừng lúa mới", "Lễ hội ẩm thực", "Hội chợ", "Giải bóng đá"], optsEn: ["House-warming and new-rice festivals", "Food festivals", "Trade fairs", "Football matches"], correct: "A", explainVi: "Lễ bỏ nhà (nhà mới) và mừng lúa mới là lễ lớn của Gia Rai.", explainEn: "House-warming and new-rice festivals are great Gia Rai celebrations." },
      { qVi: "Từ 'artisan' nghĩa là gì?", qEn: "What does 'artisan' mean?", optsVi: ["Nghệ nhân, người thợ giỏi", "Du khách", "Thương nhân", "Nông dân"], optsEn: ["A tourist", "A merchant", "An artisan, skilled craftsperson", "A farmer"], correct: "C", explainVi: "Artisan = nghệ nhân — người giữ nghề thủ công/cồng chiêng.", explainEn: "Artisan = nghệ nhân — keeper of crafts and gong arts." },
      { listen: "Hello visitors! Today our artisan will show you how we keep the gongs. The gongs are old treasures. We clean them gently and wrap them in cloth before every festival.", qVi: "Người nghệ nhân giữ cồng chiêng như thế nào?", qEn: "How do the artisans keep the gongs?", optsVi: ["Để ngoài trời", "Lau nhẹ nhàng và gói khăn trước mỗi lễ", "Ngâm nước", "Chôn dưới đất"], optsEn: ["Leave them outside", "Clean gently and wrap in cloth before festivals", "Soak in water", "Bury underground"], correct: "B", explainVi: "Chiêng là của quý: lau nhẹ, gói khăn cẩn thận trước lễ.", explainEn: "Gongs are treasures: gently cleaned and wrapped in cloth before festivals." },
      { listen: "When you visit our community house, please take off your shoes at the door. Sit where we point, and listen to the gongs before you take photos. Respect keeps the music happy.", qVi: "Khách nên làm gì khi vào nhà cộng đồng?", qEn: "What should visitors do when entering the community house?", optsVi: ["Mang giày vào tự do", "脱 giày ở cửa, ngồi theo hướng dẫn, nghe chiêng trước khi chụp hình", "Ngồi mọi chỗ", "Chụp hình ngay lập tức"], optsEn: ["Wear shoes freely", "Take off shoes at the door, sit as guided, listen before photos", "Sit anywhere", "Take photos immediately"], correct: "B", explainVi: "Quy tắc đón khách:脱 giày, ngồi đúng chỗ, nghe chiêng rồi mới chụp.", explainEn: "Welcome rules: shoes off, sit as guided, listen before taking photos." },
      { passage: "The gong space of the Gia Rai is not silent between festivals. Elders teach children there, families meet there, and sometimes a simple gong lesson turns into an afternoon of laughter. The house keeps not only objects but relationships.", qVi: "Theo đoạn văn, nhà cộng đồng còn lưu giữ điều gì ngoài hiện vật?", qEn: "Besides objects, what else does the community house keep?", optsVi: ["Không gì", "Các mối quan hệ cộng đồng", "Chỉ đồ cổ", "Chỉ giấy tờ"], optsEn: ["Nothing", "Community relationships", "Only antiques", "Only papers"], correct: "B", explainVi: "Nhà cộng đồng giữ quan hệ cộng đồng: học, gặp gỡ, tiếng cười.", explainEn: "The house keeps relationships: learning, meeting, laughter." },
    ],
  },
  {
    slug: "nha-dai-m-nong",
    level: "B1",
    vi: {
      name: "Nhà dài M'nong — nóc nhà chung của buôn",
      short: "Tìm hiểu nhà dài truyền thống của người M'nong — công trình gỗ lớn nhất buôn và cách giữ lửa nhà.",
      info: "Nhà dài M'nong là ngôi nhà chung một家族, có nóc cao và mastong dài nhiều gian. Fire kept in the hearth never dies — a sign of family continuity. Khách đến nhà dài được mời lửa ấm: ấm trà, ấm bếp và câu chuyện về các thế hệ.",
    },
    en: {
      name: "The M'nong long house — the roof of the village",
      short: "Learn about the traditional M'nong long house, the biggest wooden building in the village and how the fire is kept.",
      info: "The M'nong long house is a shared house for one family, with a high roof and many long rooms. The fire in the hearth never dies — a sign of family continuity. Guests to the long house are offered warmth: warm tea, a warm hearth, and stories about the generations.",
    },
    vocab: [
      { termEn: "long house", termVi: "nhà dài", pos: "n.", defEn: "a long traditional shared house", exampleVi: "Nhà dài M'nong nhiều gian.", topic: "house" },
      { termEn: "roof", termVi: "mái, nóc nhà", pos: "n.", defEn: "the top covering of a house", exampleVi: "Nóc nhà dài rất cao.", topic: "house" },
      { termEn: "hearth", termVi: "bếp lửa", pos: "n.", defEn: "the fire place inside a house", exampleVi: "Lửa bếp không bao giờ tắt.", topic: "house" },
      { termEn: "continuity", termVi: "sự nối tiếp", pos: "n.", defEn: "the continuing from one generation to the next", exampleVi: "Lửa bếp = sự nối tiếp gia đình.", topic: "culture" },
      { termEn: "guest", termVi: "khách", pos: "n.", defEn: "a person invited or visiting", exampleVi: "Khách đến được mời lửa ấm.", topic: "travel" },
      { termEn: "family", termVi: "gia đình, dòng họ", pos: "n.", defEn: "a group of related people", exampleVi: "Nhà dài chung cho một dòng họ.", topic: "culture" },
    ],
    quizzes: [
      { qVi: "Nhà dài M'nong là ngôi nhà của ai?", qEn: "Whose house is the M'nong long house?", optsVi: ["Của một cá nhân", "Của một dòng họ chung", "Của buôn", "Của nhà nước"], optsEn: ["One person", "One shared family line", "The whole village", "The government"], correct: "B", explainVi: "Nhà dài là không gian chung của một dòng họ M'nong.", explainEn: "The long house is shared space for one M'nong family line." },
      { qVi: "Vì sao lửa bếp trong nhà dài không được tắt?", qEn: "Why is the hearth fire never put out?", optsVi: ["Vì tiết kiệm củi", "Biểu tượng sự nối tiếp gia đình", "Tránh thú dữ", "Theo lệnh buôn"], optsEn: ["To save wood", "A symbol of family continuity", "To scare animals", "A village rule"], correct: "B", explainVi: "Lửa không tắt = gia đình luôn nối tiếp, ấm áp.", explainEn: "Undying fire = the family line continues, warm and alive." },
      { qVi: "Từ 'hearth' nghĩa là gì?", qEn: "What does 'hearth' mean?", optsVi: ["Bếp lửa", "Mái nhà", "Cửa sổ", "Sân nhà"], optsEn: ["A roof", "A window", "A hearth, fire place", "A yard"], correct: "C", explainVi: "Hearth = bếp lửa trong nhà — trung tâm ấm áp.", explainEn: "Hearth = bếp lửa trong nhà — the warm centre." },
      { listen: "Welcome to our long house. We are a big family, twenty households under one roof. In our house, the fire in the middle never goes out, day or night.", qVi: "Số hộ gia đình sống chung một mái nhà dài là bao nhiêu?", qEn: "How many households live under one long-house roof?", optsVi: ["Hai mươi hộ", "Hai hộ", "Bốn hộ", "Một hộ"], optsEn: ["Twenty households", "Two households", "Four households", "One household"], correct: "A", explainVi: "Đoạn nghe: hai mươi hộ chung một nóc nhà.", explainEn: "The listening: twenty households share one roof." },
      { listen: "Guests first receive warm tea near the hearth. Then the eldest tells stories of our people. Listening quietly is a way of showing respect to the house and the family.", qVi: "Khách thể hiện lòng tôn trọng như thế nào khi nghe chuyện?", qEn: "How do guests show respect while stories are told?", optsVi: ["Ngồi nghe im lặng", "Vừa nghe vừa điện thoại", "Ra khỏi nhà", "Ngủ"], optsEn: ["Sit and listen quietly", "Use the phone while listening", "Leave the house", "Sleep"], correct: "A", explainVi: "Nghe chuyện của buôn già im lặng = kính trọng nhà và gia đình.", explainEn: "Listening quietly to the elders' stories = respect for the house and family." },
      { passage: "A M'nong long house can be more than fifty metres long. Each family has its own room, but the middle of the house belongs to everyone: the hearth, the guests, and the gongs. Children grow up hearing many languages and many songs in one space.", qVi: "Phần giữa nhà dài thuộc về ai?", qEn: "Who does the middle of the long house belong to?", optsVi: ["Chỉ trẻ em", "Chỉ khách", "Mọi người: bếp lửa, khách, chiêng", "Chỉ người già"], optsEn: ["Only children", "Only guests", "Everyone: hearth, guests, gongs", "Only elders"], correct: "C", explainVi: "Giữa nhà là không gian chung: bếp, khách, chiêng.", explainEn: "The middle is shared space: hearth, guests, gongs." },
    ],
  },
  {
    slug: "thac-pongour",
    level: "A2",
    vi: {
      name: "Thác Pongour — bảy tầng trời",
      short: "Đọc và nghe về thác Pongour với bảy bậc đá như bảy tầng trời giữa đại ngàn.",
      info: "Pongour nằm trên dòng river Dall, cách Đà Lạt khoảng 40 km về phía nam. thác вода đổ qua bảy bậc đá tạo thành bảy tầng, mỗi tầng một tiếng gọi. Khí hậu quanh năm mát mẻ; mùa nước đẹp nhất là tháng 11 đến tháng 2.",
    },
    en: {
      name: "Pongour Falls — seven levels of sky",
      short: "Read and listen about Pongour Falls, where water drops over seven rock steps like seven levels of sky.",
      info: "Pongour lies on the Dall river, about 40 km south of Da Lat. The water drops over seven rock steps, making seven levels, each with its own voice. The climate is cool all year; the most beautiful water season is from November to February.",
    },
    vocab: [
      { termEn: "waterfall", termVi: "thác, waterfall", pos: "n.", defEn: "water falling from a high place", exampleVi: "Thác Pongour bảy bậc.", topic: "nature" },
      { termEn: "river", termVi: "sông", pos: "n.", defEn: "a large natural stream of water", exampleVi: "Sông Dall chảy qua thác.", topic: "nature" },
      { termEn: "step", termVi: "bậc đá", pos: "n.", defEn: "a flat part of a staircase or rocks", exampleVi: "Bảy bậc đá tạo bảy tầng thác.", topic: "nature" },
      { termEn: "climate", termVi: "khí hậu", pos: "n.", defEn: "the weather condition of a place", exampleVi: "Khí hậu mát mẻ quanh năm.", topic: "nature" },
      { termEn: "season", termVi: "mùa", pos: "n.", defEn: "one of the periods of the year", exampleVi: "Mùa nước đẹp nhất là đông.", topic: "nature" },
      { termEn: "mist", termVi: "sương, mù", pos: "n.", defEn: "a cloud of very small water drops", exampleVi: "Sương phủ mặt thác buổi sớm.", topic: "nature" },
    ],
    quizzes: [
      { qVi: "Thác Pongour nằm trên dòng sông nào?", qEn: "Which river does Pongour Falls lie on?", optsVi: ["Sông Đồng Nai", "Sông Dall", "Sông Serepok", "Sông Ba"], optsEn: ["Dong Nai river", "Dall river", "Serepok river", "Ba river"], correct: "B", explainVi: "Pongour thuộc dòng Dall, cách Đà Lạt ~40 km về nam.", explainEn: "Pongour is on the Dall river, ~40 km south of Da Lat." },
      { qVi: "Điều gì tạo nên bảy tầng thác?", qEn: "What makes the seven levels of the falls?", optsVi: ["Bảy bậc đá", "Bảy cây cầu", "Bảy tảng树", "Bảy hồ nước"], optsEn: ["Seven rock steps", "Seven bridges", "Seven big trees", "Seven lakes"], correct: "A", explainVi: "Nước qua bảy bậc đá thành bảy tầng — đặc trưng Pongour.", explainEn: "Water over seven rock steps forms seven levels — Pongour's signature." },
      { qVi: "Từ 'mist' nghĩa là gì?", qEn: "What does 'mist' mean?", optsVi: ["Sương mù", "Nắng", "Gió", "Mưa đá"], optsEn: ["Sunshine", "Wind", "Mist", "Hail"], correct: "C", explainVi: "Mist = sương mù — phủ mặt thác buổi sớm.", explainEn: "Mist = sương mù — covers the falls at early morning." },
      { listen: "Stand at the bottom of the falls and look up. The water falls in seven steps, like a long silk ladder from the sky. In the morning, mist covers your face like a soft cool hand.", qVi: "So sánh nào được dùng cho dòng thác?", qEn: "Which comparison is used for the water?", optsVi: ["Một sợi silk ladder từ trời", "Một con rồng", "Dây đàn", "Tờ giấy"], optsEn: ["A long silk ladder from the sky", "A dragon", "A guitar string", "A paper sheet"], correct: "A", explainVi: "Thác như sợi silk ladder trời — hình ảnh quen thuộc của Pongour.", explainEn: "The falls are like a silk ladder from the sky — a familiar Pongour image." },
      { listen: "The best time to visit is from November to February, when the water is clear and strong. Bring a jacket, because the mist makes the air cool even at noon.", qVi: "Mùa nào đẹp nhất để thăm thác Pongour?", qEn: "Which season is best to visit Pongour Falls?", optsVi: ["Tháng 11 đến tháng 2", "Tháng 3 đến tháng 5", "Tháng 6 đến tháng 8", "Quanh năm như nhau"], optsEn: ["November to February", "March to May", "June to August", "The same all year"], correct: "A", explainVi: "Mùa nước trong và mạnh: tháng 11–2; mang áo khoác vì sương mát.", explainEn: "Clear strong water: Nov–Feb; bring a jacket because mist cools the air." },
      { passage: "Long ago, a couple from two villages ran away from an unhappy marriage and reached this place. They lived by the water and were happy. Locals say the seven steps remember their seven days of peace. Today the story is told by young guides with pride and tenderness.", qVi: "Truyền thuyết kể về điều gì ở thác Pongour?", qEn: "What does the legend of Pongour tell about?", optsVi: ["Một cặp vợ chồng chạy đến thác và sống hạnh phúc", "Một trận chiến", "Một trận lụt", "Một ngôi sao rơi"], optsEn: ["A couple who ran to the falls and lived happily", "A battle", "A flood", "A falling star"], correct: "A", explainVi: "Truyền thuyết về cặp vợ chồng và bảy ngày bình yên bên thác.", explainEn: "The legend: a couple and seven peaceful days by the falls." },
    ],
  },
  {
    slug: "vu-quoc-gia-yok-don",
    level: "B1",
    vi: {
      name: "Vườn quốc gia Yok Đôn — rừng cây và voi",
      short: "Nghe và đọc về Yok Đôn — cánh rừng green cho voi và hơn 350 loài chim Tây Nguyên.",
      info: "Yok Đôn保护 một trong những cánh rừng green còn rộng nhất Tây Nguyên, home of cả đàn voi. Hệ thực vật gồm forest green và cây gỗ lớn; hệ động vật có voi, rừng, bò rừng và hơn 350 loài chim. Du khách có thể đi bộ đường rừng có hướng dẫn viên và quan sát voi vào buổi sớm.",
    },
    en: {
      name: "Yok Don National Park — forest and elephants",
      short: "Listen and read about Yok Don, a green forest home to elephants and over 350 bird species of the Highlands.",
      info: "Yok Don protects one of the largest remaining green forests of the Highlands, home to whole elephant herds. Plants include green forest and big timber trees; animals include elephants, aurochs, wild cattle and over 350 bird species. Visitors can walk guided forest trails and observe elephants in the early morning.",
    },
    vocab: [
      { termEn: "national park", termVi: "vườn quốc gia", pos: "n.", defEn: "a protected natural area", exampleVi: "Yok Đôn là vườn quốc gia.", topic: "nature" },
      { termEn: "forest", termVi: "khu rừng", pos: "n.", defEn: "a large area covered with trees", exampleVi: "Rừng Yok Đôn còn rộng.", topic: "nature" },
      { termEn: "elephant", termVi: "voi", pos: "n.", defEn: "a very large animal with a trunk", exampleVi: "Đàn voi ở Yok Đôn.", topic: "nature" },
      { termEn: "species", termVi: "loài", pos: "n.", defEn: "a group of similar animals or plants", exampleVi: "Hơn 350 loài chim.", topic: "nature" },
      { termEn: "trail", termVi: "đường mòn, đường đi bộ", pos: "n.", defEn: "a path through nature", exampleVi: "Đi bộ đường rừng có hướng dẫn.", topic: "travel" },
      { termEn: "protect", termVi: "bảo vệ", pos: "v.", defEn: "to keep safe from harm", exampleVi: "Vườn bảo vệ rừng và voi.", topic: "nature" },
    ],
    quizzes: [
      { qVi: "Yok Đôn nổi tiếng với loại động vật nào?", qEn: "Which animal is Yok Don famous for?", optsVi: ["Hổ", "Voi", "Khỉ", "Hươu"], optsEn: ["Tigers", "Elephants", "Monkeys", "Deer"], correct: "B", explainVi: "Yok Đôn là home of đàn voi rừng Tây Nguyên.", explainEn: "Yok Don is home to Highland elephant herds." },
      { qVi: "Số loài chim được ghi nhận ở Yok Đôn là bao nhiêu?", qEn: "How many bird species are recorded in Yok Don?", optsVi: ["Hơn 150", "Hơn 250", "Hơn 350", "Hơn 450"], optsEn: ["Over 150", "Over 250", "Over 350", "Over 450"], correct: "C", explainVi: "Hơn 350 loài chim — đa dạng sinh học cao.", explainEn: "Over 350 bird species — high biodiversity." },
      { qVi: "Từ 'trail' nghĩa là gì?", qEn: "What does 'trail' mean?", optsVi: ["Đường đi bộ trong rừng", "Dòng sông", "Ngọn núi", "Hang động"], optsEn: ["A river", "A mountain", "A forest walking path", "A cave"], correct: "C", explainVi: "Trail = đường mòn/đường đi bộ; guided trail = đường có hướng dẫn.", explainEn: "Trail = đường mòn; guided trail = đường có hướng dẫn viên." },
      { listen: "Our walk begins at six in the morning. Keep quiet, stay on the trail, and follow the guide. If we meet elephants, we stop, stand still, and let them pass first.", qVi: "Khi gặp đàn voi trên đường đi bộ, du khách cần làm gì?", qEn: "What should visitors do when meeting elephants on the trail?", optsVi: ["Chạy thật nhanh", "Dừng lại, đứng yên, cho voi đi qua trước", "Vỗ tay reo hò", "Cho ăn"], optsEn: ["Run fast", "Stop, stand still, let them pass first", "Clap and cheer", "Feed them"], correct: "B", explainVi: "Quy tắc an toàn: dừng, đứng yên, nhường voi.", explainEn: "Safety rule: stop, stand still, give elephants the way." },
      { listen: "Yok Don is not only trees. The forest gives clean water to downstream villages, keeps the soil cool, and stores carbon. Protecting the forest means protecting our own future.", qVi: "Rừng Yok Đôn mang lại lợi ích gì ngoài cây gỗ?", qEn: "Besides timber, what does Yok Don forest bring?", optsVi: ["Nước sạch cho buôn làng hạ nguồn, đất mát, lưu carbon", "Chỉ cảnh đẹp", "Chỉ gỗ", "Không có gì"], optsEn: ["Clean water downstream, cool soil, carbon storage", "Only scenery", "Only wood", "Nothing"], correct: "A", explainVi: "Rừng = nước, đất, carbon — giá trị sinh thái toàn diện.", explainEn: "Forest = water, soil, carbon — full ecological value." },
      { passage: "Ranger teams in Yok Don patrol by foot and by horse. They collect seed, count animals, and talk with village children about conservation. One ranger says: every child who learns the forest will one day protect the forest.", qVi: "Đội kiểm lâm Yok Đôn làm những công việc nào?", qEn: "What do Yok Don ranger teams do?", optsVi: ["Chỉ tuần tra", "Tuần tra, thu hạt giống, đếm động vật, nói chuyện bảo tồn với trẻ", "Chỉ đếm chim", "Chăn voi"], optsEn: ["Only patrol", "Patrol, collect seeds, count animals, teach children conservation", "Only count birds", "Herding elephants"], correct: "B", explainVi: "Kiểm lâm: tuần tra + khoa học + giáo dục cộng đồng.", explainEn: "Rangers: patrol + science + community education." },
    ],
  },
  {
    slug: "da-lat",
    level: "A2",
    vi: {
      name: "Đà Lạt — thành phố trong sương",
      short: "Đọc về Đà Lạt: thành phố高原 mát mẻ với hoa, biệt pháp và hồ nước giữa rừng thông.",
      info: "Đà Lạt nằm ở độ cao trên 1.500 m, khí hậu quanh năm mát mẻ, nổi tiếng với hoa, hồ và kiến trúc pháp cổ. Sương sớm phủ phố, chiều se lạnh — chất 'tình' của thành phố. Ngày nay Đà Lạt vẫn giữ vai trò trung tâm văn hóa - du lịch Tây Nguyên.",
    },
    en: {
      name: "Da Lat — the city in the mist",
      short: "Read about Da Lat: a cool highland city of flowers, French villas and lakes among pine forests.",
      info: "Da Lat sits above 1,500 metres, with cool weather all year, famous for flowers, lakes and old French architecture. Morning mist covers the streets and cool evenings bring the city's 'feel'. Today Da Lat remains the cultural and tourism centre of the Highlands.",
    },
    vocab: [
      { termEn: "highland", termVi: "cao nguyên", pos: "n.", defEn: "high land, plateau", exampleVi: "Đà Lạt là thành phố cao nguyên.", topic: "place" },
      { termEn: "mist", termVi: "sương", pos: "n.", defEn: "thin cloud near the ground", exampleVi: "Sương phủ phố sớm.", topic: "nature" },
      { termEn: "flower", termVi: "hoa", pos: "n.", defEn: "the colour part of a plant", exampleVi: "Hoa Đà Lạt nổi tiếng.", topic: "nature" },
      { termEn: "villa", termVi: "biệt thự", pos: "n.", defEn: "a nice quiet house", exampleVi: "Biệt pháp cổ trên phố núi.", topic: "house" },
      { termEn: "pine", termVi: "cây thông", pos: "n.", defEn: "a tree with needles", exampleVi: "Rừng thông quanh hồ.", topic: "nature" },
      { termEn: "centre", termVi: "trung tâm", pos: "n.", defEn: "the middle or main part", exampleVi: "Trung tâm văn hóa Tây Nguyên.", topic: "place" },
    ],
    quizzes: [
      { qVi: "Đà Lạt ở độ cao khoảng bao nhiêu?", qEn: "Da Lat sits at about what height?", optsVi: ["Trên 500 m", "Trên 1.000 m", "Trên 1.500 m", "Trên 2.500 m"], optsEn: ["Over 500 m", "Over 1,000 m", "Over 1,500 m", "Over 2,500 m"], correct: "C", explainVi: "Độ cao >1.500 m tạo khí hậu mát mẻ quanh năm.", explainEn: "Height over 1,500 m gives cool weather all year." },
      { qVi: "Đà Lạt nổi tiếng với những gì?", qEn: "What is Da Lat famous for?", optsVi: ["Hoa, hồ, kiến pháp cổ", "Biển đảo", "Sa mạc", "Ruộng bậc thang"], optsEn: ["Flowers, lakes, old French architecture", "Beaches", "Desert", "Rice terraces"], correct: "A", explainVi: "Hoa - hồ - biệt pháp là bộ ba đặc trưng Đà Lạt.", explainEn: "Flowers, lakes, French villas are Da Lat's signature trio." },
      { qVi: "Từ 'pine' nghĩa là gì?", qEn: "What does 'pine' mean?", optsVi: ["Cây tre", "Cây thông", "Cây lúa", "Cây bông"], optsEn: ["Bamboo", "Pine tree", "Rice plant", "Cotton plant"], correct: "B", explainVi: "Pine = cây thông — rừng thông đặc trưng Đà Lạt.", explainEn: "Pine = cây thông — Da Lat's pine forests." },
      { listen: "In Da Lat, mornings are cool and misty. Locals drink hot soy milk and watch the mist move across the valley. By noon the sun is warm, and by evening you need a jacket again.", qVi: "Người Đà Lạt làm gì vào buổi sớm?", qEn: "What do Da Lat people do in the early morning?", optsVi: ["Uống sữa đậu nành nóng, ngắm sương", "Đi biển", "Chạy bộ ngoài đồng", "Ngủ thêm"], optsEn: ["Drink hot soy milk, watch the mist", "Go to the beach", "Run in the fields", "Sleep more"], correct: "A", explainVi: "Sương早 + sữa nóng = chất sống Đà Lạt.", explainEn: "Morning mist + hot soy milk = the Da Lat feel." },
      { listen: "Our city keeps many old French villas on the hills. Each villa has a garden of flowers. In spring, the whole city smells like flowers and cool pine wind.", qVi: "Mùa nào cả thành phố thơm hoa và gió thông?", qEn: "When does the whole city smell of flowers and pine wind?", optsVi: ["Mùa xuân", "Mùa hè", "Mùa thu", "Mùa đông"], optsEn: ["Spring", "Summer", "Autumn", "Winter"], correct: "A", explainVi: "Đoạn nghe mô tả mùa xuân: hoa + gió thông mát.", explainEn: "The listening describes spring: flowers + cool pine wind." },
      { passage: "Da Lat was built by the French as a hill station. Later, people from many regions came and settled. Today the city speaks many dialects but shares one love: misty mornings, flower gardens, and quiet hills.", qVi: "Đà Lạt được người Pháp xây như thế nào?", qEn: "How was Da Lat built by the French?", optsVi: ["Như một hill station trên núi", "Như một thành phố biển", "Như một kinh đô", "Như một khu công nghiệp"], optsEn: ["As a hill station on the mountains", "As a beach city", "As a capital", "As an industrial zone"], correct: "A", explainVi: "Đà Lạt hình thành như hill station nghỉ dưỡng trên núi.", explainEn: "Da Lat began as a hill station resort on the mountains." },
    ],
  },
  {
    slug: "buon-ma-thuot",
    level: "A2",
    vi: {
      name: "Buôn Ma Thuột — thành phố cà phê và cồng chiêng",
      short: "Đọc về BMT: capital of the Central Highlands với cà phê, nhà dài và bảo tàng chiêng.",
      info: "Buôn Ma Thuột là thành phố lớn nhất Tây Nguyên, thủ phủ cà phê và là nơi lưu giữ nhiều hiện vật văn hóa Tây Nguyên. Bảo tàng cồng chiêng và nhà dài truyền thống nằm ngay trong thành phố. Cà phê BMT đậm đà nhờ đất đỏ bazan và khí hậu cao nguyên.",
    },
    en: {
      name: "Buon Ma Thuot — city of coffee and gongs",
      short: "Read about BMT: capital of the Central Highlands, with coffee, long houses and a gong museum.",
      info: "Buon Ma Thuot is the biggest city of the Highlands, the coffee capital and a place keeping many cultural treasures. The gong museum and traditional long houses sit inside the city. BMT coffee is strong thanks to red basalt soil and highland climate.",
    },
    vocab: [
      { termEn: "capital", termVi: "thủ phủ, kinh đô", pos: "n.", defEn: "the main city of a region", exampleVi: "BMT là thủ phủ Tây Nguyên.", topic: "place" },
      { termEn: "coffee", termVi: "cà phê", pos: "n.", defEn: "a hot drink from roasted beans", exampleVi: "Cà phê BMT đậm đà.", topic: "food" },
      { termEn: "museum", termVi: "bảo tàng", pos: "n.", defEn: "a building keeping history objects", exampleVi: "Bảo tàng cồng chiêng.", topic: "place" },
      { termEn: "soil", termVi: "đất", pos: "n.", defEn: "the top layer of the earth", exampleVi: "Đất đỏ bazan màu mỡ.", topic: "nature" },
      { termEn: "strong", termVi: "đậm, mạnh", pos: "adj.", defEn: "having much power or taste", exampleVi: "Vị cà phê đậm.", topic: "food" },
      { termEn: "treasure", termVi: "của quý", pos: "n.", defEn: "a valuable object", exampleVi: "Hiện vật là của quý của buôn.", topic: "culture" },
    ],
    quizzes: [
      { qVi: "Buôn Ma Thuột được gọi là gì của Tây Nguyên?", qEn: "What is Buon Ma Thuot called of the Highlands?", optsVi: ["Thủ phủ cà phê và thành phố lớn nhất", "Thành phố biển", "Thủ đô hành chính", "Trung tâm công nghiệp"], optsEn: ["Coffee capital and biggest city", "A beach city", "The political capital", "An industrial hub"], correct: "A", explainVi: "BMT = thủ phủ cà phê, thành phố lớn nhất Tây Nguyên.", explainEn: "BMT = coffee capital, biggest Highland city." },
      { qVi: "Vì sao cà phê BMT đậm đà?", qEn: "Why is BMT coffee strong?", optsVi: ["Nhờ đất đỏ bazan và khí hậu cao nguyên", "Nhờ thêm sữa", "Nhờ rang lâu", "Nhờ máy hiện đại"], optsEn: ["Red basalt soil and highland climate", "Added milk", "Long roasting", "Modern machines"], correct: "A", explainVi: "Đất bazan + khí hậu cao nguyên tạo vị đậm đặc trưng.", explainEn: "Basalt soil + highland climate give the signature strong taste." },
      { qVi: "Từ 'museum' nghĩa là gì?", qEn: "What does 'museum' mean?", optsVi: ["Bảo tàng", "Nhà hàng", "Trường học", "Bệnh viện"], optsEn: ["A restaurant", "A school", "A museum", "A hospital"], correct: "C", explainVi: "Museum = bảo tàng — nơi giữ hiện vật lịch sử.", explainEn: "Museum = bảo tàng — keeper of history objects." },
      { listen: "Welcome to Buon Ma Thuot, the coffee capital! In the morning, the whole street smells of roasted coffee. Try our coffee with a little condensed milk — it is the local way.", qVi: "Cách uống cà phê địa phương ở BMT là gì?", qEn: "What is the local way to drink coffee in BMT?", optsVi: ["Uống với sữa đặc", "Uống đen không đường", "Uống với đá nhiều", "Uống với muối"], optsEn: ["With condensed milk", "Black without sugar", "With lots of ice", "With salt"], correct: "A", explainVi: "Cà phê sữa đặc là cách uống địa phương.", explainEn: "Coffee with condensed milk is the local way." },
      { listen: "Our city is young but our culture is old. In the gong museum, you can see old gongs more than two hundred years. Each gong has a name and a story from its village.", qVi: "Điều gì đặc biệt với mỗi chiếc chiêng trong bảo tàng?", qEn: "What is special about each gong in the museum?", optsVi: ["Mỗi chiêng có tên và chuyện từ buôn của nó", "Mỗi chiêng một màu", "Mỗi chiêng rất nhẹ", "Mỗi chiêng mới làm"], optsEn: ["Each gong has a name and story from its village", "Each gong a colour", "Each gong very light", "Each gong newly made"], correct: "A", explainVi: "Chiêng có tên và câu chuyện riêng từ buôn gốc.", explainEn: "Each gong carries a name and story from its home village." },
      { passage: "Buon Ma Thuot grew quickly, but the city still keeps its old villages inside. In the evening, gong sounds from the museum yard mix with traffic sounds. Old and new live together here, like two friends walking side by side.", qVi: "Theo đoạn văn, âm thanh BMT buổi tối như thế nào?", qEn: "According to the passage, what is BMT's evening sound like?", optsVi: ["Chiêng hòa với tiếng xe — cũ và mới cùng sống", "Im lặng hoàn toàn", "Chỉ tiếng xe", "Chỉ tiếng chiêng"], optsEn: ["Gongs mixing with traffic — old and new living together", "Completely silent", "Only traffic", "Only gongs"], correct: "A", explainVi: "BMT buổi tối: tiếng chiêng + tiếng xe = cũ mới giao hòa.", explainEn: "Evening BMT: gongs + traffic = old and new in harmony." },
    ],
  },
  {
    slug: "nha-tho-da-da-lat",
    level: "A2",
    vi: {
      name: "Nhà thờ đá Đà Lạt — trái tim phố núi",
      short: "Đọc về Nhà thờ đá — công trình pháp cổ giữa quảng trường Đà Lạt, nơi phố núi hội tụ.",
      info: "Nhà thờ đá Đà Lạt được xây bằng đá granite từ đầu thế kỷ 20, giữa quảng trường thành phố. Mặt tiền hai tháp chuông và tường đá dày cho cảm giác vững bền qua thời gian. Buổi tối, quảng trường quanh nhà thờ đông người: trẻ em trượt patin, người lớn cà phê, và phố núi lên đèn.",
    },
    en: {
      name: "Da Lat stone church — the heart of the hill city",
      short: "Read about the stone church, an old French building on Da Lat's square where the hill city gathers.",
      info: "Da Lat stone church was built with granite in the early twentieth century, in the middle of the city square. Its two bell towers and thick stone walls feel strong through time. At night, the square around the church is busy: children skate, adults drink coffee, and the hill city lights up.",
    },
    vocab: [
      { termEn: "church", termVi: "nhà thờ", pos: "n.", defEn: "a building for Christian worship", exampleVi: "Nhà thờ đá giữa quảng trường.", topic: "place" },
      { termEn: "stone", termVi: "đá", pos: "n.", defEn: "hard rock material", exampleVi: "Tường xây bằng đá granite.", topic: "house" },
      { termEn: "square", termVi: "quảng trường", pos: "n.", defEn: "a wide open public area", exampleVi: "Quảng trường đông người buổi tối.", topic: "place" },
      { termEn: "bell tower", termVi: "tháp chuông", pos: "n.", defEn: "a tower holding bells", exampleVi: "Hai tháp chuông nhà thờ.", topic: "house" },
      { termEn: "gather", termVi: "hội tụ, sum họp", pos: "v.", defEn: "to come together", exampleVi: "Phố núi hội tụ quanh nhà thờ.", topic: "culture" },
      { termEn: "light up", termVi: "lên đèn", pos: "v.", defEn: "to start shining with light", exampleVi: "Phố núi lên đèn buổi tối.", topic: "place" },
    ],
    quizzes: [
      { qVi: "Nhà thờ đá Đà Lạt được xây bằng vật liệu gì?", qEn: "What material is the Da Lat stone church built with?", optsVi: ["Gạch nung", "Đá granite", "Gỗ", "Bê tông"], optsEn: ["Burnt brick", "Granite stone", "Wood", "Concrete"], correct: "B", explainVi: "Tường đá granite dày — đặc trưng công trình pháp cổ Đà Lạt.", explainEn: "Thick granite walls — signature of Da Lat's old French buildings." },
      { qVi: "Buổi tối quanh nhà thờ thường có gì?", qEn: "What usually happens around the church at night?", optsVi: ["Quảng trường đông: trượt patin, cà phê, lên đèn", "Vắng người", "Chỉ bán hàng ăn", "Chỉ ca nhạc"], optsEn: ["Busy square: skating, coffee, lights", "Empty", "Only food stalls", "Only music shows"], correct: "A", explainVi: "Quảng trường nhà thờ = trái tim sinh hoạt phố núi buổi tối.", explainEn: "The church square = the hill city's evening heart." },
      { qVi: "Cụm 'light up' nghĩa là gì?", qEn: "What does 'light up' mean?", optsVi: ["Tắt đèn", "Lên đèn, sáng lên", "Nhắm mắt", "Mất điện"], optsEn: ["To turn off lights", "To start shining with light", "To close eyes", "To lose power"], correct: "B", explainVi: "Light up = lên đèn/sáng lên; phố núi light up về đêm.", explainEn: "Light up = lên đèn/sáng; the hill city lights up at night." },
      { listen: "Look at the two bell towers. They were built more than one hundred years ago. Every Sunday morning, the bells ring and the whole square hears them, even the coffee shops near the market.", qVi: "Tiếng chuông nhà thờ vang vào lúc nào?", qEn: "When do the church bells ring?", optsVi: ["Mỗi buổi sáng Chủ nhật", "Mỗi tối thứ bảy", "Chỉ dịp lễ lớn", "Mỗi chiều thứ hai"], optsEn: ["Every Sunday morning", "Every Saturday night", "Only big holidays", "Every Monday afternoon"], correct: "A", explainVi: "Sáng Chủ nhật: chuông vang cả quảng trường.", explainEn: "Sunday morning: bells ring across the square." },
      { listen: "In the evening, families come to the square. Children ride scooters slowly, couples walk hand in hand, and old men play chess under the trees. The church watches all like a kind friend.", qVi: "Không khí quảng trường buổi tối ra sao?", qEn: "What is the evening square atmosphere like?", optsVi: ["Gòai, gia đình, người già chơi cờ", "Vắng tanh", "Chỉ khách du lịch", "Ồn ào xe cộ"], optsEn: ["Warm, families, elders playing chess", "Deserted", "Only tourists", "Loud traffic"], correct: "A", explainVi: "Buổi tối quảng trường ấm áp: trẻ, couples, chess under trees.", explainEn: "Evening square is warm: kids, couples, chess under trees." },
      { passage: "The stone church is not only a religious building. For Da Lat people, it is a meeting point: 'see you at the church' means 'meet in the city heart'. Letters of love are sometimes tied to its old gate, and nobody removes them.", qVi: "Với người Đà Lạt, nhà thờ đá còn là gì?", qEn: "For Da Lat people, what else is the stone church?", optsVi: ["Điểm gặp gỡ: trái tim thành phố", "Chỉ nơi thờ tự", "Chỉ điểm chụp hình", "Chỉ bảo tàng"], optsEn: ["A meeting point: the city heart", "Only a religious place", "Only a photo spot", "Only a museum"], correct: "A", explainVi: "'Hẹn ở nhà thờ' = hẹn ở trái tim phố; nơi gửi gắm tình cảm.", explainEn: "'See you at the church' = meet at the city heart; a place of feelings." },
    ],
  },
  {
    slug: "nghe-thuat-det-tho-cam-tay-nguyen",
    level: "B1",
    vi: {
      name: "Dệt thổ cẩm Tây Nguyên — sợi vải và câu chuyện",
      short: "Nghe và đọc về nghề dệt thổ cẩm: mỗi đường sợi là một câu chuyện của buôn làng.",
      info: "Nghề dệt thổ cẩm của các đồng bào Tây Nguyên được truyền từ đời này sang đời khác. Sợi vải dệt từ tơ tằm, bông và màu tự nhiên từ cây, lá. Họa tiết vải kể về rừng, sông, nhà Rông và ước vọng. Ngày nay, làng nghề kết hợp du lịch: du khách được体验 dệt và mua trực tiếp từ nghệ nhân.",
    },
    en: {
      name: "Highlands brocade weaving — threads and stories",
      short: "Listen and read about brocade weaving: every thread carries a village story.",
      info: "Brocade weaving of the Highlands people is passed from one generation to the next. Cloth is woven from silk, cotton and natural dyes from plants and leaves. Fabric patterns tell about forests, rivers, Rong houses and hopes. Today villages combine weaving with tourism: visitors can try weaving and buy directly from artisans.",
    },
    vocab: [
      { termEn: "weave", termVi: "dệt", pos: "v.", defEn: "to make cloth by crossing threads", exampleVi: "Nghệ nhân dệt vải mỗi ngày.", topic: "art" },
      { termEn: "thread", termVi: "sợi chỉ", pos: "n.", defEn: "a thin string used for cloth", exampleVi: "Mỗi sợi chỉ một màu.", topic: "art" },
      { termEn: "pattern", termVi: "họa tiết", pos: "n.", defEn: "a repeated design", exampleVi: "Họa tiết kể chuyện rừng.", topic: "art" },
      { termEn: "dye", termVi: "thuốc nhuộm, nhuộm", pos: "v./n.", defEn: "colour cloth with plant juice", exampleVi: "Nhuộm màu từ lá cây.", topic: "art" },
      { termEn: "silk", termVi: "tơ tằm", pos: "n.", defEn: "soft thread from silkworms", exampleVi: "Vải tơ tằm mềm mịn.", topic: "art" },
      { termEn: "craft", termVi: "nghề thủ công", pos: "n.", defEn: "a skill made by hand", exampleVi: "Nghề dệt là craft của buôn.", topic: "art" },
    ],
    quizzes: [
      { qVi: "Màu nhuộm truyền thống lấy từ đâu?", qEn: "Where do traditional dyes come from?", optsVi: ["Cây, lá tự nhiên", "Hóa học nhập khẩu", "Pin", "Than đá"], optsEn: ["Natural plants and leaves", "Imported chemicals", "Batteries", "Coal"], correct: "A", explainVi: "Màu tự nhiên từ cây lá — bền và thân thiện.", explainEn: "Natural dyes from plants and leaves — durable and friendly." },
      { qVi: "Họa tiết thổ cẩm kể về điều gì?", qEn: "What do brocade patterns tell about?", optsVi: ["Rừng, sông, nhà Rông, ước vọng", "Chỉ về hoa", "Chỉ về thời tiết", "Không kể gì"], optsEn: ["Forests, rivers, Rong houses, hopes", "Only flowers", "Only weather", "Nothing"], correct: "A", explainVi: "Mỗi họa tiết là câu chuyện thiên nhiên và ước vọng buôn làng.", explainEn: "Each pattern is a story of nature and village hopes." },
      { qVi: "Từ 'craft' nghĩa là gì?", qEn: "What does 'craft' mean?", optsVi: ["Nghề thủ công", "Kiến trúc", "Âm nhạc", "Nông nghiệp"], optsEn: ["A craft, handmade skill", "Architecture", "Music", "Farming"], correct: "A", explainVi: "Craft = nghề thủ công; weaving là craft của đồng bào Tây Nguyên.", explainEn: "Craft = handmade skill; weaving is a Highland craft." },
      { listen: "This cloth takes one month to weave. The young woman weaving it is learning from her grandmother. Every pattern her grandmother taught has a name, and each name is a story from the forest.", qVi: "Người dệt học nghề từ ai và mất bao lâu cho một tấm vải?", qEn: "Who teaches the weaver and how long does one cloth take?", optsVi: ["Học từ bà; khoảng một tháng", "Học từ bạn; một tuần", "Tự học; một năm", "Học trên mạng; một ngày"], optsEn: ["From her grandmother; about one month", "From a friend; one week", "Self-taught; one year", "Online; one day"], correct: "A", explainVi: "Truyền nghề qua bà cháu; một tấm vải ~một tháng.", explainEn: "Skills pass grandmother to granddaughter; one cloth takes about a month." },
      { listen: "Visitors can sit at the loom and try weaving. The first lines are always crooked, the artisan smiles. Slow hands, she says, become beautiful cloth after many years of love.", qVi: "Điều gì xảy ra với người thử dệt lần đầu?", qEn: "What happens to first-time weaving visitors?", optsVi: ["Sợi đầu luôn vụng, nghệ nhân mỉm cười động viên", "Dệt ngay đẹp", "Bị cấm dệt", "Phải trả tiền cao"], optsEn: ["First lines are crooked; the artisan smiles kindly", "They weave beautifully right away", "Weaving is forbidden", "They pay a high fee"], correct: "A", explainVi: "Học dệt chậm rãi: vụng trước, đẹp sau — nghệ nhân dịu dàng.", explainEn: "Weaving learning is slow: crooked first, beautiful later — gentle artisans." },
      { passage: "In some Highlands villages, weaving is school. Children learn to count threads before they learn letters of books. Elders say a weaver who remembers all patterns remembers the whole history of the village, because the cloth is a library without paper.", qVi: "Theo đoạn văn, vì sao vải thổ cẩm được ví như thư viện?", qEn: "Why is brocade cloth called a library?", optsVi: ["Vì họa tiết lưu giữ lịch sử buôn làng", "Vì vải rất dày", "Vì màu sắc đẹp", "Vì giá cao"], optsEn: ["Because patterns keep the village history", "Because cloth is thick", "Because colours are nice", "Because it is expensive"], correct: "A", explainVi: "Vải = thư viện không giấy: họa tiết lưu lịch sử.", explainEn: "Cloth = a paperless library: patterns keep history." },
    ],
  },
];

// 2 bài hiện có: bổ sung 2 câu nghe-hiểu vào bộ quiz đang có.
const EXTRA_LISTENING = [
  {
    slug: "khong-gian-cong-chieng-tay-nguyen",
    items: [
      { listen: "Welcome to the gong space. Here, gongs of many sizes hang in a row. When we strike them together, the sound is like a conversation between people and the forest.", qVi: "Âm thanh chiêng được so sánh với gì?", qEn: "What is the gong sound compared to?", optsVi: ["Cuộc trò chuyện giữa người và rừng", "Tiếng sóng biển", "Tiếng gió lao", "Tiếng chim hót"], optsEn: ["A conversation between people and the forest", "Sea waves", "Wind on crops", "Bird song"], correct: "A", explainVi: "Chiêng như 'conversation' người – rừng.", explainEn: "Gongs are like a conversation between people and forest." },
      { listen: "Please turn off your phone before entering. Listen to the gongs first, then ask questions. Our guide will share the story of each gong family.", qVi: "Khách nên làm gì trước khi đặt câu hỏi?", qEn: "What should visitors do before asking questions?", optsVi: ["Tắt điện thoại, nghe chiêng trước", "Chụp hình trước", "Gọi về buôn", "Uống trà"], optsEn: ["Turn off the phone and listen first", "Take photos first", "Call the village", "Drink tea"], correct: "A", explainVi: "Quy tắc không gian chiêng: tôn trọng thinh lặng và âm thanh.", explainEn: "Gong space rules: respect silence and sound first." },
    ],
  },
  {
    slug: "nha-dai-truyen-thong-e-de",
    items: [
      { listen: "This long house belongs to one big family. The middle part is the shared space: the hearth, the bamboo walls, and the place where guests sleep when they visit.", qVi: "Phần giữa nhà dài Ê Đê dùng để làm gì?", qEn: "What is the middle part of the Ede long house used for?", optsVi: ["Không gian chung: bếp, tiếp khách", "Chuồng gia súc", "Kho粮食", "Phòng ngủ riêng"], optsEn: ["Shared space: hearth and guests", "Animal pen", "Granary", "Private bedroom"], correct: "A", explainVi: "Giữa nhà = không gian chung của nhà dài.", explainEn: "The middle = the long house's shared space." },
      { listen: "The carved door of the long house faces east. Every morning the sun touches the carvings, and the family says the house is waking up with them.", qVi: "Cửa nhà dài quay hướng nào và vì sao?", qEn: "Which way does the long house door face and why?", optsVi: ["Hướng đông — mặt trời chạm hoa văn, nhà 'thức cùng gia đình'", "Hướng tây", "Hướng bắc", "Hướng nam"], optsEn: ["East — sunrise touches carvings, the house wakes with the family", "West", "North", "South"], correct: "A", explainVi: "Hướng đông: nắng sớm chạm hoa văn — hình ảnh nên thơ của nhà dài.", explainEn: "East: morning sun on carvings — a poetic long-house image." },
    ],
  },
];

async function upsertLesson(data, placeId) {
  const existing = await prisma.lesson.findUnique({ where: { slug: data.slug } });
  const lesson = existing
    ? await prisma.lesson.update({ where: { id: existing.id }, data: { relatedEntityType: "place", relatedEntityId: placeId, level: data.level, minutes: 15, status: "published" } })
    : await prisma.lesson.create({ data: { slug: data.slug, relatedEntityType: "place", relatedEntityId: placeId, level: data.level, minutes: 15, status: "published" } });

  const fields = [
    ["name", data.vi.name, data.en.name],
    ["short", data.vi.short, data.en.short],
    ["info", data.vi.info, data.en.info],
  ];
  for (const [field, viVal, enVal] of fields) {
    for (const [locale, value] of [["vi", viVal], ["en", enVal]]) {
      await prisma.translation.upsert({
        where: { entityType_entityId_locale_field: { entityType: "lesson", entityId: lesson.id, locale, field } },
        create: { entityType: "lesson", entityId: lesson.id, locale, field, value },
        update: { value },
      });
    }
  }

  await prisma.vocabItem.deleteMany({ where: { lessonId: lesson.id } });
  await prisma.quizQuestion.deleteMany({ where: { lessonId: lesson.id } });
  await prisma.vocabItem.createMany({
    data: data.vocab.map((v) => ({
      lessonId: lesson.id,
      termEn: v.termEn,
      termVi: v.termVi,
      pos: v.pos,
      defEn: v.defEn,
      exampleVi: v.exampleVi,
      topic: v.topic,
    })),
  });
  await prisma.quizQuestion.createMany({
    data: data.quizzes.map((q, i) => ({
      lessonId: lesson.id,
      q: q.qVi,
      qEn: q.qEn,
      opts: q.optsVi,
      optsEn: q.optsEn,
      correct: q.correct,
      explain: q.explainVi,
      explainEn: q.explainEn,
      qtype: q.listen ? "listening" : q.passage ? "reading" : "mcq",
      track: q.listen ? `lesson-audio/${data.slug}/q${i + 1}.opus` : null,
      passage: q.listen ? q.listen : q.passage ?? null,
      topic: q.topic ?? "mixed",
      status: "published",
    })),
  });
  return lesson.id;
}

const places = await prisma.place.findMany({ where: { status: "published" }, select: { id: true, slug: true } });
const placeIdBySlug = Object.fromEntries(places.map((p) => [p.slug, p.id]));

// Bài học cũ của place 21 dùng slug khác slug Place → đổi về trùng slug để trang di sản nối được bài.
const oldLesson = await prisma.lesson.findUnique({ where: { slug: "khong-gian-van-hoa-cong-chieng-tay-nguyen" } });
if (oldLesson) {
  await prisma.lesson.update({ where: { id: oldLesson.id }, data: { slug: "khong-gian-cong-chieng-tay-nguyen" } });
  console.log("✓ đổi slug bài học cũ → khong-gian-cong-chieng-tay-nguyen");
}

let count = 0;
for (const data of LESSONS) {
  if (!placeIdBySlug[data.slug]) {
    console.warn(`bỏ qua ${data.slug}: không có Place published`);
    continue;
  }
  const id = await upsertLesson(data, placeIdBySlug[data.slug]);
  count += 1;
  console.log(`✓ ${data.slug} (lesson #${id}, ${data.quizzes.length} câu hỏi)`);
}
for (const extra of EXTRA_LISTENING) {
  const lesson = await prisma.lesson.findFirst({
    where: { OR: [{ slug: extra.slug }, { relatedEntityId: placeIdBySlug[extra.slug] ?? -1 }] },
    include: { _count: { select: { quizzes: true } } },
  });
  if (!lesson) {
    console.warn(`bỏ qua bonus ${extra.slug}: lesson chưa tồn tại`);
    continue;
  }
  const base = lesson._count.quizzes;
  await prisma.quizQuestion.createMany({
    data: extra.items.map((q, i) => ({
      lessonId: lesson.id,
      q: q.qVi,
      qEn: q.qEn,
      opts: q.optsVi,
      optsEn: q.optsEn,
      correct: q.correct,
      explain: q.explainVi,
      explainEn: q.explainEn,
      qtype: "listening",
      track: `lesson-audio/${extra.slug}/x${base + i + 1}.opus`,
      passage: q.listen,
      topic: "listening",
      status: "published",
    })),
  });
  count += 1;
  console.log(`+ ${extra.slug} (+${extra.items.length} câu nghe-hiểu)`);
}
console.log(`Hoàn tất: ${count} bài học.`);
await prisma.$disconnect();