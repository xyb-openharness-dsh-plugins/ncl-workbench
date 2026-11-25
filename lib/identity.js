/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（神经元蜡样脂褐质沉积症 · 小脂宝 NclPal · 罕见病 #55）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（ncl-main）。
 * `API_PREFIX` 必须为包名 slug（ncl-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'ncl-main'
export const PACKAGE_NAME = '@xyb-community/ncl-workbench'
export const API_PREFIX = 'ncl'
export const HOME_DIR = 'ncl'
export const DB_FILE = 'ncl_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7855
