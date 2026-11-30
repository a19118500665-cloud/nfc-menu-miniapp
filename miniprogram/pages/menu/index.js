const store = require('../../utils/store.js')

const SPICY = ['不辣', '微辣', '中辣', '特辣']

Page({
  data: {
    statusBarHeight: 20,
    shop: {},
    tableNo: '',
    keyword: '',
    groups: [],
    cats: [],
    activeCat: '',
    total: 0,
    source: 'local',
    loading: true,
    isEmpty: false
  },

  onLoad(options) {
    const app = getApp()
    this.tops = []
    this.toolbarH = 96
    this.lockUntil = 0
    this._tapCount = 0
    this.setData({
      statusBarHeight: app.globalData.statusBarHeight,
      shop: app.globalData.config.shop,
      tableNo: store.parseTable(options || {})
    })
    this.loadMenu()
  },

  onShow() {
    const g = getApp().globalData
    if (g.needReload) {
      g.needReload = false
      this.loadMenu()
    }
  },

  onPullDownRefresh() {
    this.loadMenu()
  },

  async loadMenu() {
    this.setData({ loading: true })
    const menu = await store.getMenu()
    this.menu = menu
    getApp().globalData.menuCache = menu
    this.render(this.data.keyword)
    this.setData({ source: menu.source, loading: false })
    wx.stopPullDownRefresh()
  },

  /** 按分类分组 + 关键词过滤 */
  render(keyword) {
    const kw = String(keyword || '').trim().toLowerCase()
    const menu = this.menu || { categories: [], dishes: [] }
    const dishes = (menu.dishes || []).filter(d => d.onSale !== false)
    const cats = (menu.categories || []).slice().sort((a, b) => (a.sort || 0) - (b.sort || 0))

    const hit = d => {
      if (!kw) return true
      const text = (d.name || '') + ' ' + (d.desc || '') + ' ' + (d.tags || []).join(' ')
      return text.toLowerCase().indexOf(kw) > -1
    }

    const groups = []
    const catIds = {}
    cats.forEach(c => {
      catIds[c._id] = true
      const list = dishes
        .filter(d => d.catId === c._id && hit(d))
        .sort((a, b) => (a.sort || 0) - (b.sort || 0))
      if (list.length) {
        groups.push({ _id: c._id, name: c.name, count: list.length, dishes: list.map(d => this.decorate(d)) })
      }
    })
    const orphans = dishes.filter(d => !catIds[d.catId] && hit(d))
    if (orphans.length) {
      groups.push({ _id: 'other', name: '其他', count: orphans.length, dishes: orphans.map(d => this.decorate(d)) })
    }

    const tabs = groups.map(g => ({ _id: g._id, name: g.name }))
    const total = groups.reduce((sum, g) => sum + g.count, 0)
    const activeCat = groups.some(g => g._id === this.data.activeCat)
      ? this.data.activeCat
      : (groups[0] ? groups[0]._id : '')

    this.setData({ groups, cats: tabs, total, activeCat, isEmpty: total === 0 })
    wx.nextTick(() => this.measure())
  },

  decorate(d) {
    return Object.assign({}, d, {
      initial: (d.name || '菜').slice(0, 1),
      spicyText: SPICY[d.spicy || 0] || '',
      priceText: String(d.price === undefined || d.price === null ? '' : d.price)
    })
  },

  /** 记录每个分类在页面中的绝对位置，用于滚动联动 */
  measure() {
    const q = wx.createSelectorQuery()
    q.selectAll('.js-group').boundingClientRect()
    q.select('.js-toolbar').boundingClientRect()
    q.selectViewport().scrollOffset()
    q.exec(res => {
      const rects = res[0] || []
      const bar = res[1]
      const st = (res[2] && res[2].scrollTop) || 0
      this.tops = rects.map(r => Math.round(r.top + st))
      if (bar && bar.height) this.toolbarH = Math.round(bar.height)
    })
  },

  onPageScroll(e) {
    if (Date.now() < this.lockUntil) return
    if (!this.tops || !this.tops.length) return
    const y = e.scrollTop + this.toolbarH + 12
    let idx = 0
    for (let i = 0; i < this.tops.length; i++) {
      if (this.tops[i] - 4 <= y) idx = i
    }
    const g = this.data.groups[idx]
    if (g && g._id !== this.data.activeCat) this.setData({ activeCat: g._id })
  },

  tapCat(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    this.lockUntil = Date.now() + 600
    this.setData({ activeCat: id })
    wx.pageScrollTo({ selector: '#g-' + id, offsetTop: -this.toolbarH, duration: 240 })
  },

  onSearchInput(e) {
    const v = e.detail.value
    this.setData({ keyword: v })
    clearTimeout(this._timer)
    this._timer = setTimeout(() => this.render(v), 200)
  },

  clearSearch() {
    this.setData({ keyword: '' })
    this.render('')
  },

  goDish(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    wx.navigateTo({ url: '/pages/dish/index?id=' + id })
  },

  callShop() {
    const phone = (this.data.shop && this.data.shop.phone) || ''
    if (!phone) return
    wx.makePhoneCall({ phoneNumber: phone.replace(/[^\d]/g, '') })
  },

  /** 隐藏入口：连续点击店名进入商家后台 */
  onTapBrand() {
    const now = Date.now()
    if (!this._tapT || now - this._tapT > 1200) this._tapCount = 0
    this._tapT = now
    this._tapCount += 1
    const need = getApp().globalData.config.adminTapCount || 6
    if (this._tapCount >= need) {
      this._tapCount = 0
      wx.navigateTo({ url: '/pages/admin/index' })
    } else if (this._tapCount >= 3) {
      wx.showToast({ title: '再点 ' + (need - this._tapCount) + ' 次进入后台', icon: 'none', duration: 700 })
    }
  },

  onShareAppMessage() {
    const t = this.data.tableNo
    return {
      title: (this.data.shop.name || '菜单') + ' · 今日菜单',
      path: '/pages/menu/index' + (t ? '?table=' + t : '')
    }
  },

  onShareTimeline() {
    const t = this.data.tableNo
    return {
      title: (this.data.shop.name || '菜单') + ' · 今日菜单',
      query: t ? 'table=' + t : ''
    }
  }
})
