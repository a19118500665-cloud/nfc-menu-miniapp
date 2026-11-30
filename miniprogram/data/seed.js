/**
 * 内置示例菜单（本地模式使用，也是云开发「导入示例菜单」的数据源）
 * 字段说明：
 *   _id       唯一标识（云开发中自动生成，本地用固定字符串）
 *   catId     所属分类
 *   name      菜名
 *   price     价格（数字）
 *   unit      计价单位，如「半只」「例」
 *   desc      一句话介绍
 *   img       图片路径，本地用 /assets/...，云端用 fileID
 *   tags      角标标签，第一个会显示在图片上
 *   spicy     辣度 0-3
 *   recommend 是否推荐
 *   onSale    是否上架
 *   allergens 过敏原提示
 *   sort      排序，越小越靠前
 */

const categories = [
  { _id: 'c1', name: '招牌推荐', sort: 1 },
  { _id: 'c2', name: '烧腊', sort: 2 },
  { _id: 'c3', name: '小炒', sort: 3 },
  { _id: 'c4', name: '点心', sort: 4 },
  { _id: 'c5', name: '汤羹', sort: 5 },
  { _id: 'c6', name: '饮品', sort: 6 }
]

const dishes = [
  {
    _id: 'd01',
    catId: 'c1',
    name: '白切清远鸡',
    price: 68,
    unit: '半只',
    desc: '散养 180 天走地鸡，低温浸熟，皮爽肉滑，配自磨姜葱蓉。',
    img: '/assets/dishes/baiqieji.jpg',
    tags: ['招牌', '散养走地鸡'],
    spicy: 0,
    recommend: true,
    onSale: true,
    allergens: '含姜、葱',
    sort: 1
  },
  {
    _id: 'd02',
    catId: 'c1',
    name: '蜜汁叉烧',
    price: 48,
    unit: '例',
    desc: '梅头肉腌足 12 小时，明炉炭烤，边位焦香，肥瘦相间。',
    img: '/assets/dishes/chashao.jpg',
    tags: ['招牌', '现烤'],
    spicy: 0,
    recommend: true,
    onSale: true,
    allergens: '含蜂蜜、芝麻',
    sort: 2
  },
  {
    _id: 'd03',
    catId: 'c1',
    name: '荔枝木烧鹅',
    price: 88,
    unit: '例',
    desc: '黑鬃鹅荔枝木炭烧，皮脆如纸，肉汁丰盈，配酸梅酱解腻。',
    img: '/assets/dishes/shaoe.jpg',
    tags: ['招牌', '每日限量'],
    spicy: 0,
    recommend: true,
    onSale: true,
    allergens: '含麸质',
    sort: 3
  },
  {
    _id: 'd04',
    catId: 'c1',
    name: '干炒牛河',
    price: 42,
    unit: '例',
    desc: '猛火快炒，河粉条条分明不油不碎，牛肉滑嫩带镬气。',
    img: '/assets/dishes/niuhe.jpg',
    tags: ['镬气'],
    spicy: 0,
    recommend: true,
    onSale: true,
    allergens: '含大豆、蛋类',
    sort: 4
  },
  {
    _id: 'd05',
    catId: 'c2',
    name: '豉油鸡',
    price: 58,
    unit: '半只',
    desc: '头抽加冰糖慢火浸卤，色泽红亮，咸甜平衡。',
    img: '',
    tags: [],
    spicy: 0,
    recommend: false,
    onSale: true,
    allergens: '含大豆',
    sort: 5
  },
  {
    _id: 'd06',
    catId: 'c2',
    name: '蜜汁烧排骨',
    price: 52,
    unit: '例',
    desc: '一字排腌后炭烧，表层蜜汁微焦，肉厚多汁。',
    img: '',
    tags: ['现烤'],
    spicy: 0,
    recommend: false,
    onSale: true,
    allergens: '含蜂蜜、芝麻',
    sort: 6
  },
  {
    _id: 'd07',
    catId: 'c2',
    name: '卤水鹅掌',
    price: 38,
    unit: '份',
    desc: '三十味香料老卤浸泡一夜，胶质弹牙，越嚼越香。',
    img: '',
    tags: [],
    spicy: 1,
    recommend: false,
    onSale: true,
    allergens: '含大豆、八角',
    sort: 7
  },
  {
    _id: 'd08',
    catId: 'c3',
    name: '啫啫通菜煲',
    price: 32,
    unit: '份',
    desc: '砂锅烧至冒烟下菜，虾酱提鲜，上桌还在「啫啫」响。',
    img: '',
    tags: ['砂锅'],
    spicy: 0,
    recommend: false,
    onSale: true,
    allergens: '含虾酱',
    sort: 8
  },
  {
    _id: 'd09',
    catId: 'c3',
    name: '豉椒炒花甲',
    price: 58,
    unit: '份',
    desc: '当日鲜活花甲，豆豉与青红椒猛火快炒，鲜辣下饭。',
    img: '',
    tags: [],
    spicy: 2,
    recommend: false,
    onSale: true,
    allergens: '含贝类、大豆',
    sort: 9
  },
  {
    _id: 'd10',
    catId: 'c4',
    name: '虾饺皇',
    price: 32,
    unit: '笼 / 四只',
    desc: '现包现蒸，澄面皮薄透亮，内馅整只鲜虾配笋粒。',
    img: '/assets/dishes/xiajiao.jpg',
    tags: ['现蒸', '四只'],
    spicy: 0,
    recommend: true,
    onSale: true,
    allergens: '含虾、麸质',
    sort: 10
  },
  {
    _id: 'd11',
    catId: 'c4',
    name: '豉汁凤爪',
    price: 26,
    unit: '笼',
    desc: '先炸后蒸，虎皮起皱，豉汁浓郁，入口即化。',
    img: '',
    tags: [],
    spicy: 1,
    recommend: false,
    onSale: true,
    allergens: '含大豆',
    sort: 11
  },
  {
    _id: 'd12',
    catId: 'c4',
    name: '流沙包',
    price: 22,
    unit: '三个',
    desc: '咸蛋黄流心，趁热撕开缓缓流出，奶香微咸。',
    img: '',
    tags: ['趁热吃'],
    spicy: 0,
    recommend: false,
    onSale: true,
    allergens: '含蛋、奶、麸质',
    sort: 12
  },
  {
    _id: 'd13',
    catId: 'c5',
    name: '椰子鸡汤',
    price: 48,
    unit: '盅',
    desc: '老椰子取水取肉，与走地鸡同炖三小时，清甜不腻。',
    img: '/assets/dishes/yezi.jpg',
    tags: ['每日例汤'],
    spicy: 0,
    recommend: true,
    onSale: true,
    allergens: '含椰类',
    sort: 13
  },
  {
    _id: 'd14',
    catId: 'c5',
    name: '陈皮红豆沙',
    price: 18,
    unit: '碗',
    desc: '十年新会陈皮配红豆慢煮，起沙绵密，饭后一碗刚好。',
    img: '',
    tags: ['甜品'],
    spicy: 0,
    recommend: false,
    onSale: true,
    allergens: '含豆类',
    sort: 14
  },
  {
    _id: 'd15',
    catId: 'c6',
    name: '冻柠茶',
    price: 18,
    unit: '杯',
    desc: '锡兰红茶现拉，配三片鲜柠檬，酸甜解腻。',
    img: '/assets/dishes/ningcha.jpg',
    tags: ['招牌'],
    spicy: 0,
    recommend: true,
    onSale: true,
    allergens: '含咖啡因',
    sort: 15
  },
  {
    _id: 'd16',
    catId: 'c6',
    name: '竹蔗茅根水',
    price: 16,
    unit: '杯',
    desc: '竹蔗、茅根、马蹄慢煮，清润降火，冷热皆宜。',
    img: '',
    tags: [],
    spicy: 0,
    recommend: false,
    onSale: true,
    allergens: '无',
    sort: 16
  }
]

module.exports = { categories, dishes }
