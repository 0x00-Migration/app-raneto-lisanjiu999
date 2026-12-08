# Raneto for Dopame OS

基于 [Raneto](https://github.com/ryanlelek/Raneto) 0.18.1 和官方默认主题 0.9.0。Raneto 使用 MIT 许可证，原始作者署名见 [LICENSE](LICENSE)。

## 安装与运行

安装赛事构建生成的应用包，打开 Raneto 即可看到示例知识库。应用通过 Dopame 的私有通道访问随包启动的 Express 后端，无需配置数据库或额外安装服务。

本地开发需要 Bun 和 acdev。运行 `bun install --frozen-lockfile` 安装依赖，再运行 `acdev dev` 预览，或运行 `acdev build` 打包。

## 迁移改动

- 随包携带官方主题、翻译和示例文章。首次启动将示例文章复制到应用数据目录的 `pages`，之后直接读写该目录。
- 使用 Dopame 的私有后端通道。为上游限流中间件补充本地地址，并从随包目录提供主题翻译。
- `patches/raneto@0.18.1.patch` 修复 Windows 下的文章路径和正文搜索。会话密钥在应用私有数据目录首次生成，后端重启后沿用。会话 Cookie 适配 Dopame 的内部 HTTP 地址。

## 核心功能验收

1. 打开首页，展开分类并打开一篇文章。确认标题、段落和链接正常显示。
2. 在示例文章正文中找一个标题里没有的词，从首页搜索。结果应能打开对应文章。
3. 用上游默认的本地演示账号 `admin` 和演示口令 `password` 登录。新建文章，编辑并保存。完全退出后重新打开，确认正文仍在。重新登录后删除测试文章，确认它从导航消失。
4. 登录后打开一篇文章，在左侧导航的「Add category」输入分类名并按回车。确认分类出现在导航里，并能用分类旁的「Add page」新建文章。

## 验证状态

已在 Windows 的 acdev 运行时通过界面验证登录后返回首页、创建分类、新建和保存文章，并在重启预览后从正文搜索结果打开该文章。干净 Dopame OS 安装、第二轮完整验收和总管 AI 操作仍待验证。验收使用上游默认演示账号。

## 总管动作

- `read_article`：按相对路径读取文章标题和正文，覆盖打开、阅读文章。
- `search_articles`：按标题或正文搜索并返回文章摘要，覆盖全文搜索。
- `create_category`：使用当前登录会话新建分类，覆盖创建分类。

本地验证使用 `acdev action raneto search_articles -` 和 `acdev action raneto read_article -`，参数通过标准输入提供 JSON。新建分类动作在登录后创建 `action-verification` 作为本地测试数据。动作功能仍需在比赛指定 Dopame OS 和总管验收环境中复核。

## AI 工具

使用 Codex 协助编写适配代码、构建和验证。
