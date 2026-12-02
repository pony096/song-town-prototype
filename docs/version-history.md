# 宋城营造版本记录

每个已上传版本都有固定标签、独立源码快照和可下载的离线试玩包。更新默认分支时继续保留历史。

| 日期 | 版本 | 固定标签 | 试玩包与源码 |
| --- | --- | --- | --- |
| 2026-12-02 | 审核第二十六版 | `preview-v26-20261202` | [新版下载](https://github.com/pony096/song-town-prototype/releases/tag/preview-v26-20261202) · [更新说明](releases/preview-v26-20261202.md) |
| 2026-12-02 归档 | 上传前的第十七版 | `baseline-before-v26-20261202` | [第十七版下载](https://github.com/pony096/song-town-prototype/releases/tag/preview-v17-20261130) · [归档标签](https://github.com/pony096/song-town-prototype/tree/baseline-before-v26-20261202) |
| 2026-11-30 | 审核第十七版 | `preview-v17-20261130` | [新版下载](https://github.com/pony096/song-town-prototype/releases/tag/preview-v17-20261130) · [更新说明](releases/preview-v17-20261130.md) |
| 2026-11-30 归档 | 本次上传前朋友的第十一版 | `baseline-before-v17-20261130` | [朋友版下载](https://github.com/pony096/song-town-prototype/releases/tag/baseline-before-v17-20261130) · [原提交](https://github.com/pony096/song-town-prototype/commit/d743d73ccc8c34844f1cbff38b719d24b977111b) |
| 2026-11-30 | 第十一版试玩交接 | `preview-v11-20261130` | [版本下载](https://github.com/pony096/song-town-prototype/releases/tag/preview-v11-20261130) · [更新说明](releases/preview-v11-20261130.md) |
| 2026-11-28 | 审核第十版 | `preview-v10-20261128` | [版本下载](https://github.com/pony096/song-town-prototype/releases/tag/preview-v10-20261128) · [更新说明](releases/preview-v10-20261128.md) |
| 2026-11-28 归档 | 上传前 GitHub 原版 | `baseline-before-v10-20261128` | [原版下载](https://github.com/pony096/song-town-prototype/releases/tag/baseline-before-v10-20261128) · [原提交](https://github.com/pony096/song-town-prototype/commit/7f0f3bde65dee0b9f1258d5e0cf4fdfa0f3aa9e1) |

第二十六版上传前的快照由 `baseline-before-v26-20261202` 和 `codex/archive-before-v26-20261202` 指向同一个第十七版提交。新版本另存于 `preview-v26-20261202` 及 `codex/release-v26-20261202`。

上传前原版还保留在归档分支 `codex/archive-before-v10-20261128`；审核第十版保留在 `codex/release-v10-20261128`。
第十一版上传前的仓库状态收录在 `baseline-before-v11-20261130` 及 `codex/archive-before-v11-20261130`，对应第十版提交。

本次第十七版上传前的朋友版本固定在 `baseline-before-v17-20261130` 和归档分支 `codex/archive-before-v17-20261130`，二者都指向 `d743d73ccc8c34844f1cbff38b719d24b977111b`。原有 `preview-v11-20261130` 标签和 Release 继续保留。新版另存于 `codex/release-v17-20261130` 及 `preview-v17-20261130`，不改写过去的提交、标签或下载包。

## 下载曾经的版本

1. 打开对应版本的 Release，下载 ZIP，解压后打开其中的 `index.html`。
2. 需要完整工程时，在版本标签页选择下载源码 ZIP，或克隆仓库后切换到该标签。标签包括当时的源码、图集、音乐、字体、文档和构建结果。
3. 需要将某个旧版恢复到默认分支时，让 Codex 从该标签创建新的恢复提交；保留已有提交与版本标签，方便再次找回其他版本。

试玩存档保存在玩家自己的浏览器。版本归档保存游戏代码和素材，不包含个人浏览器存档。

## 后续上传约定

每次用户确认上传后先读取远端当前提交、保留前版快照，再为新版新增固定标签与 Release 下载包，补充本表。已有标签和历史下载包不覆盖、不删除；默认分支使用正常提交更新，不通过强推改写历史。
