/**
 * 门店配置：改这里就能换店名、地址、电话，不用动其他代码。
 */
module.exports = {
  shop: {
    name: '裕记茶楼',
    short: '裕',
    slogan: '一盅两件 · 广府老味道',
    district: '广州 · 越秀 · 文明路 88 号',
    phone: '020-8888 8888',
    hours: '每日 07:30 — 22:00'
  },

  /**
   * 云开发环境 ID，例如 'nfc-menu-8gxxxxxx'
   * 留空：小程序使用内置示例菜单（只读，后台需配置云开发后才能编辑）
   */
  cloudEnvId: '',

  /** 商家后台默认密码；部署后请在云函数环境变量 ADMIN_PASSWORD 中修改 */
  adminHint: '默认密码 888888',

  /** 入口：连续点击店名 6 次进入商家后台 */
  adminTapCount: 6
}
