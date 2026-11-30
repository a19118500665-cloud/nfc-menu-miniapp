const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

/**
 * 顾客端读取菜单：只返回上架菜品 + 分类
 */
exports.main = async (event) => {
  const action = (event && event.action) || 'getMenu'
  if (action !== 'getMenu') {
    return { ok: false, code: 'UNKNOWN', message: '不支持的操作' }
  }

  try {
    const [cats, dishes] = await Promise.all([
      db.collection('categories').orderBy('sort', 'asc').limit(100).get(),
      db.collection('dishes').where({ onSale: true }).orderBy('sort', 'asc').limit(500).get()
    ])

    return {
      ok: true,
      data: {
        categories: cats.data || [],
        dishes: dishes.data || [],
        updatedAt: Date.now()
      }
    }
  } catch (err) {
    console.error('[menu] 读取失败', err)
    return { ok: false, code: 'DB_ERROR', message: err.message || '读取菜单失败' }
  }
}
