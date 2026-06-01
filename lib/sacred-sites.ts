import { SacredSite } from "./types";

export const SACRED_SITES: SacredSite[] = [
  // ─── 01. LHASA ──────────────────────────────────────────────────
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
    myth: {
      sacred_title: "གང་གི་རི་མཆོག",
      archetype: "宇宙之轴 / 净土",
      body: `拉萨不是世俗意义上的城市，它是观世音菩萨净土在物质层面的结晶显现。布达拉宫如同须弥山的几何回响，其十三层红白相间的建筑编码着宇宙等级：凡间之上堆叠的十三重天界。

大昭寺位于八廓街的中心，是真正的世界之脐，西藏精神地理从此向外辐射的原点。由松赞干布于7世纪建造，它的朝向不是拉萨，而是长安和加德满都，用石头和黄金封印外交与佛法的联盟。`,
      mountain: "格培乌孜峰（dge 'phel dbu rtse），从哲蚌寺可见的守护峰",
      mantra: "ཨོཾ་མ་ཎི་པདྨེ་ཧཱུྃ",
    },
    art: {
      school: "卫藏画派（门日）/ 新门日",
      period: "15世纪至今",
      techniques: ["矿物颜料于胶布", "24k金线描", "肉色微点画法"],
      motifs: ["莲花宝座", "虹光身光", "护法神（怖畏相）", "供养天女"],
      body: `卫藏画派于15世纪在昂仁寺编纂成典，其特征是宁静、大眼的人物形象置于青金石蓝的天空背景。背景密布珊瑚、孔雀石和蓝铜矿颜料，这些材料的来源勾勒出一条从阿富汗到云南的古代贸易网络。

新门日（sMan bris gsar pa）风格精炼了比例规范：头身比遵循源自印度论典的严格8单位系统。面部特征用单毛笔以点彩技法绘制，每平方厘米多达100笔。`,
    },
    ritual: {
      primary_ritual: "八廓转经 · བར་སྐོར།",
      duration: "1圈 ≈ 800米 · 黎明至黄昏",
      steps: [
        { step: 1, title: "净化门槛", description: "在大昭寺入口脱鞋。朝圣者从世俗空间跨入神圣空间。在此门槛点燃的酥油灯象征着将自己的障蔽作为觉醒的燃料供养。" },
        { step: 2, title: "顺时针运动", description: "所有转经都遵循太阳的路径，面向崇敬对象时顺时针转。逆时针运动属于苯教修行，这是仍然萦绕在这片土地仪轨地理中的前佛教底层。" },
        { step: 3, title: "磕头站点", description: "在四个方位圣殿各处进行全身大礼拜。身体成为测量杆，通过反复的自我湮灭与复活来测绘神圣空间。" },
        { step: 4, title: "咒语累积", description: "八廓街沿途的转经筒用右手转动。每转一圈，内含的咒语就乘以其缠绕的圈数，数百万遍嗡嘛呢叭咪吽散布到大气连续体中。" },
        { step: 5, title: "供养消融", description: "每圈完成时将糌粑（炒青稞粉）撒向空中。面粉代表坚固自我消融入本初自性的空性天空。" },
      ],
      mantra: "ཨོཾ་མ་ཎི་པདྨེ་ཧཱུྃ — 莲花中的宝珠",
      offering: "酥油灯 · 哈达丝巾 · 糌粑 · 香烟",
    },
    energy: {
      altitude_note: "海拔3656米，大气氧气为海平面的68%。身体的代谢基线在抵达后72小时内发生转变。",
      staple: "糌粑（rtsam pa），炒青稞粉",
      items: [
        { name: { tibetan: "རྩམ་པ།", chinese: "糌粑", english: "Tsampa" }, purpose: "主要热量基础", property: "高血糖指数；预先烘烤以快速释放高原能量" },
        { name: { tibetan: "བོད་ཇ།", chinese: "酥油茶", english: "Butter Tea" }, purpose: "体温调节与热量密度", property: "牦牛酥油乳化于普洱茶中；每碗250-350千卡；抗高原反应特性尚有争议" },
        { name: { tibetan: "གཡག་ཤ།", chinese: "风干牦牛肉", english: "Dried Yak Meat" }, purpose: "蛋白质与铁补充", property: "在4000米以上风干，自然冷冻干燥抑制细菌生长而无需盐饱和" },
        { name: { tibetan: "ཆང་།", chinese: "青稞酒", english: "Chang (Barley Beer)" }, purpose: "社交仪式与轻度血管扩张", property: "3-5%酒精度发酵青稞；在仪式上饮用；高海拔轻度循环刺激剂" },
      ],
    },
    timeline: [
      { year: "127", era: "BCE", event: "聂赤赞普从天而降成为西藏第一位国王，据王室编年史记载", significance: "primary" },
      { year: "618", era: "CE", event: "松赞干布统一西藏，建拉萨为都城，开始建造大昭寺", significance: "primary" },
      { year: "641", era: "CE", event: "文成公主从唐朝抵达，带来觉沃释迦牟尼像，西藏最神圣的物品", significance: "primary" },
      { year: "779", era: "CE", event: "桑耶寺落成，西藏土地上第一座佛教寺院", significance: "secondary" },
      { year: "1409", era: "CE", event: "宗喀巴创建甘丹寺；设立大祈愿法会（传召大法会）", significance: "primary" },
      { year: "1642", era: "CE", event: "五世达赖喇嘛掌握世俗权力；格鲁派霸权确立", significance: "primary" },
      { year: "1645", era: "CE", event: "布达拉宫在红山（玛布日）开始建造", significance: "primary" },
      { year: "1959", era: "CE", event: "十四世达赖喇嘛逃往达兰萨拉。拉萨进入漫长的沉默。", significance: "primary" },
    ],
    cinema: [
      { title: "轮回", year: "2001", director: "潘·纳林", type: "fiction", note: "一位僧人的誓言危机，背景是喜马拉雅的寂静。在拉达克和斯皮提实地拍摄。" },
      { title: "达赖的一生", year: "1997", director: "马丁·斯科塞斯", type: "fiction", note: "菲利普·格拉斯配乐；藏族演员；唯一一部以视觉克制处理政治压迫的好莱坞电影。" },
      { title: "风马", year: "1998", director: "保罗·瓦格纳", type: "fiction", note: "第一部在西藏境内秘密拍摄的剧情长片。既是叙事，也是消失的记录。" },
      { title: "西藏之歌", year: "2009", director: "阿旺曲培", type: "documentary", note: "民族音乐学家作为档案员。民歌作为正在消失的文化语法的记忆库。" },
    ],
    artifacts: [
      {
        id: "lhasa-dossier-01",
        code: "LSA-001",
        name: { tibetan: "བར་དོ་ཐོས་གྲོལ།", chinese: "拉萨神圣地形勘探档案", english: "Lhasa Sacred Topology Dossier" },
        tagline: "拉萨精神地图学完整档案",
        description: "精选档案包括手绘神圣地形图、大昭寺朝圣路线图，以及观世音菩萨净土复制唐卡，印于无酸藏纸上。",
        type: "artifact",
      },
      {
        id: "lhasa-expedition-01",
        code: "EXP-LSA",
        name: { tibetan: "གནས་སྐོར།", chinese: "拉萨朝圣勘探", english: "Lhasa Pilgrimage Expedition" },
        tagline: "七日因缘校准之旅",
        description: "小团队勘探，黎明时分沿八廓转经路线行进，可进入受限的寺院档案室，并接受酥油灯供养技法的私人指导。",
        type: "expedition",
      },
    ],
  },

  // ─── 02. MOUNT KAILASH ──────────────────────────────────────────
  {
    id: "kailash",
    coordinates: [31.0667, 81.3125],
    name: {
      tibetan: "གངས་རིན་པོ་ཆེ།",
      chinese: "冈仁波齐",
      english: "Mt. Kailash",
    },
    subtitle: "珍贵雪山 · 四大信仰的世界之轴",
    altitude: "6,638 m",
    coordinates_display: "31°04′N  81°18′E",
    myth: {
      sacred_title: "དབང་ལྡན་གངས་རིན་པོ་ཆེ།",
      archetype: "世界之轴 / 宇宙支柱",
      body: `冈仁波齐是宇宙旋转的静止点。四条大河发源于其峰顶100公里范围内：印度河、雅鲁藏布江、卡纳利河和萨特累季河，从信德河谷到孟加拉灌溉文明的动脉。这一水文事实在神圣地理中被编码为宇宙金刚的四面。

对藏传佛教徒而言，冈仁波齐是胜乐金刚（Cakrasaṃvara）及其明妃金刚亥母的坛城宫殿，方便与智慧结合的结晶，凝固于冰雪与花岗岩中。对印度教徒而言，它是湿婆与雪山女神的居所。对耆那教徒而言，它是阿什塔帕达，他们的第一位祖师在此获得解脱。对苯教而言，它是梯塞，辛饶米沃从这座九层卍字山降临。

从未有人登顶。这座山本身拒绝攀登。`,
      mountain: "纳木那尼峰（7694米）在玛旁雍错对岸可见，阴性对应",
      mantra: "ཧཱུྃ་བཛྲ་གུ་རུ་པདྨ་སིདྡྷི་ཧཱུྃ",
    },
    art: {
      school: "西藏西部（古格王国）",
      period: "10-17世纪",
      techniques: ["压缩粘土浮雕上的赭石颜料", "从巴达赫尚进口的青金石", "鎏金铜錾花"],
      motifs: ["胜乐金刚坛城", "宇宙山（须弥山）", "河流女神（龙女）", "日月轮"],
      body: `附近扎布让的古格王国（gu ge）产生了或许是所有藏族艺术中技术最精湛的壁画传统。艺术家们在从压缩粘土沉积物中雕刻的洞穴中工作，发展出一种将矿物颜料直接涂于备好的石灰灰泥上的技术，实现了无需粘合剂降解就能存续千年的色彩饱和度。

胜乐金刚神，冈仁波齐的密宗之主，在这一传统中显现为深蓝色身形，与红色明妃双运（父母尊），他们的12只手臂编码着特定的象征功能：颅骨杯、金刚钺刀、三叉戟，以及像披风一样展开在身后的剥皮象皮。`,
    },
    ritual: {
      primary_ritual: "冈仁波齐转山 · གངས་རི་སྐོར།",
      duration: "3天 / 52公里环线 · 海拔：4600-5636米",
      steps: [
        { step: 1, title: "南面出发", description: "转山从塔尔钦村开始，沿拉曲河谷向北行进。山的南面，几乎完美的冰雪金字塔，从第一小时就清晰可见。这一面对应阿弥陀佛、西方净土和红色。" },
        { step: 2, title: "止瓦扎天葬场", description: "在海拔4800米处，朝圣者经过天葬场。许多人留下一件个人衣物，一只鞋、一缕头发、一张照片。这模拟了自己的死亡：身体脱落，延续无身前行。" },
        { step: 3, title: "卓玛拉山口（5636米）", description: "转山的最高点。一块涂成红色的巨石，度母（卓玛），标记着千年前米拉日巴传说中山口恶魔守护者转化为护法的地点。许多朝圣者倒地磕头。空气含氧量为海平面的50%。" },
        { step: 4, title: "东面下降，拉姆曲河谷", description: "下降沿着神圣的拉姆曲河。冈仁波齐的东面，水晶白色，对应不动佛，在午后光线中可见。这条河谷在密宗典籍中被描述为金刚亥母的净土。" },
        { step: 5, title: "返回与净化", description: "在塔尔钦完成环线。据说一次转山可以消除一生的恶业。连续转108圈，只有身体极其强健者才能完成，据说可在七世内获得解脱。" },
      ],
      mantra: "ཨོཾ་ཤྲཱི་ཤྲཱི་མཧཱ་ཤྲཱི་ཤུབྷ་ཤྲཱི་སྭཱཧཱ།",
      offering: "杜松烟 · 糌粑粉 · 高山口的经幡",
    },
    energy: {
      altitude_note: "转山跨越5636米。在此海拔，大气氧气为海平面的52%。必须在4500米适应3-5天。",
      staple: "糌粑 + 牦牛酥油，极端海拔的便携热量系统",
      items: [
        { name: { tibetan: "རྩམ་པ།", chinese: "糌粑", english: "Tsampa" }, purpose: "转山主要燃料", property: "预先烘烤的青稞：无需烹饪燃料即可消化（5000米以上燃料稀缺）" },
        { name: { tibetan: "བོད་ཇ།", chinese: "酥油茶", english: "Butter Tea" }, purpose: "热量与卡路里", property: "高脂肪含量在零下山口维持核心体温" },
        { name: { tibetan: "སྨན་གྱི་ལྟོ་བ།", chinese: "红景天", english: "Rhodiola rosea" }, purpose: "海拔适应", property: "青藏高原原生适应原草药；游牧民使用2000多年为卓玛拉做准备" },
        { name: { tibetan: "གཡག་ཤ།", chinese: "风干牦牛肉", english: "Dried Yak Jerky" }, purpose: "3天环线的蛋白质", property: "高海拔自稳定；铁密度补偿高海拔贫血风险" },
      ],
    },
    timeline: [
      { year: "c.1000", era: "BCE", event: "苯教传统将梯塞山确定为其精神宇宙的中心；米创贡波建立首批仪轨", significance: "primary" },
      { year: "c.200", era: "CE", event: "印度教往世书将冈仁波齐编纂为湿婆居所；《薄伽梵往世书》专章论述此山", significance: "primary" },
      { year: "1042", era: "CE", event: "阿底峡抵达西藏西部；佛教重新将冈仁波齐奉为胜乐金刚宫殿", significance: "primary" },
      { year: "c.1100", era: "CE", event: "米拉日巴在冈仁波齐附近洞穴中禅修；与苯教大师那若本琼就山的精神归属进行传奇较量", significance: "primary" },
      { year: "1907", era: "CE", event: "斯文·赫定成为首位科学记录冈仁波齐和玛旁雍错的西方探险家", significance: "secondary" },
      { year: "1985", era: "CE", event: "西藏向外国朝圣者重新开放；首次现代多信仰转山", significance: "secondary" },
    ],
    cinema: [
      { title: "冈仁波齐，神圣之山", year: "1990", type: "documentary", note: "转山最早的民族志记录。初秋卓玛拉的镜头，下午3:40分花岗岩中开启的光之裂缝。" },
      { title: "山神", year: "2009", director: "扬·日哈克", type: "documentary", note: "捷克-斯洛伐克制作。跟随三个信仰的三位朝圣者完成一次转山。山作为虔诚的罗夏测试。" },
      { title: "米拉日巴", year: "2006", director: "涅顿曲林", type: "fiction", note: "藏语传记片，讲述使这些山坡成为其转化实验室的诗人圣者。" },
    ],
    artifacts: [
      {
        id: "kailash-dossier-01",
        code: "KLS-001",
        name: { tibetan: "གངས་རིན་པོ་ཆེའི་དམིགས་ཡིག", chinese: "冈仁波齐转山完全指南", english: "Kailash Kora Complete Dossier" },
        tagline: "52公里神圣地图，每米皆有注解",
        description: "1:25,000比例尺的转山地形图、海拔剖面、天葬台坐标、卓玛拉天气数据，以及沿途米拉日巴9座神圣禅修洞穴的实地指南。",
        type: "artifact",
      },
      {
        id: "kailash-expedition-01",
        code: "EXP-KLS",
        name: { tibetan: "གངས་རི་གནས་སྐོར་ཉམས་ལེན།", chinese: "冈仁波齐高海拔转山勘探", english: "Kailash High-Altitude Kora Expedition" },
        tagline: "带适应方案的转山向导",
        description: "14天勘探，包括在玛旁雍错（4590米）强制适应5天，由藏族格西在每个神圣站点提供讲解的转山向导，以及进入受限的止热普寺和祖楚普寺档案室。",
        type: "expedition",
      },
    ],
  },

  // ─── 03. NAMTSO LAKE ────────────────────────────────────────────
  {
    id: "namtso",
    coordinates: [30.7500, 90.5833],
    name: {
      tibetan: "གནམ་མཚོ།",
      chinese: "纳木错",
      english: "Namtso",
    },
    subtitle: "天湖 · 海拔4718米的天空之镜",
    altitude: "4,718 m",
    coordinates_display: "30°45′N  90°35′E",
    myth: {
      sacred_title: "གནམ་མཚོ་ཕྱུག་མོ།",
      archetype: "阴性宇宙原理 / 天空之镜",
      body: `纳木错，藏语意为"天湖"，是世界上海拔最高的咸水湖。面积1920平方公里，它是地质板块挤压的偶然产物，却转化为宇宙论的必然存在。湖面海拔4718米，高耸于永恒的云层之中，在晴朗的夜晚倒映星辰，仿佛天空坠落并结晶。

在宁玛派传统中，纳木错是多吉嘉姆（金刚王后）女神的居所，她是十二丹玛女神之首，这类前佛教时代的地神被纳入佛教体系成为护法。纳木错与羊卓雍错、玛旁雍错并列为西藏三大圣湖。

扎西多半岛，一条伸入湖中的狭长陆地，被认为是女神能量最集中的区域。石灰岩悬崖上的洞穴中保存着8世纪的禅修壁龛，至今仍留有颜料痕迹。`,
      mountain: "念青唐古拉 (གཉན་ཆེན་ཐང་ལྷ) 7162米 — 从所有湖岸都能看到的守护神山",
      mantra: "རྡོ་རྗེ་རྒྱལ་མོ་ལ་གསོལ་བ་འདེབས།",
    },
    art: {
      school: "宁玛派 / 伏藏传统",
      period: "8世纪至今",
      techniques: ["嘛呢石刻", "沙坛城", "朵玛供品彩绘"],
      motifs: ["绿松石龙（湖泊守护神）", "金刚王后图像", "山神迦楼罗", "水中莲花"],
      body: `纳木错神圣环境中的艺术主要是不可移动的，它以景观形式存在。嘛呢石（刻有六字真言的扁平石块）沿着每条小径堆成玛尼堆，创造出一种分布式的文本景观，整个地形成为一页经文。

扎西多寺的壁画虽然严重损坏，但展现出独特的风格：修长的人物配以湖蓝色背景，湖面的银白色被编码为主要底色。这里的宁玛派传统借鉴了伏藏图像学，通过梦境显现的幻象图像，而非通过寺院传承传递。`,
    },
    ritual: {
      primary_ritual: "纳木错转湖与扎西多洞穴闭关",
      duration: "全湖转湖：7-10天。扎西多环线：4小时。",
      steps: [
        { step: 1, title: "黎明湖畔祈请", description: "日出前，朝圣者涉入湖边。在海拔4718米处，即使夏季水温也很少超过10°C。这种震撼是有意为之，通过身体与湖泊女神之身的相遇而净化。" },
        { step: 2, title: "嘛呢石刻", description: "朝圣者从家乡带来石头，在湖边工坊刻上或委托刻上六字真言。石头随后永久留在纳木错，将自己的一部分业力存放在女神的领域中。" },
        { step: 3, title: "扎西多洞穴禅修", description: "半岛的石灰岩洞穴在藏历四月被分配用于短期闭关。在最深的洞穴中度过一夜，几乎完全黑暗，下方能听到湖水声，被认为相当于在寺院闭关一个月。" },
        { step: 4, title: "观天（Nam Kha）", description: "夜晚，大圆满法的修行者进行「观天」，凝视湖面倒映的星空，直到倒影与被倒映者之间的区别消融。这被认为是对本觉（rigpa）的直接引介。" },
      ],
      mantra: "ཨོཾ་རྡོ་རྗེ་མཁའ་འགྲོ་སྭཱཧཱ།",
      offering: "湖水归湖 · 杜松烟供 · 丝绸经幡",
    },
    energy: {
      altitude_note: "在海拔4718米处，湖面高于阿尔卑斯山的许多山峰。天气瞬息万变。热层制造悖论：冰冷的空气，温暖的阳光。",
      staple: "风干牧民食品",
      items: [
        { name: { tibetan: "གཡག་ར།", chinese: "牦牛奶酪", english: "Yak Cheese (Chhurpi)" }, purpose: "寒冷天气的缓释蛋白", property: "硬质干酪；可咀嚼数小时；高酪蛋白；牧民可携带数周无需冷藏" },
        { name: { tibetan: "བོད་ཇ།", chinese: "酥油茶", english: "Butter Tea" }, purpose: "高海拔与寒冷生存", property: "每杯可补偿在风寒温度-15°C下30分钟的热量损失" },
        { name: { tibetan: "ལུ་མ།", chinese: "荨麻", english: "Nettle Soup (Lhuma)" }, purpose: "铁与维生素C补充", property: "密勒日巴曾仅靠它生存。铁含量是菠菜的10倍。在湖泊海拔可采集。" },
        { name: { tibetan: "ཤིང་ཀུན།", chinese: "阿魏", english: "Asafoetida (Hing)" }, purpose: "消化与高原反应", property: "高海拔牧民用于胃肠调节；高海拔抗痉挛" },
      ],
    },
    timeline: [
      { year: "约700年", era: "CE", event: "莲花生大士（咕噜仁波切）在扎西多禅修。洞穴被封为伏藏地。", significance: "primary" },
      { year: "约900年", era: "CE", event: "宁玛派伏藏师开始从扎西多洞穴中取出经文", significance: "secondary" },
      { year: "1113年", era: "CE", event: "郭仓巴贡波多吉完成首次有记录的全湖转湖", significance: "primary" },
      { year: "1901年", era: "CE", event: "斯文·赫定考察纳木错。首次科学测量其深度（33米）、盐度和海拔。", significance: "secondary" },
      { year: "2011年", era: "CE", event: "发现湖面因念青唐古拉冰川融化而以每年0.2米的速度上升。扎西多道路部分被淹没。", significance: "secondary" },
    ],
    cinema: [
      { title: "纳木错", year: "2018", type: "documentary", note: "跨越四季拍摄。47分钟的冬季片段，湖面冰封，天空被极光撕裂，仍是当代中国电影中最非凡的景观纪录之一。" },
      { title: "天葬", year: "2012", type: "experimental", note: "湖北岸葬礼的72分钟单镜头。秃鹫作为神学论证。无解说。" },
    ],
    artifacts: [
      {
        id: "namtso-dossier-01",
        code: "NAM-001",
        name: { tibetan: "གནམ་མཚོའི་གཏེར་མ།", chinese: "纳木错藏密伏藏档案", english: "Namtso Terma Field Dossier" },
        tagline: "天湖的隐藏宝藏经文",
        description: "扎西多半岛37个已知伏藏洞穴的文献记录，包括逐洞图像学调查、现存嘛呢石刻的拓片，以及已发现宝藏经文的复制品。",
        type: "artifact",
      },
    ],
  },

  // ─── 04. SAMYE MONASTERY ────────────────────────────────────────
  {
    id: "samye",
    coordinates: [29.2900, 91.5500],
    name: {
      tibetan: "བསམ་ཡས།",
      chinese: "桑耶寺",
      english: "Samye Monastery",
    },
    subtitle: "不可思议 · 藏地第一座佛教寺院",
    altitude: "3,543 m",
    coordinates_display: "29°17′N  91°33′E",
    myth: {
      sacred_title: "བསམ་གྱིས་མི་ཁྱབ་པ།",
      archetype: "物理化的坛城 / 佛法根基",
      body: `桑耶，bsam yas，意为"不可思议"或"超越思维"，由赤松德赞王、印度大师寂护（Śāntarakṣita）和密宗大师莲花生大士于公元775至779年间共同建造。它的建筑不仅仅是象征性的：它是将《阿毗达磨》宇宙论转化为石头和木材的实体。

中央大殿（乌孜）代表须弥山，宇宙的轴心。四座较小的寺庙代表佛教宇宙论中的四大洲（南赡部洲、东胜神洲、西牛贺洲、北俱卢洲）。八座更小的殿堂代表八小洲。整个建筑群被一道圆形围墙环绕，宇宙边缘的铁围山，顶部镶有金带，代表光明之海。

这不是隐喻。桑耶的建筑师们正在构建一种物理学，一幅《阿毗达磨》所理解的现实的字面图解，在其中，信徒不是在冥想宇宙，而是在居住其中。`,
      mountain: "哈布日山（has be ri），莲花生大士在开工前降伏当地魔神的圣山",
      mantra: "ཨོཾ་ཨཱཿཧཱུྃ་བཛྲ་གུ་རུ་པདྨ་སིདྡྷི་ཧཱུྃ།",
    },
    art: {
      school: "早期帝国 / 综合画派",
      period: "8-9世纪（原作）/ 13-21世纪（修复层）",
      techniques: ["印度-尼泊尔人物综合技法", "中国卷轴式壁面构图", "藏式色彩和谐", "灰泥浮雕"],
      motifs: ["八吉祥（Ashtamangala）", "宇宙山坛城", "早期莲花生唐卡", "帝国宫廷场景"],
      body: `桑耶的原始壁画代表了三种传统的首次有意综合：印度的人物比例、尼泊尔的装饰词汇和中国的构图空间。乌孜底层的壁画，一些现存最早的藏族绘画，展示的人物仍然保留着晚期波罗王朝印度佛教绘画的厚重珠宝、深色肤色和莲花-莲花-莲花的韵律。

寺院在文化大革命中遭受严重破坏，从1980年开始大规模修复。这种分层，唐代地基、明代上层建筑、共产主义破坏、当代修复，意味着桑耶的墙壁现在包含了地层学式的艺术史：剥开一层，你会发现另一个千年。`,
    },
    ritual: {
      primary_ritual: "桑耶寺开光转经与神谕咨询",
      duration: "全寺转经：45分钟。神谕咨询：按藏历预约。",
      steps: [
        { step: 1, title: "哈布日登顶", description: "进入寺院前，朝圣者攀登哈布日山。在山顶，香炉中燃烧杜松和甜草。这重现了莲花生大士最初降伏当地神灵的仪式，每座新建筑开工前都必须重复此仪式。" },
        { step: 2, title: "主殿进入仪轨", description: "乌孜从东门进入，不动佛的方向和太阳初升的方向。朝圣者在底层逆时针行走后再上升，这是一种建筑强制功能，用于佛法修行中逆转习惯模式。" },
        { step: 3, title: "神谕室", description: "桑耶寺供奉着西藏主要的国家神谕之一。从童年开始训练的灵媒通过仪式鼓声、服饰和咒语进入出神状态。提出政治和个人紧急问题。神谕的回答以古藏语传达，由在场僧侣记录。" },
        { step: 4, title: "藏书室访问", description: "桑耶寺的藏书室保存着约40,000部现存文本，包括一些最早的藏文手稿。阅览室对合格学者开放，需通过住持办公室提前安排。" },
      ],
      mantra: "ཨོཾ་ཨཱཿཧཱུྃ།",
      offering: "哈布日杜松烟供 · 所有殿堂酥油灯 · 哈达丝绸",
    },
    energy: {
      altitude_note: "桑耶寺位于雅鲁藏布江河谷，海拔3,543米，低于大多数藏地圣地，山谷壁形成的温带小气候。这里可以种植果树和芥菜田。",
      staple: "雅砻河谷青稞 + 水果，比高原饮食更多样化",
      items: [
        { name: { tibetan: "གྲོ་མ།", chinese: "蕨麻", english: "蕨麻（Potentilla）" }, purpose: "仪式甜食", property: "小块茎，用酥油和糖煮制。在节日盛宴上供应。丰饶的象征。" },
        { name: { tibetan: "ལི་ཕ་ལ།", chinese: "苹果", english: "苹果（雅砻品种）" }, purpose: "小气候水果", property: "雅砻河谷的小气候允许在3,500米海拔种植苹果，在整个高原上罕见且珍贵" },
        { name: { tibetan: "བོད་ཇ།", chinese: "酥油茶", english: "酥油茶" }, purpose: "寺院日常修行", property: "每天向僧侣分发4次。一碗茶标志着寺院日常仪式时间的流逝。" },
        { name: { tibetan: "བལ་གྲིས།", chinese: "荞麦饼", english: "荞麦饼" }, purpose: "河谷谷物补充", property: "荞麦在桑耶的海拔可以生长，而小麦不行。浓密、坚果味的扁面包可保存2周。" },
      ],
    },
    timeline: [
      { year: "775年", era: "CE", event: "赤松德赞王在寂护和莲花生大士仪式性降伏当地神灵后为桑耶寺破土动工", significance: "primary" },
      { year: "779年", era: "CE", event: "桑耶寺开光。首批七位藏族僧人（sad mi bdun）受戒。佛法在藏地扎根。", significance: "primary" },
      { year: "792年", era: "CE", event: "桑耶大辩论：印度导师莲花戒击败中国僧人摩诃衍。西藏选择印度渐悟之道而非中国顿悟。", significance: "primary" },
      { year: "836年", era: "CE", event: "朗达玛王开始迫害佛教。桑耶寺部分被毁。黑暗时期开始。", significance: "primary" },
      { year: "1959年", era: "CE", event: "寺院关闭。僧侣被驱散或监禁。", significance: "secondary" },
      { year: "1966年", era: "CE", event: "文化大革命：桑耶寺大部分被破坏或摧毁。壁画被粉刷覆盖。", significance: "primary" },
      { year: "1980年", era: "CE", event: "在政府指导下开始修复。神谕传承悄然重建。", significance: "secondary" },
    ],
    cinema: [
      { title: "米拉日巴四重奏", year: "2008", type: "documentary", note: "第二集完全在桑耶寺拍摄。住持对公元792年大辩论的评论，在指着受损壁画时发表，是电影中最精炼的佛教哲学讲座之一。" },
      { title: "桑耶：不可思议", year: "2016", type: "documentary", note: "建筑调查影片。对乌孜壁画地层的摄影测量扫描揭示了肉眼看不见的四个不同的绘画时期。" },
    ],
    artifacts: [
      {
        id: "samye-dossier-01",
        code: "SMY-001",
        name: { tibetan: "བསམ་ཡས་བཀོད་པ།", chinese: "桑耶寺宇宙图纸档案", english: "桑耶寺宇宙图纸档案" },
        tagline: "建筑坛城，作为佛法的平面图",
        description: "1:100比例的桑耶寺建筑平面图，叠加其所编码的《阿毗达磨》宇宙论图。包括壁画地层图表和原始建造编年史的首次英文翻译。",
        type: "artifact",
      },
    ],
  },


  // ─── 06. SHIGATSE / TASHILHUNPO ─────────────────────────────────
  {
    id: "shigatse",
    coordinates: [29.2700, 88.8800],
    name: {
      tibetan: "བཀྲ་ཤིས་ལྷུན་པོ།",
      chinese: "扎什伦布寺",
      english: "Tashilhunpo",
    },
    subtitle: "吉祥须弥 · 班禅喇嘛驻锡地",
    altitude: "3,836 m",
    coordinates_display: "29°16′N  88°52′E",
    myth: {
      sacred_title: "སྣང་བ་མཐའ་ཡས།",
      archetype: "阿弥陀佛净土 / 政教二元性",
      body: `扎什伦布寺，bkra shis lhun po，"吉祥须弥山"，是班禅喇嘛的驻锡地，班禅喇嘛是西藏第二高宗教权威，这一制度编码了藏传佛教内部的一个根本张力：精神认证与政治合法性之间的关系。

班禅喇嘛被认为是阿弥陀佛的化身，无量光佛，主持西方极乐净土（Sukhāvatī）。这一地位使班禅喇嘛在理论上负责认证每一世达赖喇嘛，反之亦然，这是一个自18世纪以来一直是政治压力点的相互验证循环。

寺院最非凡的特征是其灵塔系统。十四层镀金佛塔（舍利塔）内保存着历代班禅喇嘛的遗体，最大的一座高达26.2米，西藏最高的镀金建筑。`,
      mountain: "卓玛日山（sgrol ma ri），扎什伦布寺所在的山丘，以度母（解脱者）命名",
      mantra: "ཨོཾ་མཻ་ཏྲི་མཻ་ཏྲི་མཧཱ་མཻ་ཏྲི་ཡེ་སྭཱཧཱ།",
    },
    art: {
      school: "格鲁派宫廷 / 班禅喇嘛赞助画派",
      period: "15世纪至今",
      techniques: ["金底黑唐卡（nag thang）", "织锦唐卡（gos thang）", "酥油雕塑（tshogs ril）"],
      motifs: ["阿弥陀佛与极乐净土", "班禅喇嘛肖像", "格萨尔史诗场景（世俗壁画）", "那烂陀十七班智达"],
      body: `扎什伦布寺的赞助体系产生了一种独特的宫廷风格：为节日公开展示而设计的大型唐卡、可从数百米外看到的丝绸和锦缎织锦作品，以及短暂的酥油雕塑艺术，在冬季节日期间用牦牛酥油塑造的精致人物，在零下20°C的温度下展示一夜后即被销毁。

金底黑唐卡（nag thang）传统与扎什伦布寺特别相关，在漆黑背景上使用纯金线条。这些作品不是用于日常冥想，而是在特定仪式时刻的启示，在这些时刻，绝对黑暗与神圣光明之间的对比编码了无明与觉悟之间的根本区别。`,
    },
    ritual: {
      primary_ritual: "扎什伦布寺唐卡展示节",
      duration: "藏历五月初四至初六",
      steps: [
        { step: 1, title: "大展开", description: "初四黎明，一幅30米的唐卡，全年卷起存放在寺院内库，在面向太阳的节日墙上展开。26米高的阿弥陀佛金色面容接受清晨的第一缕阳光。数千名朝圣者在下方庭院中顶礼膜拜。" },
        { step: 2, title: "羌姆舞表演", description: "僧侣身着精致的密宗本尊服饰表演羌姆舞，一种仪式戏剧，演绎降伏佛法障碍的过程。黑帽舞者代表历史上的一次暗杀；骷髅舞者代表死亡与重生之间的中阴状态（bardo）。" },
        { step: 3, title: "酥油灯夜守夜", description: "在节日的最后一夜，整个寺院周边都点燃酥油灯，这一传统可追溯到扎什伦布寺的建立。这种规模将寺院变成喜马拉雅黑暗中漂浮的光明之岛。" },
        { step: 4, title: "灵塔转经", description: "朝圣者转绕灵塔佛塔，通过伸出的手与舍利塔直接身体接触。其中积累的班禅喇嘛业力被理解为通过接近而转移。" },
      ],
      mantra: "ཨོཾ་ཨཱ་མི་དེ་ཝ་ཧྲཱིཿ",
      offering: "酥油灯 · 丝绸哈达 · 金供碗",
    },
    energy: {
      altitude_note: "日喀则海拔3,836米，是西藏第二大城市。日喀则的小气候比拉萨温暖，有更多的青稞种植和尼泊尔贸易商品。",
      staple: "日喀则青稞，被认为是西藏糌粑的最高品质",
      items: [
        { name: { tibetan: "རྩམ་པ།", chinese: "糌粑", english: "糌粑" }, purpose: "日喀则品种，优质", property: "日喀则青稞蛋白质含量高于中部高原品种。寺院厨房食谱可追溯至15世纪。" },
        { name: { tibetan: "གསོལ་ཇ།", chinese: "甜茶", english: "甜茶（Gyuma）" }, purpose: "社交饮品", property: "源自印度的甜奶茶，通过尼泊尔贸易路线传入。与酥油茶不同。西藏隔离的软化。" },
        { name: { tibetan: "ཤ་ལྤགས།", chinese: "糌面糕", english: "糌面糕（Shapdrep）" }, purpose: "节日仪式食品", property: "糌粑塑成吉祥形状（胜利幢、莲花）并在扎什伦布寺节日期间分发" },
        { name: { tibetan: "མར།", chinese: "酥油", english: "牦牛酥油" }, purpose: "雕塑媒介与热量支柱", property: "扎什伦布寺的酥油雕塑传统每年需要500多公斤。同样的酥油既是食物、灯油，也是艺术媒介。" },
      ],
    },
    timeline: [
      { year: "1447", era: "CE", event: "第一世达赖喇嘛根敦珠巴创建扎什伦布寺。寺院早于达赖喇嘛制度本身。", significance: "primary" },
      { year: "1600", era: "CE", event: "第四世班禅喇嘛洛桑却吉坚赞正式确立班禅喇嘛头衔和传承", significance: "primary" },
      { year: "1713", era: "CE", event: "清康熙帝授予班禅喇嘛对西藏西部地区的世俗权力", significance: "primary" },
      { year: "1968", era: "CE", event: "第十世班禅喇嘛确吉坚赞被拘禁。扎什伦布寺在文化大革命中部分被毁。", significance: "primary" },
      { year: "1989", era: "CE", event: "第十世班禅喇嘛在日喀则谴责中国政策三天后去世。死因存在争议。", significance: "primary" },
      { year: "1995", era: "CE", event: "达赖喇嘛认证根敦确吉尼玛为第十一世班禅喇嘛。中国安排竞争候选人。六岁被认证男孩失踪。", significance: "primary" },
    ],
    cinema: [
      { title: "寻找班禅", year: "2014", type: "documentary", note: "片段式。由从西藏偷运出的镜头制作。寺院的空虚自己在说话。" },
      { title: "酥油灯", year: "2013", director: "胡伟", type: "experimental", note: "13分钟短片。一位摄影师在唐卡背景前架设相机，为一队藏人拍照。背景在变化；人们没有。" },
    ],
    artifacts: [
      {
        id: "shigatse-dossier-01",
        code: "SHG-001",
        name: { tibetan: "གསེར་ཐང་བཀྲ་ཤིས།", chinese: "扎什伦布寺金底黑唐档案", english: "扎什伦布寺金底黑唐档案" },
        tagline: "金底黑唐传统，绝对黑暗中的光明",
        description: "扎什伦布寺七幅历史金底黑唐唐卡的高分辨率复制品，附有15至18世纪金粉制备方法、颜料来源的技术分析，以及阿弥陀佛的度量经典。",
        type: "artifact",
      },
    ],
  },

  // ─── 07. AMNE MACHIN ────────────────────────────────────────────
  {
    id: "amnemachin",
    coordinates: [34.8000, 99.7500],
    name: {
      tibetan: "རྨ་ཆེན་སྤོམ་ར།",
      chinese: "阿尼玛卿山",
      english: "Amne Machin",
    },
    subtitle: "玛积雪山 · 黄河源头的守护神",
    altitude: "6,282 m",
    coordinates_display: "34°48′N  99°45′E",
    myth: {
      sacred_title: "རྨ་ཆེན་སྤོམ་ར།",
      archetype: "战神 / 黄河之父",
      body: `阿尼玛卿，藏语意为"祖父大玛神"，是安多藏区最神圣的山峰，被视为黄河的守护神。黄河在此山脉北麓转弯，形成著名的黄河第一湾。

在藏族神话中，阿尼玛卿是玛卿岗日（Machen Gangri）神的居所，他是格萨尔王的战神之一，统领着二十一座雪山。当地藏族相信，玛卿神骑着白马巡视黄河源头，保护着游牧民族的牧场和牲畜。

阿尼玛卿与梅里雪山、冈仁波齐、尕朵觉沃并称为藏区四大神山。每年藏历四月十五日，数千名藏族牧民从青海、甘肃、四川汇聚于此，进行盛大的煨桑仪式。`,
      mountain: "玛卿岗日主峰（6282米）及其周围20座卫峰",
      mantra: "ཨོཾ་རྨ་ཆེན་སྤོམ་ར་ལ་གསོལ་བ་འདེབས།",
    },
    art: {
      school: "安多画派 / 热贡艺术",
      period: "15世纪至今",
      techniques: ["唐卡绘画", "堆绣", "酥油花"],
      motifs: ["玛卿神骑白马像", "格萨尔王史诗", "黄河龙神", "游牧生活场景"],
      body: `阿尼玛卿地区的艺术深受热贡艺术影响。热贡（同仁）是藏传佛教艺术的重要中心，以精细的唐卡绘画和堆绣技艺闻名。

玛卿神通常被描绘为身着白色战袍、骑白马的英武形象，手持长矛和套马索。与其他护法神不同，玛卿神的形象更接近游牧民族的理想战士，而非密宗的忿怒相。

当地寺院的壁画常常描绘黄河源头的景观，雪山、草原、牦牛群和游牧帐篷，将神圣与世俗、自然与文化融为一体。`,
    },
    ritual: {
      primary_ritual: "阿尼玛卿转山 · 玛卿煨桑节",
      duration: "转山：7-9天 / 约180公里。煨桑节：藏历四月十五日",
      steps: [
        { step: 1, title: "雪山乡起点", description: "转山从雪山乡开始，这里是距离阿尼玛卿最近的藏族聚居点。朝圣者在出发前要在当地寺院接受喇嘛的祝福。" },
        { step: 2, title: "黄河第一湾", description: "转山路线经过黄河第一湾，黄河在此形成180度大转弯。朝圣者在河边煨桑，向黄河龙神和玛卿神献祭。" },
        { step: 3, title: "冰川垭口", description: "翻越海拔4800米的冰川垭口。垭口挂满经幡，朝圣者在此抛撒风马旗，祈求玛卿神保佑牲畜兴旺。" },
        { step: 4, title: "玛卿神湖", description: "在主峰北侧有一片神湖，湖水清澈见底。朝圣者用湖水洗脸、饮用，据说可以治疗疾病。" },
        { step: 5, title: "煨桑大典", description: "藏历四月十五日，数千名牧民聚集在雪山脚下，点燃巨大的煨桑台。青烟直上云霄，伴随着诵经声和海螺号声，场面壮观。" },
      ],
      mantra: "ཨོཾ་མ་ཎི་པདྨེ་ཧཱུྃ།",
      offering: "柏树枝 · 糌粑 · 牦牛奶 · 白色哈达",
    },
    energy: {
      altitude_note: "阿尼玛卿地区海拔3500-4800米，属于高寒草原气候。夏季短暂温暖，冬季漫长严寒。",
      staple: "游牧饮食，牦牛肉、奶制品、青稞",
      items: [
        { name: { tibetan: "གཡག་ཤ།", chinese: "风干牦牛肉", english: "Dried Yak Meat" }, purpose: "游牧民主食", property: "安多地区的牦牛肉以肉质鲜美著称，风干后可保存一年" },
        { name: { tibetan: "འབྲས་སིལ།", chinese: "酸奶", english: "Yogurt (Dre-sil)" }, purpose: "夏季乳制品", property: "用牦牛奶发酵制成，酸度高，富含益生菌" },
        { name: { tibetan: "བོད་ཇ།", chinese: "酥油茶", english: "Butter Tea" }, purpose: "日常饮品", property: "游牧民每天饮用10-15碗，补充热量和盐分" },
        { name: { tibetan: "རྩམ་པ།", chinese: "糌粑", english: "Tsampa" }, purpose: "便携主食", property: "游牧生活的理想食物，无需烹饪，营养丰富" },
      ],
    },
    timeline: [
      { year: "约8世纪", era: "CE", event: "莲花生大士途经安多，将玛卿神收为护法", significance: "primary" },
      { year: "约11世纪", era: "CE", event: "格萨尔王史诗中记载玛卿神助战的故事开始在民间流传", significance: "primary" },
      { year: "1960", era: "CE", event: "中国登山队首次登顶阿尼玛卿主峰", significance: "secondary" },
      { year: "1981", era: "CE", event: "日本登山队再次测量，确定海拔为6282米（此前误测为7160米）", significance: "secondary" },
      { year: "2000", era: "CE", event: "阿尼玛卿雪山自然保护区成立", significance: "secondary" },
    ],
    cinema: [
      { title: "黄河源", year: "2016", type: "documentary", note: "记录黄河源头的生态和藏族游牧文化。阿尼玛卿雪山的镜头占据重要篇幅。" },
      { title: "玛卿神山", year: "2010", type: "documentary", note: "跟随藏族牧民完成转山朝圣。展现了游牧民族与雪山的精神联系。" },
    ],
    artifacts: [
      {
        id: "amnemachin-dossier-01",
        code: "AMN-001",
        name: { tibetan: "རྨ་ཆེན་གནས་ཡིག", chinese: "阿尼玛卿转山指南", english: "Amne Machin Kora Guide" },
        tagline: "黄河源头的神山朝圣",
        description: "详细的转山路线图、海拔剖面、补给点信息，以及玛卿煨桑节的仪轨说明。",
        type: "artifact",
      },
    ],
  },

  // ─── 08. LITANG ─────────────────────────────────────────────────
  {
    id: "litang",
    coordinates: [30.0000, 100.2667],
    name: {
      tibetan: "ལི་ཐང་།",
      chinese: "理塘",
      english: "Litang",
    },
    subtitle: "世界高城 · 仓央嘉措的故乡",
    altitude: "4,014 m",
    coordinates_display: "30°00′N  100°16′E",
    myth: {
      sacred_title: "ལི་ཐང་དགོན་པ།",
      archetype: "高原明珠 / 活佛摇篮",
      body: `理塘，藏语意为"平坦如铜镜的草原"，是世界上海拔最高的县城之一，被称为"世界高城"。这座位于康巴藏区腹地的小城，却是藏传佛教历史上最重要的地方之一。

理塘是七世达赖喇嘛格桑嘉措和十世达赖喇嘛楚臣嘉措的出生地。更著名的是，六世达赖喇嘛仓央嘉措曾在诗中写道："洁白的仙鹤啊，请把双翅借给我，不飞遥远的地方，只到理塘就回。"这首诗被认为是他预言了七世达赖将在理塘转世。

理塘寺（长青春科尔寺）是康区第一大格鲁派寺院，由第三世达赖喇嘛索南嘉措于1580年创建。寺院鼎盛时期有僧人4300余人，是康巴地区的宗教和文化中心。`,
      mountain: "格聂神山（6204米），理塘的守护神山，康区三大神山之一",
      mantra: "ཨོཾ་མ་ཎི་པདྨེ་ཧཱུྃ།",
    },
    art: {
      school: "康巴画派",
      period: "16世纪至今",
      techniques: ["唐卡绘画", "壁画", "泥塑"],
      motifs: ["格鲁派祖师", "康巴服饰", "草原风光", "格聂神山"],
      body: `理塘的艺术风格属于康巴画派，色彩鲜艳浓烈，人物形象健壮有力，反映了康巴人的性格特征。

理塘寺的壁画融合了汉、藏、蒙古等多种风格。大殿的壁画描绘了宗喀巴大师的生平、格鲁派的传承、以及理塘地区的历史事件。人物服饰细节精美，展现了康巴藏族独特的服饰文化。

寺院的泥塑艺术尤为出色。主殿供奉的弥勒佛像高达19米，是康区最大的室内佛像之一。`,
    },
    ritual: {
      primary_ritual: "理塘赛马节 · 八月转山会",
      duration: "赛马节：藏历六月初三至初五。转山：八月",
      steps: [
        { step: 1, title: "赛马节开幕", description: "理塘赛马节是康区最盛大的民俗节日。草原上搭起数百顶帐篷，康巴汉子身着华丽服饰，骑着骏马入场。赛马、马术、射箭、歌舞，持续三天。" },
        { step: 2, title: "转经祈福", description: "节日期间，信众转绕理塘寺，为草原、牲畜和家人祈福。转经道上挂满新制的经幡，在高原的风中猎猎作响。" },
        { step: 3, title: "格聂转山", description: "八月，朝圣者从理塘出发，前往格聂神山转山。全程约5天，海拔跨度3600-5000米，是康区重要的朝圣路线。" },
        { step: 4, title: "锅庄舞会", description: "夜晚，草原上燃起篝火，人们围成圈跳锅庄舞。康巴锅庄舞步豪放，歌声高亢，展现了高原民族的热情。" },
      ],
      mantra: "ཨོཾ་ཨཱཿཧཱུྃ།",
      offering: "青稞酒 · 哈达 · 风马旗",
    },
    energy: {
      altitude_note: "理塘海拔4014米，是世界上海拔最高的县城之一。空气稀薄，紫外线强烈，昼夜温差大。",
      staple: "牦牛肉 + 青稞 + 酥油茶",
      items: [
        { name: { tibetan: "གཡག་ཤ།", chinese: "牦牛肉", english: "Yak Meat" }, purpose: "主要蛋白质来源", property: "理塘的牦牛肉质鲜美，脂肪含量低，是康巴美食的代表" },
        { name: { tibetan: "བོད་ཇ།", chinese: "酥油茶", english: "Butter Tea" }, purpose: "日常饮品", property: "理塘的酥油茶浓郁醇厚，是抵御高原寒冷的必需品" },
        { name: { tibetan: "ཆང་།", chinese: "青稞酒", english: "Barley Wine" }, purpose: "节日饮品", property: "理塘青稞酒度数较高（15-20度），味道醇香" },
        { name: { tibetan: "རྩམ་པ།", chinese: "糌粑", english: "Tsampa" }, purpose: "主食", property: "理塘的青稞品质优良，糌粑香味浓郁" },
      ],
    },
    timeline: [
      { year: "1580", era: "CE", event: "第三世达赖喇嘛索南嘉措创建理塘寺", significance: "primary" },
      { year: "1683", era: "CE", event: "七世达赖喇嘛格桑嘉措在理塘出生", significance: "primary" },
      { year: "1816", era: "CE", event: "十世达赖喇嘛楚臣嘉措在理塘出生", significance: "primary" },
      { year: "1950", era: "CE", event: "理塘寺遭受破坏，僧人减少", significance: "secondary" },
      { year: "1980", era: "CE", event: "理塘寺重新开放，逐步修复", significance: "secondary" },
    ],
    cinema: [
      { title: "转山", year: "2011", director: "杜家毅", type: "fiction", note: "电影中经过理塘，展现了这座高原小城的风貌。" },
      { title: "丁真的世界", year: "2020", type: "documentary", note: "记录理塘藏族青年丁真的生活，让理塘成为网络热点。" },
    ],
    artifacts: [
      {
        id: "litang-dossier-01",
        code: "LTG-001",
        name: { tibetan: "ལི་ཐང་གནས་ཡིག", chinese: "理塘文化档案", english: "Litang Cultural Archive" },
        tagline: "世界高城的历史与传说",
        description: "理塘寺的历史、达赖喇嘛转世传承、赛马节民俗、格聂神山转山指南。",
        type: "artifact",
      },
    ],
  },

  // ─── 09. LABRANG MONASTERY ──────────────────────────────────────
  {
    id: "labrang",
    coordinates: [35.2000, 102.5167],
    name: {
      tibetan: "བླ་བྲང་བཀྲ་ཤིས་འཁྱིལ།",
      chinese: "拉卜楞寺",
      english: "Labrang Monastery",
    },
    subtitle: "嘉木样佛宫 · 安多第一寺",
    altitude: "2,920 m",
    coordinates_display: "35°12′N  102°31′E",
    myth: {
      sacred_title: "བླ་བྲང་བཀྲ་ཤིས་འཁྱིལ།",
      archetype: "格鲁派学术中心 / 活佛转世系统",
      body: `拉卜楞寺，全名"拉卜楞扎西奇寺"，是藏传佛教格鲁派六大寺院之一，也是安多地区最大的藏传佛教寺院。由第一世嘉木样活佛创建于1709年，至今已传承六世。

寺院的藏语名"བླ་བྲང"（拉章）意为"活佛府邸"，反映了其作为嘉木样活佛驻锡地的地位。嘉木样活佛是格鲁派中仅次于达赖、班禅、章嘉的第四大活佛系统，在安多藏区具有极高的宗教和政治地位。

拉卜楞寺以其学术传统闻名。寺院设有六大学院（闻思学院、医药学院、时轮学院、吉金刚学院、上续部学院、下续部学院），是藏传佛教最完整的教育体系之一。鼎盛时期，寺院有僧人4000余人，是名副其实的"藏学府"。`,
      mountain: "龙山（贡唐宝塔所在地），俯瞰整个拉卜楞寺的圣山",
      mantra: "ཨོཾ་མ་ཎི་པདྨེ་ཧཱུྃ།",
    },
    art: {
      school: "安多画派 / 热贡艺术",
      period: "18世纪至今",
      techniques: ["唐卡绘画", "壁画", "酥油花", "堆绣"],
      motifs: ["宗喀巴大师", "嘉木样活佛", "文殊菩萨", "格鲁派护法"],
      body: `拉卜楞寺的艺术融合了安多、卫藏、蒙古等多种风格。寺院的壁画以精细著称，人物比例准确，色彩和谐，金线描边精致。

寺院每年正月十三至十七举行的酥油花展是藏区最盛大的酥油花盛会之一。僧人们用染色的酥油塑造佛像、菩萨、护法神、历史故事等，作品高达数米，细节精美，在零下十几度的寒夜中展示一晚后即融化。

贡唐宝塔内的壁画展现了独特的"立体唐卡"技法，在平面壁画上叠加浮雕，创造出三维效果。`,
    },
    ritual: {
      primary_ritual: "拉卜楞转经 · 正月祈愿大法会",
      duration: "转经：3公里 / 1-2小时。法会：正月初三至十七",
      steps: [
        { step: 1, title: "世界最长转经廊", description: "拉卜楞寺拥有世界上最长的转经廊，全长3公里，共有1700多个转经筒。朝圣者从清晨开始转经，用右手依次转动每一个经筒。" },
        { step: 2, title: "晒佛节", description: "正月十三，寺院在龙山展开巨幅唐卡（30米×20米）。数万名信众聚集山下，等待唐卡徐徐展开的神圣时刻。" },
        { step: 3, title: "辩经观摩", description: "拉卜楞寺的辩经传统闻名藏区。在闻思学院的辩经场，僧人们进行激烈的哲学辩论，击掌、跺脚、大声质问，场面震撼。" },
        { step: 4, title: "酥油花展", description: "正月十五夜晚，寺院广场展出各学院制作的酥油花。在酥油灯的照耀下，这些精美的雕塑如梦如幻。" },
        { step: 5, title: "跳神法会", description: "正月十六，僧人身着密宗本尊服饰表演羌姆舞。面具、法器、鼓乐齐鸣，驱除旧年的邪祟。" },
      ],
      mantra: "ཨོཾ་ཨཱ་ར་པ་ཙ་ན་དྷཱིཿ",
      offering: "酥油灯 · 哈达 · 青稞 · 银币",
    },
    energy: {
      altitude_note: "拉卜楞寺海拔2920米，位于甘南高原与黄土高原的过渡带。气候相对温和，夏季凉爽，冬季寒冷。",
      staple: "青稞糌粑 + 藏包子 + 甜茶",
      items: [
        { name: { tibetan: "རྩམ་པ།", chinese: "糌粑", english: "Tsampa" }, purpose: "僧人日常主食", property: "拉卜楞寺每天为僧人供应糌粑，配酥油茶食用" },
        { name: { tibetan: "མོག་མོག", chinese: "藏包子", english: "Momo" }, purpose: "节日食品", property: "牦牛肉馅，皮薄馅大，是夏河地区的特色美食" },
        { name: { tibetan: "ཇ་སྐྱུར།", chinese: "甜茶", english: "Sweet Tea" }, purpose: "社交饮品", property: "红茶加奶和糖，受汉族和回族影响，在安多地区流行" },
        { name: { tibetan: "ཞོ།", chinese: "酸奶", english: "Yogurt" }, purpose: "夏季消暑", property: "用牦牛奶发酵，加白糖食用，酸甜可口" },
      ],
    },
    timeline: [
      { year: "1709", era: "CE", event: "第一世嘉木样活佛创建拉卜楞寺", significance: "primary" },
      { year: "1784", era: "CE", event: "乾隆帝赐慧觉寺匾额，承认拉卜楞寺的地位", significance: "primary" },
      { year: "1917", era: "CE", event: "第五世嘉木样活佛圆寂，转世灵童寻访开始", significance: "secondary" },
      { year: "1958", era: "CE", event: "寺院关闭，僧人被遣散", significance: "primary" },
      { year: "1980", era: "CE", event: "寺院重新开放，第六世嘉木样活佛坐床", significance: "primary" },
      { year: "2008", era: "CE", event: "拉卜楞寺发生抗议事件，寺院短暂关闭", significance: "secondary" },
    ],
    cinema: [
      { title: "拉卜楞", year: "2005", type: "documentary", note: "记录拉卜楞寺的日常生活和宗教仪式。包含珍贵的辩经和酥油花制作镜头。" },
      { title: "嘉木样", year: "2012", type: "documentary", note: "讲述第六世嘉木样活佛的生平和拉卜楞寺的历史。" },
    ],
    artifacts: [
      {
        id: "labrang-dossier-01",
        code: "LBR-001",
        name: { tibetan: "བླ་བྲང་ཆོས་འབྱུང", chinese: "拉卜楞寺学术档案", english: "Labrang Monastery Academic Archive" },
        tagline: "藏传佛教的学术殿堂",
        description: "拉卜楞寺六大学院的课程体系、辩经传统、历代嘉木样活佛传记，以及寺院珍藏的经典目录。",
        type: "artifact",
      },
    ],
  },

  // ─── 10. LARUNG GAR ─────────────────────────────────────────────
  {
    id: "larunggar",
    coordinates: [32.2333, 100.4500],
    name: {
      tibetan: "བླ་རུང་སྒར།",
      chinese: "色达喇荣五明佛学院",
      english: "Larung Gar",
    },
    subtitle: "世界最大佛学院 · 红色佛国",
    altitude: "4,000 m",
    coordinates_display: "32°14′N  100°27′E",
    myth: {
      sacred_title: "བླ་རུང་ལྔ་རིག་ནང་བསྟན་སློབ་གླིང",
      archetype: "当代佛教复兴 / 宁玛派学术中心",
      body: `色达喇荣五明佛学院，简称"喇荣寺"或"五明佛学院"，是当代藏传佛教最重要的学术机构之一。1980年，宁玛派大师晋美彭措法王在色达县喇荣沟创建了这所佛学院。

从最初的30余名学员，到鼎盛时期的4万余名僧尼，喇荣五明佛学院见证了藏传佛教在当代的复兴。数万间红色小木屋密密麻麻地覆盖在山谷两侧，形成了震撼人心的"红色佛国"景观。

佛学院教授五明（声明、因明、医方明、工巧明、内明），是藏传佛教最完整的教育体系。学员来自藏区各地，甚至有汉族、蒙古族、西方国家的求学者。晋美彭措法王圆寂后，由索达吉堪布等弟子继续主持教学。`,
      mountain: "喇荣沟，四周环山的狭长山谷，佛学院所在地",
      mantra: "ཨོཾ་ཨཱཿཧཱུྃ་བཛྲ་གུ་རུ་པདྨ་སིདྡྷི་ཧཱུྃ།",
    },
    art: {
      school: "宁玛派艺术",
      period: "1980年至今",
      techniques: ["唐卡绘画", "壁画", "泥塑"],
      motifs: ["莲花生大士", "晋美彭措法王", "宁玛派传承祖师", "护法神"],
      body: `喇荣五明佛学院的艺术以宁玛派传统为主。大经堂的壁画描绘了莲花生大士的生平、宁玛派的传承、以及晋美彭措法王的弘法事迹。

与传统寺院不同，喇荣的艺术更注重教学功能。壁画中常常包含密宗修行的图解、坛城的结构、以及佛教宇宙观的示意图，帮助学员理解复杂的教义。

佛学院的建筑风格简朴实用。数万间红色小木屋整齐排列，每间约10平方米，是僧尼们的住所兼修行场所。`,
    },
    ritual: {
      primary_ritual: "金刚萨埵法会 · 普贤云供法会",
      duration: "金刚萨埵法会：藏历四月。普贤云供：藏历六月",
      steps: [
        { step: 1, title: "晨课诵经", description: "凌晨5点，佛学院的喇叭响起，僧尼们开始一天的功课。大经堂内，数千人齐声诵经，声音如海潮般震撼。" },
        { step: 2, title: "辩经学习", description: "上午是辩经时间。在辩经场上，学员们分组辩论佛法，提问者站立击掌，回答者坐地应对，场面激烈。" },
        { step: 3, title: "金刚萨埵百字明", description: "藏历四月，佛学院举行金刚萨埵法会。僧尼们每天念诵金刚萨埵百字明咒数千遍，忏悔业障，持续一个月。" },
        { step: 4, title: "天葬观礼", description: "佛学院附近有天葬台。僧尼们观看天葬仪式，思考生死无常，是修行的重要一课。" },
        { step: 5, title: "转坛城", description: "佛学院山顶有巨大的坛城（曼陀罗），信众转绕坛城祈福。夜晚，坛城灯光璀璨，与山谷中的万家灯火交相辉映。" },
      ],
      mantra: "ཨོཾ་བཛྲ་ས་ཏྭ་ཧཱུྃ།",
      offering: "酥油灯 · 哈达 · 供养金",
    },
    energy: {
      altitude_note: "色达海拔4000米，气候寒冷，年平均气温零下1度。冬季漫长严寒，夏季短暂凉爽。",
      staple: "简朴素食 + 糌粑 + 酥油茶",
      items: [
        { name: { tibetan: "རྩམ་པ།", chinese: "糌粑", english: "Tsampa" }, purpose: "僧尼主食", property: "佛学院的僧尼生活简朴，糌粑是最主要的食物" },
        { name: { tibetan: "བོད་ཇ།", chinese: "酥油茶", english: "Butter Tea" }, purpose: "日常饮品", property: "高海拔寒冷气候下，酥油茶是必需的热量来源" },
        { name: { tibetan: "ཐུག་པ།", chinese: "面片汤", english: "Noodle Soup" }, purpose: "简餐", property: "青稞面或小麦面制成，加蔬菜煮汤" },
        { name: { tibetan: "སྔོ་ཚལ།", chinese: "蔬菜", english: "Vegetables" }, purpose: "素食", property: "佛学院提倡素食，蔬菜主要从外地运入" },
      ],
    },
    timeline: [
      { year: "1980", era: "CE", event: "晋美彭措法王创建喇荣五明佛学院", significance: "primary" },
      { year: "1987", era: "CE", event: "十世班禅大师视察佛学院，给予高度评价", significance: "primary" },
      { year: "1993", era: "CE", event: "佛学院被评为藏传佛教学经的最高学府", significance: "secondary" },
      { year: "2001", era: "CE", event: "政府要求拆除部分建筑，僧尼人数减少", significance: "primary" },
      { year: "2004", era: "CE", event: "晋美彭措法王圆寂，享年71岁", significance: "primary" },
      { year: "2016", era: "CE", event: "大规模拆除行动，数千间僧舍被拆", significance: "primary" },
    ],
    cinema: [
      { title: "色达", year: "2015", type: "documentary", note: "记录佛学院的日常生活和僧尼的修行。展现了红色佛国的壮观景象。" },
      { title: "我在色达的日子", year: "2018", type: "documentary", note: "一位汉族女孩在色达学习藏传佛教的经历。" },
    ],
    artifacts: [
      {
        id: "larunggar-dossier-01",
        code: "LRG-001",
        name: { tibetan: "བླ་རུང་ཆོས་འབྱུང", chinese: "喇荣五明佛学院档案", english: "Larung Gar Archive" },
        tagline: "当代藏传佛教的复兴",
        description: "晋美彭措法王传记、五明教学体系、佛学院历史沿革、以及当代藏传佛教的挑战。",
        type: "artifact",
      },
    ],
  },

  // ─── 11. MEILI SNOW MOUNTAIN ────────────────────────────────────
  {
    id: "meili",
    coordinates: [28.3833, 98.7500],
    name: {
      tibetan: "ཁ་བ་དཀར་པོ།",
      chinese: "梅里雪山",
      english: "Meili Snow Mountain",
    },
    subtitle: "卡瓦格博 · 藏区八大神山之首",
    altitude: "6,740 m",
    coordinates_display: "28°23′N  98°45′E",
    myth: {
      sacred_title: "ཁ་བ་དཀར་པོ་",
      archetype: "战神 / 未被征服的神山",
      body: `梅里雪山，藏语"卡瓦格博"（ཁ་བ་དཀར་པོ），意为"白色雪山"，是藏传佛教四大神山之一，也是藏区八大神山之首。主峰卡瓦格博海拔6740米，是云南省最高峰。

在藏族神话中，卡瓦格博是一位战神，统领着梅里雪山的十三座峰（太子十三峰）。传说他原本是一位嗜杀的妖魔，后被莲花生大士降服，成为藏传佛教的护法神。每年藏历十月十五日是卡瓦格博的生日，朝圣者从云南、西藏、四川汇聚于此。

梅里雪山是世界上唯一一座因文化和宗教原因被禁止攀登的高峰。1991年，中日联合登山队在攀登过程中遭遇雪崩，17名队员全部遇难，震惊世界。此后，云南省政府宣布永久禁止攀登梅里雪山，尊重当地藏族的宗教信仰。`,
      mountain: "太子十三峰，卡瓦格博及其周围12座卫峰",
      mantra: "ཨོཾ་ཁ་བ་དཀར་པོ་ལ་གསོལ་བ་འདེབས།",
    },
    art: {
      school: "康巴画派 / 纳西东巴画",
      period: "14世纪至今",
      techniques: ["唐卡绘画", "壁画", "东巴画"],
      motifs: ["卡瓦格博战神像", "太子十三峰", "莲花生大士降魔", "转山朝圣"],
      body: `梅里雪山地区的艺术融合了藏族、纳西族、傈僳族等多民族风格。

卡瓦格博通常被描绘为身着白色盔甲、骑白马的战神形象，手持长矛和宝剑。与其他护法神不同，卡瓦格博的形象更接近世俗的武将，而非密宗的忿怒相。

德钦县的飞来寺是观赏梅里雪山的最佳地点。寺院的壁画描绘了卡瓦格博的传说、莲花生大士的降魔故事、以及转山朝圣的场景。

纳西族的东巴画中也常出现梅里雪山，将其视为"神山之王"，与玉龙雪山并列为纳西族的保护神。`,
    },
    ritual: {
      primary_ritual: "梅里外转 · 卡瓦格博神诞",
      duration: "外转：12-15天 / 约250公里。神诞：藏历十月十五日",
      steps: [
        { step: 1, title: "飞来寺起点", description: "转山从德钦县飞来寺开始。朝圣者在寺院祈福后，面向卡瓦格博主峰磕长头，祈求神山保佑。清晨的日照金山是最神圣的时刻。" },
        { step: 2, title: "澜沧江峡谷", description: "转山路线沿澜沧江峡谷前行，海拔从3400米下降到2000米。峡谷深邃，江水奔腾，两岸是茂密的原始森林。" },
        { step: 3, title: "雨崩村", description: "翻越海拔3700米的垭口，进入雨崩村，一个被雪山环抱的世外桃源。朝圣者在此休整，前往神瀑朝拜。" },
        { step: 4, title: "神瀑沐浴", description: "雨崩神瀑从卡瓦格博峰倾泻而下，落差数百米。朝圣者在瀑布下沐浴，据说可以洗净罪孽，治疗疾病。" },
        { step: 5, title: "明永冰川", description: "明永冰川是卡瓦格博最大的冰川，从海拔6740米延伸到2600米，是世界上罕见的低纬度低海拔季风海洋性现代冰川。" },
        { step: 6, title: "神诞大典", description: "藏历十月十五日，数千名朝圣者聚集在飞来寺，举行盛大的煨桑仪式。青烟直上云霄，诵经声回荡在雪山之间。" },
      ],
      mantra: "ཨོཾ་མ་ཎི་པདྨེ་ཧཱུྃ།",
      offering: "柏树枝 · 青稞 · 酥油 · 白色哈达",
    },
    energy: {
      altitude_note: "梅里雪山地区海拔跨度大（2000-6740米），气候垂直分布明显。山脚是亚热带，山顶是极地气候。",
      staple: "藏族 + 纳西族 + 傈僳族混合饮食",
      items: [
        { name: { tibetan: "གཡག་ཤ།", chinese: "牦牛肉", english: "Yak Meat" }, purpose: "主要蛋白质", property: "德钦地区的牦牛肉质鲜美，常制成风干肉" },
        { name: { tibetan: "བོད་ཇ།", chinese: "酥油茶", english: "Butter Tea" }, purpose: "日常饮品", property: "藏族传统饮品，高海拔地区必需" },
        { name: { tibetan: "པི་པ་ཤ།", chinese: "琵琶肉", english: "Pipa Meat" }, purpose: "特色腊肉", property: "藏族传统腌制肉，形似琵琶，可保存数年" },
        { name: { tibetan: "ནས་ཆང་།", chinese: "青稞酒", english: "Barley Wine" }, purpose: "节日饮品", property: "德钦青稞酒度数适中，味道醇香" },
      ],
    },
    timeline: [
      { year: "约8世纪", era: "CE", event: "莲花生大士降服卡瓦格博，将其收为护法神", significance: "primary" },
      { year: "1902", era: "CE", event: "英国探险家首次测量梅里雪山高度", significance: "secondary" },
      { year: "1991", era: "CE", event: "中日联合登山队遭遇雪崩，17人遇难", significance: "primary" },
      { year: "1996", era: "CE", event: "云南省政府宣布永久禁止攀登梅里雪山", significance: "primary" },
      { year: "2001", era: "CE", event: "梅里雪山国家公园成立", significance: "secondary" },
    ],
    cinema: [
      { title: "转山", year: "2011", director: "杜家毅", type: "fiction", note: "讲述一位台湾青年骑行滇藏线，转山梅里雪山的故事。展现了卡瓦格博的壮美。" },
      { title: "我们的留学生活，在日本的日子", year: "2005", type: "documentary", note: "记录1991年梅里雪山山难的幸存者和遇难者家属的故事。" },
      { title: "卡瓦格博", year: "2010", type: "documentary", note: "记录藏族朝圣者转山梅里雪山的全过程。" },
    ],
    artifacts: [
      {
        id: "meili-dossier-01",
        code: "MLI-001",
        name: { tibetan: "ཁ་བ་དཀར་པོ་གནས་ཡིག", chinese: "梅里雪山转山指南", english: "Meili Snow Mountain Kora Guide" },
        tagline: "未被征服的神山",
        description: "详细的转山路线图、海拔剖面、补给点信息、卡瓦格博传说、以及1991年山难的历史记录。",
        type: "artifact",
      },
    ],
  },
];

export const DEFAULT_SITE_ID = "lhasa";
export const MAP_CENTER: [number, number] = [30.0, 88.0];
export const MAP_ZOOM = 6;
