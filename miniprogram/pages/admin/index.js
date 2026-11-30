const store = require('../../utils/store.js')

Page({
  data: {
    mode: 'local',
    cloudOn: false,
    needPwd: true,
    pwd: '',
    tab: 'dish',
    loading: false,
    dishes: [],
    cats: [],
    catsMap: {},
    newCat: '',
    adminHint: '',
    shopShort: '店',
    emptyTip: false
  },

  onLoad() {
    const g = getApp().globalData
    const cloudOn = g.mode === 'cloud'
    this.setData({
      mode: g.mode,
      cloudOn,
      adminHint: g.config.adminHint || '',
      shopShort: (g.config.shop && g.config.shop.short) || '店',
      needPwd: cloudOn && !store.getToken()
    })
    if (cloudOn && store.getToken()) this.load()
    wx.setNavigationBarTitle({ title: '商家后台' })
  },

  onPwdInput(e) {
    this.setData({ pwd: e.detail.value })
  },

  async login() {
    const pwd = this.data.pwd
    if (!pwd) {
      wx.showToast({ title: '请输入密码', icon: 'none' })
      return
    }
    wx.showLoading({ title: '验证中', mask: true })
    try {
      const r = await store.adminCall('login', { password: pwd })
      store.setToken(r.token)
      this.setData({ needPwd: false, pwd: '' })
      wx.hideLoading()
      this.load()
    } catch (err) {
      wx.hideLoading()
      this.fail(err)
    }
  },

  logout() {
    store.setToken('')
    this.setData({ needPwd: true, dishes: [], cats: [] })
  },

  async load() {
    this.setData({ loading: true })
    try {
      const r = await store.adminCall('list')
      const cats = (r.categories || []).slice().sort((a, b) => (a.sort || 0) - (b.sort || 0))
      const catsMap = {}
      cats.forEach(c => { catsMap[c._id] = c.name })
      const dishes = (r.dishes || []).slice().sort((a, b) => (a.sort || 0) - (b.sort || 0))
      this.setData({ cats, catsMap, dishes, loading: false, emptyTip: dishes.length === 0 })
    } catch (err) {
      this.setData({ loading: false })
      this.fail(err)
    }
  },

  switchTab(e) {
    this.setData({ tab: e.currentTarget.dataset.tab })
  },

  /* ---------- 菜品 ---------- */

  addDish() {
    wx.navigateTo({ url: '/pages/admin/edit?id=' })
  },

  editDish(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/admin/edit?id=' + id })
  },

  onSaleChange(e) {
    const id = e.currentTarget.dataset.id
    const onSale = !!e.detail.value
    store
      .adminCall('toggle', { id, onSale })
      .then(() => {
        const dishes = this.data.dishes.map(d => (d._id === id ? Object.assign({}, d, { onSale }) : d))
        this.setData({ dishes })
        getApp().globalData.needReload = true
        wx.showToast({ title: onSale ? '已上架' : '已下架', icon: 'none' })
      })
      .catch(err => {
        this.fail(err)
        this.load()
      })
  },

  removeDish(e) {
    const id = e.currentTarget.dataset.id
    const name = e.currentTarget.dataset.name
    wx.showModal({
      title: '删除菜品',
      content: '确定删除「' + name + '」？删除后无法恢复。',
      confirmColor: '#A32E1C',
      success: res => {
        if (!res.confirm) return
        store
          .adminCall('remove', { id })
          .then(() => {
            getApp().globalData.needReload = true
            wx.showToast({ title: '已删除', icon: 'none' })
            this.load()
          })
          .catch(err => this.fail(err))
      }
    })
  },

  /* ---------- 分类 ---------- */

  onNewCat(e) {
    this.setData({ newCat: e.detail.value })
  },

  addCat() {
    const name = (this.data.newCat || '').trim()
    if (!name) return
    store
      .adminCall('saveCategory', { category: { name, sort: this.data.cats.length + 1 } })
      .then(() => {
        this.setData({ newCat: '' })
        getApp().globalData.needReload = true
        this.load()
      })
      .catch(err => this.fail(err))
  },

  removeCat(e) {
    const { id, name } = e.currentTarget.dataset
    wx.showModal({
      title: '删除分类',
      content: '删除「' + name + '」后，该分类下的菜品会显示在「其他」，确定继续？',
      confirmColor: '#A32E1C',
      success: res => {
        if (!res.confirm) return
        store
          .adminCall('removeCategory', { id })
          .then(() => {
            getApp().globalData.needReload = true
            this.load()
          })
          .catch(err => this.fail(err))
      }
    })
  },

  /* ---------- 初始化 ---------- */

  importSeed() {
    wx.showModal({
      title: '导入示例菜单',
      content: '会把示例分类和 16 道菜写入云数据库。若已有数据不会重复写入。',
      confirmColor: '#A32E1C',
      success: res => {
        if (!res.confirm) return
        wx.showLoading({ title: '导入中', mask: true })
        store
          .adminCall('seed')
          .then(r => {
            wx.hideLoading()
            wx.showToast({ title: '导入 ' + (r.count || 0) + ' 条', icon: 'none' })
            getApp().globalData.needReload = true
            this.load()
          })
          .catch(err => {
            wx.hideLoading()
            this.fail(err)
          })
      }
    })
  },

  /* ---------- 公共 ---------- */

  fail(err) {
    const code = (err && err.code) || ''
    if (code === 'NO_CLOUD') {
      wx.showToast({ title: '未连接云开发，无法保存', icon: 'none' })
      return
    }
    if (code === 'AUTH') {
      store.setToken('')
      this.setData({ needPwd: true })
      wx.showToast({ title: '登录已失效，请重新登录', icon: 'none' })
      return
    }
    wx.showToast({ title: (err && err.message) || '操作失败', icon: 'none' })
  },

  copyEnvTip() {
    wx.setClipboardData({ data: 'miniprogram/config.js → cloudEnvId' })
  }
})
