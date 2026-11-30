const seed = require('../data/seed.js')

const TOKEN_KEY = 'nfc_menu_admin_token'

function appData() {
  return getApp().globalData
}

/** 读取菜单：优先云端，失败则回落内置示例 */
async function getMenu() {
  const g = appData()
  if (g.mode === 'cloud' && wx.cloud) {
    try {
      const res = await wx.cloud.callFunction({ name: 'menu', data: { action: 'getMenu' } })
      const r = (res && res.result) || {}
      if (r.ok && r.data && Array.isArray(r.data.dishes) && r.data.dishes.length) {
        return { source: 'cloud', categories: r.data.categories || [], dishes: r.data.dishes }
      }
      console.warn('[menu] 云端暂无数据，使用内置菜单', r)
    } catch (e) {
      console.warn('[menu] 云函数调用失败，使用内置菜单', e)
    }
  }
  return { source: 'local', categories: seed.categories, dishes: seed.dishes }
}

function getDish(id) {
  const menu = appData().menuCache
  if (!menu) return null
  return (menu.dishes || []).find(d => d._id === id) || null
}

/** 解析 NFC / 二维码带进来的桌号：支持 ?table=8 / ?scene=8 / scene=table=8 */
function parseTable(options) {
  const o = options || {}
  let table = ''
  if (o.table) table = String(o.table)
  if (!table && o.q) {
    try {
      const q = decodeURIComponent(o.q)
      const m = q.match(/[?&](table|t|scene|no)=([^&#]+)/)
      if (m) table = m[2]
    } catch (e) {}
  }
  if (!table && o.scene) {
    try {
      const s = decodeURIComponent(o.scene)
      const m = s.match(/table=([^&#]+)/)
      table = m ? m[1] : s
    } catch (e) {}
  }
  return String(table).replace(/[^\dA-Za-z]/g, '').slice(0, 6)
}

/* ---------------- 商家后台接口 ---------------- */

function getToken() {
  return wx.getStorageSync(TOKEN_KEY) || ''
}

function setToken(t) {
  if (t) wx.setStorageSync(TOKEN_KEY, t)
  else wx.removeStorageSync(TOKEN_KEY)
}

function adminCall(action, payload) {
  const g = appData()
  if (g.mode !== 'cloud' || !wx.cloud) {
    const err = new Error('NO_CLOUD')
    err.code = 'NO_CLOUD'
    return Promise.reject(err)
  }
  return wx.cloud
    .callFunction({
      name: 'admin',
      data: Object.assign({ action, token: getToken() }, payload || {})
    })
    .then(res => {
      const r = (res && res.result) || {}
      if (!r.ok) {
        const err = new Error(r.message || '操作失败')
        err.code = r.code || 'ADMIN_ERROR'
        throw err
      }
      return r
    })
}

module.exports = {
  getMenu,
  getDish,
  parseTable,
  getToken,
  setToken,
  adminCall
}
