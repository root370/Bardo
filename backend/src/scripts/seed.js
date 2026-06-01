import mongoose from 'mongoose';
import dotenv from 'dotenv';
import SacredSite from '../models/SacredSite.js';

// 从原始数据文件导入（需要转换为 JSON）
const SACRED_SITES_DATA = [
  {
    id: "lhasa",
    coordinates: [29.6500, 91.1000],
    name: {
      tibetan: "ལྷ་ས།",
      chinese: "拉萨",
      english: "Lhasa",
    },
    subtitle: "诸神之地 · 天界之轴",
    altitude: "3,656 m",
    coordinates_display: "29°39′N  91°06′E",
    myth: "拉萨不是世俗意义上的城市——它是观世音菩萨净土在物质层面的结晶显现。布达拉宫如同须弥山的几何回响，其十三层红白相间的建筑编码着宇宙等级：凡间之上堆叠的十三重天界。\n\n大昭寺位于八廓街的中心，是真正的世界之脐——西藏精神地理从此向外辐射的原点。由松赞干布于7世纪建造，它的朝向不是拉萨，而是长安和加德满都，用石头和黄金封印外交与佛法的联盟。",
    art: "卫藏画派于15世纪在昂仁寺编纂成典，其特征是宁静、大眼的人物形象置于青金石蓝的天空背景。背景密布珊瑚、孔雀石和蓝铜矿颜料——这些材料的来源勾勒出一条从阿富汗到云南的古代贸易网络。\n\n新门日（sMan bris gsar pa）风格精炼了比例规范：头身比遵循源自印度论典的严格8单位系统。面部特征用单毛笔以点彩技法绘制——每平方厘米多达100笔。",
    ritual: "八廓转经是拉萨最核心的仪轨实践。朝圣者顺时针绕大昭寺行走，转动转经筒，每转一圈内含的咒语就乘以其缠绕的圈数——数百万遍嗡嘛呢叭咪吽散布到大气连续体中。",
    energy: "海拔3656米，大气氧气为海平面的68%。身体的代谢基线在抵达后72小时内发生转变。糌粑（炒青稞粉）是主食，酥油茶提供高热量和防止高原反应。",
    timeline: [
      "公元7世纪 — 松赞干布建立吐蕃王朝，定都拉萨",
      "641年 — 文成公主入藏，带来释迦牟尼12岁等身像",
      "1645年 — 五世达赖喇嘛开始修建布达拉宫",
      "1959年 — 十四世达赖喇嘛流亡印度"
    ],
    cinema: [],
    artifacts: []
  },
  {
    id: "kailash",
    coordinates: [31.0688, 81.3119],
    name: {
      tibetan: "གངས་རིན་པོ་ཆེ།",
      chinese: "冈仁波齐",
      english: "Mount Kailash",
    },
    subtitle: "世界之轴 · 四河之源",
    altitude: "6,638 m",
    coordinates_display: "31°04′N  81°19′E",
    myth: "冈仁波齐不是一座山——它是宇宙的几何中心，须弥山在地球表面的物理投影。四条亚洲大河从其根部流出：印度河、萨特累季河、雅鲁藏布江（布拉马普特拉河）和恒河的支流。\n\n在印度教中，这里是湿婆的居所；在佛教中，是胜乐金刚的坛城；在苯教中，是开天辟地的原点。三种宇宙观在此重叠，将这座山变成了一个多维度的神圣节点。",
    art: "冈仁波齐的艺术表现集中在转山路线的唐卡绘画中。山峰被描绘为金字塔形的曼荼罗，四面对应四方佛和四大元素。",
    ritual: "转山（སྐོར་ར།）是最重要的朝圣仪式。外圈52公里，需要1-3天完成。内圈需要特殊许可。磕长头转山需要15-20天，身体成为测量杆，通过反复的自我湮灭与复活来测绘神圣空间。",
    energy: "海拔6638米，空气稀薄。转山路线海拔在4600-5630米之间。卓玛拉山口（5630米）是最高点，许多朝圣者在此留下衣物作为供养，象征脱去旧我。",
    timeline: [
      "公元前1000年 — 苯教将冈仁波齐确立为神山",
      "公元8世纪 — 莲花生大师在此修行",
      "1715年 — 蒙古喇嘛首次完整记录转山路线",
      "1985年 — 中国政府重新开放朝圣路线"
    ],
    cinema: [
      { title: "冈仁波齐", year: "2015", type: "documentary", note: "张杨导演的纪录片，跟随11位藏民从四川磕长头到冈仁波齐的2500公里朝圣之旅。" }
    ],
    artifacts: []
  },
  {
    id: "samye",
    coordinates: [29.3167, 91.7833],
    name: {
      tibetan: "བསམ་ཡས།",
      chinese: "桑耶寺",
      english: "Samye Monastery",
    },
    subtitle: "不可思议 · 宇宙模型",
    altitude: "3,580 m",
    coordinates_display: "29°19′N  91°47′E",
    myth: "桑耶寺是西藏第一座佛教寺院，由莲花生大师于8世纪建立。其建筑布局是一个三维曼荼罗：中央的乌策殿代表须弥山，四周的殿堂代表四大洲和八小洲，外围的围墙象征铁围山。\n\n这不仅是一座寺院，而是整个佛教宇宙观的物理模型——一个可以行走其中的坛城。",
    art: "桑耶寺的壁画融合了印度、尼泊尔和汉地风格，记录了公元792年的'桑耶大辩论'——印度渐悟派与汉地顿悟派的佛学论战。壁画中的人物表情生动，展现了思想交锋的激烈。",
    ritual: "桑耶寺的主要仪轨是'桑耶曲巴'（bsam yas chos 'khor）——围绕整个寺院建筑群的转经。朝圣者按照宇宙模型的布局行走，象征性地完成了对整个宇宙的礼敬。",
    energy: "海拔3580米，位于雅鲁藏布江北岸。寺院周围是沙丘和柳树林，形成独特的河谷微气候。青稞酒和酥油茶是主要饮品。",
    timeline: [
      "762年 — 赤松德赞王邀请莲花生大师入藏",
      "779年 — 桑耶寺建成，西藏第一座佛教寺院",
      "792年 — 桑耶大辩论，决定西藏佛教的发展方向",
      "1966-1976年 — 文革期间遭到严重破坏",
      "1980年代 — 开始修复工程"
    ],
    cinema: [
      { title: "米拉日巴四重奏", year: "2008", type: "documentary", note: "第二集完全在桑耶寺拍摄。" },
      { title: "桑耶：不可思议", year: "2016", type: "documentary", note: "建筑调查影片。对乌策殿的细节拍摄极为珍贵。" }
    ],
    artifacts: []
  },
  {
    id: "tashilhunpo",
    coordinates: [29.2667, 88.8667],
    name: {
      tibetan: "བཀྲ་ཤིས་ལྷུན་པོ།",
      chinese: "扎什伦布寺",
      english: "Tashilhunpo Monastery",
    },
    subtitle: "吉祥须弥 · 班禅驻锡",
    altitude: "3,840 m",
    coordinates_display: "29°16′N  88°52′E",
    myth: "扎什伦布寺是历代班禅喇嘛的驻锡地，由一世达赖喇嘛根敦珠巴于1447年创建。寺名意为'吉祥的须弥山'，象征着佛教宇宙观的中心。\n\n寺内供奉着世界上最大的镀金铜佛像——26米高的强巴佛（弥勒佛），象征着未来佛的降临。",
    art: "扎什伦布寺的唐卡收藏极为丰富，尤其是描绘历代班禅喇嘛的肖像唐卡。这些唐卡采用'新门日'风格，人物面部细节精致，背景装饰华丽。",
    ritual: "扎什伦布寺的主要仪轨是'展佛节'——每年藏历五月十五日，寺院会展出巨幅唐卡，覆盖整个山坡。朝圣者从远处即可看到，这是视觉与信仰的壮观结合。",
    energy: "海拔3840米，位于日喀则市区。气候干燥，日照充足。青稞、酥油茶和风干牦牛肉是主要食物。",
    timeline: [
      "1447年 — 一世达赖喇嘛根敦珠巴创建扎什伦布寺",
      "1600年 — 四世班禅喇嘛确立为扎什伦布寺住持",
      "1914年 — 九世班禅喇嘛扩建寺院",
      "1989年 — 十世班禅喇嘛圆寂于扎什伦布寺",
      "1995年 — 十一世班禅喇嘛坐床争议"
    ],
    cinema: [
      { title: "寻找班禅", year: "2014", type: "documentary", note: "片段式。由从西藏偷运出的镜头制作。寺院的空虚自己在说话。" },
      { title: "酥油灯", year: "2013", director: "胡伟", type: "experimental", note: "13分钟短片。一位摄影师在唐卡背景前架设相机，为一队藏人拍照。背景在变化；人们没有。" }
    ],
    artifacts: []
  }
];

dotenv.config();

const seedDatabase = async () => {
  try {
    // 连接数据库
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // 清空现有数据
    await SacredSite.deleteMany({});
    console.log('Existing data cleared');

    // 插入新数据
    const sites = await SacredSite.insertMany(SACRED_SITES_DATA);
    console.log(`${sites.length} sacred sites inserted successfully`);

    console.log('\n✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
