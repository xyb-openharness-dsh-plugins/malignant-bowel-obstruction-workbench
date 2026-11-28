/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（恶性肠梗阻 · 小通宝 MboPal · CX-005）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（malignant-bowel-obstruction-main）。
 * `API_PREFIX` 必须为包名 slug（malignant-bowel-obstruction-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'malignant-bowel-obstruction-main'
export const PACKAGE_NAME = '@xyb-community/malignant-bowel-obstruction-workbench'
export const API_PREFIX = 'malignant-bowel-obstruction'
export const HOME_DIR = 'malignant-bowel-obstruction'
export const DB_FILE = 'malignant_bowel_obstruction_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7865
