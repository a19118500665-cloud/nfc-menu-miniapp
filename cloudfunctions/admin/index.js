const cloud = require('wx-server-sdk')
const crypto = require('crypto')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

/** 管理密码：在云函数「配置 → 环境变量」里设置 ADMIN_PASSWORD，未设置时用 888888 */
const PASSWORD = process.env.ADMIN_PASSWORD || '888888'
const SALT = process.env.ADMIN_SALT || 'nfc-menu-default-salt'
const TOKEN = crypto.createHash('sha256').update(PASSWORD + '::' + SALT).digest('hex')

const ok = (data) => Object.assign({ ok: true }, data || {})
const fail = (code, message) => ({ ok: false, code, message })
const authed = (token) => !!token && token === TOKEN

function normalizeDish(d) {
  const tags = Array.isArray(d.tags) ? d.tags : String(d.tags || '').split(/[，,、\s]+/)
  return {
    name: String(d.name || '').trim(),
    catId: String(d.catId || ''),
    price: Number(d.price) || 0,
    unit: String(d.unit || '').trim(),
    desc: String(d.desc || '').trim(),
    img: String(d.img || ''),
    tags: tags.map(t => String(t).trim()).filter(Boolean).slice(0, 3),
    spicy: Number(d.spicy) || 0,
    recommend: !!d.recommend,
    onSale: d.onSale !== false,
    allergens: String(d.allergens || '').trim(),
    sort: Number(d.sort) || 99,
    updatedAt: db.serverDate()
  }
}

async function ensureCollection(name) {
  try {
    await db.createCollection(name)
  } catch (e) {
    // 已存在会报错，忽略
  }
}

exports.main = async (event) => {
  const action = (event && event.action) || ''

  if (action === 'login') {
    if (String((event && event.password) || '') === PASSWORD) return ok({ token: TOKEN })
    return fail('AUTH', '密码不正确')
  }

  if (!authed(event && event.token)) return fail('AUTH', '登录已失效，请重新登录')

  try {
    switch (action) {
      case 'list': {
        const [cats, dishes] = await Promise.all([
          db.collection('categories').orderBy('sort', 'asc').limit(100).get(),
          db.collection('dishes').orderBy('sort', 'asc').limit(500).get()
        ])
        return ok({ categories: cats.data || [], dishes: dishes.data || [] })
      }

      case 'save': {
        const d = event.dish || {}
        const data = normalizeDish(d)
        if (!data.name) return fail('BAD_INPUT', '菜名不能为空')
        if (!data.catId) return fail('BAD_INPUT', '请选择分类')
        if (!(data.price > 0)) return fail('BAD_INPUT', '价格必须大于 0')

        if (d._id) {
          await db.collection('dishes').doc(d._id).update({ data })
          return ok({ _id: d._id })
        }
        const res = await db.collection('dishes').add({
          data: Object.assign({}, data, { createdAt: db.serverDate() })
        })
        return ok({ _id: res._id })
      }

      case 'toggle': {
        await db.collection('dishes').doc(event.id).update({ data: { onSale: !!event.onSale } })
        return ok({ _id: event.id })
      }

      case 'remove': {
        await db.collection('dishes').doc(event.id).remove()
        return ok({ _id: event.id })
      }

      case 'saveCategory': {
        const c = event.category || {}
        const name = String(c.name || '').trim()
        if (!name) return fail('BAD_INPUT', '分类名不能为空')
        if (c._id) {
          await db.collection('categories').doc(c._id).update({
            data: { name, sort: Number(c.sort) || 99 }
          })
          return ok({ _id: c._id })
        }
        const res = await db.collection('categories').add({
          data: { name, sort: Number(c.sort) || 99, createdAt: db.serverDate() }
        })
        return ok({ _id: res._id })
      }

      case 'removeCategory': {
        await db.collection('categories').doc(event.id).remove()
        return ok({ _id: event.id })
      }

      case 'seed': {
        await ensureCollection('categories')
        await ensureCollection('dishes')

        const exist = await db.collection('dishes').count()
        if (exist.total > 0) return ok({ count: 0, skipped: true })

        const catIds = {}
        let count = 0
        for (const c of SEED.categories) {
          const res = await db.collection('categories').add({ data: { name: c.name, sort: c.sort } })
          catIds[c.key] = res._id
          count += 1
        }
        for (const d of SEED.dishes) {
          const data = normalizeDish(Object.assign({}, d, { catId: catIds[d.catKey] || '' }))
          await db.collection('dishes').add({ data: Object.assign({}, data, { createdAt: db.serverDate() }) })
          count += 1
        }
        return ok({ count })
      }

      default:
        return fail('UNKNOWN', '不支持的操作：' + action)
    }
  } catch (err) {
    console.error('[admin] 执行失败', action, err)
    const msg = err && err.message ? err.message : '操作失败'
    if (msg.indexOf('collection') > -1 || msg.indexOf('COLLECTION') > -1) {
      return fail('DB_ERROR', '数据集合不存在，请先在云开发控制台创建 categories 和 dishes，或点「导入示例菜单」')
    }
    return fail('ERROR', msg)
  }
}

/* ---------------- 示例数据（与 miniprogram/data/seed.js 保持一致） ---------------- */
const SEED = {
  categories: [
    { key: 'c1', name: '招牌推荐', sort: 1 },
    { key: 'c2', name: '烧腊', sort: 2 },
    { key: 'c3', name: '小炒', sort: 3 },
    { key: 'c4', name: '点心', sort: 4 },
    { key: 'c5', name: '汤羹', sort: 5 },
    { key: 'c6', name: '饮品', sort: 6 }
  ],
  dishes: [
    { catKey: 'c1', name: '白切清远鸡', price: 68, unit: '半只', desc: '散养 180 天走地鸡，低温浸熟，皮爽肉滑，配自磨姜葱蓉。', img: '/assets/dishes/baiqieji.jpg', tags: ['招牌', '散养走地鸡'], spicy: 0, recommend: true, allergens: '含姜、葱', sort: 1 },
    { catKey: 'c1', name: '蜜汁叉烧', price: 48, unit: '例', desc: '梅头肉腌足 12 小时，明炉炭烤，边位焦香，肥瘦相间。', img: '/assets/dishes/chashao.jpg', tags: ['招牌', '现烤'], spicy: 0, recommend: true, allergens: '含蜂蜜、芝麻', sort: 2 },
    { catKey: 'c1', name: '荔枝木烧鹅', price: 88, unit: '例', desc: '黑鬃鹅荔枝木炭烧，皮脆如纸，肉汁丰盈，配酸梅酱解腻。', img: '/assets/dishes/shaoe.jpg', tags: ['招牌', '每日限量'], spicy: 0, recommend: true, allergens: '含麸质', sort: 3 },
    { catKey: 'c1', name: '干炒牛河', price: 42, unit: '例', desc: '猛火快炒，河粉条条分明不油不碎，牛肉滑嫩带镬气。', img: '/assets/dishes/niuhe.jpg', tags: ['镬气'], spicy: 0, recommend: true, allergens: '含大豆、蛋类', sort: 4 },
    { catKey: 'c2', name: '豉油鸡', price: 58, unit: '半只', desc: '头抽加冰糖慢火浸卤，色泽红亮，咸甜平衡。', img: '', tags: [], spicy: 0, recommend: false, allergens: '含大豆', sort: 5 },
    { catKey: 'c2', name: '蜜汁烧排骨', price: 52, unit: '例', desc: '一字排腌后炭烧，表层蜜汁微焦，肉厚多汁。', img: '', tags: ['现烤'], spicy: 0, recommend: false, allergens: '含蜂蜜、芝麻', sort: 6 },
    { catKey: 'c2', name: '卤水鹅掌', price: 38, unit: '份', desc: '三十味香料老卤浸泡一夜，胶质弹牙，越嚼越香。', img: '', tags: [], spicy: 1, recommend: false, allergens: '含大豆、八角', sort: 7 },
    { catKey: 'c3', name: '啫啫通菜煲', price: 32, unit: '份', desc: '砂锅烧至冒烟下菜，虾酱提鲜，上桌还在「啫啫」响。', img: '', tags: ['砂锅'], spicy: 0, recommend: false, allergens: '含虾酱', sort: 8 },
    { catKey: 'c3', name: '豉椒炒花甲', price: 58, unit: '份', desc: '当日鲜活花甲，豆豉与青红椒猛火快炒，鲜辣下饭。', img: '', tags: [], spicy: 2, recommend: false, allergens: '含贝类、大豆', sort: 9 },
    { catKey: 'c4', name: '虾饺皇', price: 32, unit: '笼 / 四只', desc: '现包现蒸，澄面皮薄透亮，内馅整只鲜虾配笋粒。', img: '/assets/dishes/xiajiao.jpg', tags: ['现蒸', '四只'], spicy: 0, recommend: true, allergens: '含虾、麸质', sort: 10 },
    { catKey: 'c4', name: '豉汁凤爪', price: 26, unit: '笼', desc: '先炸后蒸，虎皮起皱，豉汁浓郁，入口即化。', img: '', tags: [], spicy: 1, recommend: false, allergens: '含大豆', sort: 11 },
    { catKey: 'c4', name: '流沙包', price: 22, unit: '三个', desc: '咸蛋黄流心，趁热撕开缓缓流出，奶香微咸。', img: '', tags: ['趁热吃'], spicy: 0, recommend: false, allergens: '含蛋、奶、麸质', sort: 12 },
    { catKey: 'c5', name: '椰子鸡汤', price: 48, unit: '盅', desc: '老椰子取水取肉，与走地鸡同炖三小时，清甜不腻。', img: '/assets/dishes/yezi.jpg', tags: ['每日例汤'], spicy: 0, recommend: true, allergens: '含椰类', sort: 13 },
    { catKey: 'c5', name: '陈皮红豆沙', price: 18, unit: '碗', desc: '十年新会陈皮配红豆慢煮，起沙绵密，饭后一碗刚好。', img: '', tags: ['甜品'], spicy: 0, recommend: false, allergens: '含豆类', sort: 14 },
    { catKey: 'c6', name: '冻柠茶', price: 18, unit: '杯', desc: '锡兰红茶现拉，配三片鲜柠檬，酸甜解腻。', img: '/assets/dishes/ningcha.jpg', tags: ['招牌'], spicy: 0, recommend: true, allergens: '含咖啡因', sort: 15 },
    { catKey: 'c6', name: '竹蔗茅根水', price: 16, unit: '杯', desc: '竹蔗、茅根、马蹄慢煮，清润降火，冷热皆宜。', img: '', tags: [], spicy: 0, recommend: false, allergens: '无', sort: 16 }
  ]
}
