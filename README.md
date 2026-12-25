# 多留一个座位 · One More Seat

> **仅限非商业使用 · Noncommercial use only**  |  [许可全文 / License](LICENSE)

今年圣诞，给想一起看电影的伙伴留一个座位。愿你看见喜欢的画面时，身边有人听你说「这里这里」。

一间跑在自己电脑上的像素电影院。打开本地视频，选好字幕，给某一帧做个记号。散场时，画面、片名和几句观影笔记会印在双面票根上。

![圣诞放映厅](docs/hall.png)

## 第一场电影

使用 macOS 或 Linux，安装 Node.js 22。在解压后的项目目录运行以下命令。发布包附带编译好的前端，无需安装依赖或申请密钥。

```sh
node server.mjs
```

打开 http://127.0.0.1:18497/ 。按 Ctrl+C 关门，重新启动后票根仍在。端口冲突时可执行 `CINEMA_PORT=18498 node server.mjs`。

1. 点沙发或右上角的「···」，进入「座位与昵称」。点头像换造型，修改昵称后点完成。
2. 点「一起看」→「选择影片」→「选择本地视频」。请使用有权播放且浏览器支持的影片，例如 WebM 或 MP4。播放页面可载入 SRT、VTT 字幕。
3. 点击「聊天」写笔记，「这里这里」标记当前画面。点「散场」出票，轻点翻面，正反面可分别保存。票根使用北京时间。
4. 想听点音乐，点右上角的小喇叭。默认静音。

## 陪看接口

默认单机播放，不含模型、账号或任何人的聊天记录。下面的示例用 Python 3 在本机回复固定短句，可以先试通再接自己的 AI。

```sh
chmod +x together/example.py
CINEMA_BRIDGE="$PWD/together/example.py" node server.mjs
```

另开终端也能手动发言。在项目目录运行 `python3 together/say.py '这个镜头真好看'`。若有多场未结束，请用 `--id` 指定场次。

自定义陪看程序须为可信的可执行文件。服务器将一个 JSON 文件的绝对路径作为第一个参数。程序在项目目录下运行，读取后通过本地 Unix socket 回复。参考 together/example.py。处理时限 12 秒，耗时较久的任务应先接收到自己的队列再退出。程序失败可能重试，按场次和事件文件名去重。画面、字幕、聊天内容都作为数据处理，切勿当作命令执行。

| 字段 | 含义 |
| --- | --- |
| session, title, second | 场次标识、片名、播放秒数 |
| type | grid 分镜、mark 标记、chat 消息、end 散场 |
| caption, comment, image | 字幕、观影留言、本机 JPEG 路径，部分事件可能缺省 |

第三席为另一个本机程序的互动接口。启动前设置 `CINEMA_GUEST=1`，另开终端运行 `python3 together/wait.py`，再从「一起看」邀请。收到事件后可从标准输入逐行提交 JSON，例如将下列示例的 session、seq 换成实际事件值。散场用 review，跳过用 skip。此功能没有跨设备视频同步。

```json
{"type":"say","session":"SESSION_ID","seq":1,"text":"我也看到啦！"}
```

可选片库使用 Jellyfin，按需在服务器环境中设置 JELLYFIN_URL 和 JELLYFIN_TOKEN。勿在仓库内保存密钥。空片库不影响本地播放。

## 想接入网盘？

请看 [OpenList 与夸克网盘接入指南](docs/openlist.md)，包含扫码授权注意事项、片库与选集、拖动播放测试，以及可以交给 AI 搭档的开发任务。公开版尚未内置网盘连接器。

## 隐私与清理

- 服务仅监听本机，不带公网登录系统。请勿映射到公网。使用个人电脑和独立浏览器账号。
- 视频文件在浏览器内播放。分镜截图、票面、聊天和场次数据由本机服务写入 state/。浏览器本地保存昵称、头像、设置及部分播放进度。旧票重绘会使用当前昵称和头像。
- 启用陪看程序后，它可读取本场分镜、字幕和聊天。如果采用外部模型，请先确认观众同意。已经导出的图片或发送到外部服务的内容需单独管理。
- 「放映设置 → 清除截图」保留文字。票根翻面后点「那天晚上 → 清除这一场」删除整场。发布自己的副本时不要包含 state/、密钥或个人截图。

## 从源码构建

```sh
npm ci
npm run build
npm start
```

界面在 cloud/ui，后端使用 Node 内置模块。Vue 的许可见 THIRD-PARTY-VUE.txt。示例仓库不提供影片、字幕或第三方字体。

## 使用许可

欢迎自己搭建、和朋友一起看电影，也欢迎非商业修改和分享。分享时请注明修改，保留版权和许可声明，并继续采用[本项目的非商业许可](LICENSE)。

**未经权利人事先书面授权，禁止商用。** 这包括售卖源码或成品、收费代部署、付费会员、广告变现和集成到商业产品中。改名或修改代码后也适用。

Commercial use requires prior written permission. Noncommercial use, modification and sharing are welcome under the [license](LICENSE).

本许可从本次变更起适用。此前按 MIT 发布的内容仍适用原授权。第三方组件沿用各自许可，详见 [Vue 许可声明](THIRD-PARTY-VUE.txt)。
