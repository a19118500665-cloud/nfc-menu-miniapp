const store = require('../../utils/store.js')

const SPICY = ['不辣', '微辣', '中辣', '特辣']

Page({
  data: {
    id: '',
    isNew: true,
    saving: false,
    uploading: false,
    cats: [],
    catNames: [],
    catIndex: 0,
    spicyList: SPICY,
    spicyIndex: 0,
    form: {
      name: '',
      catId: '',
      price: '',
      unit: '例',
      desc: '',
      tagsText: '',
      allergens: '',
      img: '',
      sort: 99
    }
  },

  onLoad(options) {
    this.setData({ id: (options && options.id) || '' })
    this.init()
  },

  async init() {
    try {
      const r = await store.adminCall('list')
      const cats = (r.categories || []).slice().sort((a, b) => (a.sort || 0) - (b.sort || 0))
      const catNames = cats.map(c => c.name)

      if (!this.data.id) {
        this.setData({
          cats,
          catNames,
          isNew: true,
          catIndex: 0,
          'form.catId': cats[0] ? cats[0]._id : ''
        })
        wx.setNavigationBarTitle({ title: '新增菜品' })
        return
      }

      const dish = (r.dishes || []).find(d => d._id === this.data.id)
      if (!dish) {
        wx.showToast({ title: '菜品不存在', icon: 'none' })
        return
      }
      const catIndex = Math.max(0, cats.findIndex(c => c._id === dish.catId))
      this.setData({
        cats,
        catNames,
        isNew: false,
        catIndex,
        spicyIndex: dish.spicy || 0,
        form: {
          name: dish.name || '',
          catId: dish.catId || (cats[0] ? cats[0]._id : ''),
          price: dish.price === undefined ? '' : String(dish.price),
          unit: dish.unit || '',
          desc: dish.desc || '',
          tagsText: (dish.tags || []).join('、'),
          allergens: dish.allergens || '',
          img: dish.img || '',
          sort: dish.sort || 99
        }
      })
      wx.setNavigationBarTitle({ title: '编辑菜品' })
    } catch (err) {
      wx.showToast({ title: (err && err.message) || '读取失败', icon: 'none' })
    }
  },

  onField(e) {
    const key = e.currentTarget.dataset.key
    const value = e.detail.value
    this.setData({ ['form.' + key]: value })
  },

  onCatChange(e) {
    const idx = Number(e.detail.value)
    const cat = this.data.cats[idx]
    this.setData({ catIndex: idx, 'form.catId': cat ? cat._id : '' })
  },

  onSpicyChange(e) {
    this.setData({ spicyIndex: Number(e.detail.value) })
  },

  onSaleChange(e) {
    this.setData({ 'form.onSale': e.detail.value })
  },

  onRecommendChange(e) {
    this.setData({ 'form.recommend': e.detail.value })
  },

  chooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      success: res => {
        const file = res.tempFiles && res.tempFiles[0]
        if (!file) return
        this.upload(file.tempFilePath)
      }
    })
  },

  upload(filePath) {
    if (!wx.cloud) {
      wx.showToast({ title: '未连接云开发，无法上传', icon: 'none' })
      return
    }
    this.setData({ uploading: true })
    wx.showLoading({ title: '上传中', mask: true })
    const ext = (filePath.match(/\.(\w+)$/) || [null, 'jpg'])[1]
    wx.cloud
      .uploadFile({
        cloudPath: 'dishes/' + Date.now() + '-' + Math.floor(Math.random() * 1000) + '.' + ext,
        filePath
      })
      .then(res => {
        this.setData({ 'form.img': res.fileID, uploading: false })
        wx.hideLoading()
        wx.showToast({ title: '图片已上传', icon: 'none' })
      })
      .catch(err => {
        console.error(err)
        this.setData({ uploading: false })
        wx.hideLoading()
        wx.showToast({ title: '上传失败', icon: 'none' })
      })
  },

  clearImage() {
    this.setData({ 'form.img': '' })
  },

  save() {
    if (this.data.saving) return
    const f = this.data.form
    const name = (f.name || '').trim()
    const price = Number(f.price)

    if (!name) return wx.showToast({ title: '请填写菜名', icon: 'none' })
    if (!f.catId) return wx.showToast({ title: '请选择分类', icon: 'none' })
    if (!(price > 0)) return wx.showToast({ title: '请填写价格', icon: 'none' })

    const dish = {
      name,
      catId: f.catId,
      price,
      unit: (f.unit || '').trim(),
      desc: (f.desc || '').trim(),
      img: f.img || '',
      tags: String(f.tagsText || '')
        .split(/[，,、\s]+/)
        .map(s => s.trim())
        .filter(Boolean)
        .slice(0, 3),
      spicy: this.data.spicyIndex || 0,
      recommend: !!f.recommend,
      onSale: f.onSale !== false,
      allergens: (f.allergens || '').trim(),
      sort: Number(f.sort) || 99
    }
    if (this.data.id) dish._id = this.data.id

    this.setData({ saving: true })
    wx.showLoading({ title: '保存中', mask: true })
    store
      .adminCall('save', { dish })
      .then(() => {
        wx.hideLoading()
        wx.showToast({ title: '已保存', icon: 'success' })
        getApp().globalData.needReload = true
        setTimeout(() => wx.navigateBack(), 600)
      })
      .catch(err => {
        wx.hideLoading()
        this.setData({ saving: false })
        wx.showToast({ title: (err && err.message) || '保存失败', icon: 'none' })
      })
  }
})
