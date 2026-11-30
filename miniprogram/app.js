const config = require('./config.js')

App({
  globalData: {
    config,
    mode: 'local', // local = 内置示例数据；cloud = 云开发数据库
    statusBarHeight: 20,
    menuCache: null
  },

  onLaunch() {
    try {
      const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
      this.globalData.statusBarHeight = info.statusBarHeight || 20
    } catch (e) {
      this.globalData.statusBarHeight = 20
    }

    if (config.cloudEnvId && wx.cloud) {
      wx.cloud.init({ env: config.cloudEnvId, traceUser: true })
      this.globalData.mode = 'cloud'
    }
    console.log('[nfc-menu] 数据模式:', this.globalData.mode)
  }
})
