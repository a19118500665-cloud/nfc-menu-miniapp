const store = require('../../utils/store.js')

const SPICY = ['不辣', '微辣', '中辣', '特辣']

Page({
  data: {
    dish: null,
    loading: true,
    notFound: false,
    shop: {}
  },

  onLoad(options) {
    this.id = (options && options.id) || ''
    this.setData({ shop: getApp().globalData.config.shop })

    const cached = store.getDish(this.id)
    if (cached) {
      this.fill(cached)
    } else {
      this.reload()
    }
  },

  async reload() {
    const menu = await store.getMenu()
    getApp().globalData.menuCache = menu
    const d = (menu.dishes || []).find(x => x._id === this.id)
    if (d) this.fill(d)
    else this.setData({ loading: false, notFound: true })
  },

  fill(d) {
    wx.setNavigationBarTitle({ title: d.name || '菜品详情' })
    this.setData({
      dish: Object.assign({}, d, {
        initial: (d.name || '菜').slice(0, 1),
        spicyText: SPICY[d.spicy || 0] || '不辣',
        priceText: String(d.price === undefined || d.price === null ? '' : d.price),
        tagList: d.tags || []
      }),
      loading: false
    })
  },

  previewImage() {
    const d = this.data.dish
    if (!d || !d.img) return
    wx.previewImage({ current: d.img, urls: [d.img] })
  },

  callShop() {
    const phone = (this.data.shop && this.data.shop.phone) || ''
    if (!phone) return
    wx.makePhoneCall({ phoneNumber: phone.replace(/[^\d]/g, '') })
  },

  backToMenu() {
    const pages = getCurrentPages()
    if (pages.length > 1) wx.navigateBack()
    else wx.reLaunch({ url: '/pages/menu/index' })
  },

  onShareAppMessage() {
    const d = this.data.dish || {}
    return {
      title: d.name ? d.name + ' · ' + (this.data.shop.name || '菜单') : '今日菜单',
      path: '/pages/dish/index?id=' + this.id
    }
  }
})
