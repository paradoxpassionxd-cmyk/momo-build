# MOMO 猫猫桌宠

Windows 10 / 11 桌面宠物，灰白长毛猫，基于 Tauri 2 + Vite。

## 功能

- 无边框透明窗口，始终置顶，不占任务栏
- 左键拖动、双击挥爪、右键菜单（坐好 / 走一走 / 睡觉 / 挥挥爪 / 隐藏 / 退出）
- 10 种姿势随机待机，定时在桌面上左右走动，长时间无操作自动蜷睡
- 关闭窗口只是隐藏到托盘，托盘左键或菜单可重新唤出

## 素材

`public/assets/` 下为 10 张透明背景 WebP 素材（448×448）：

`sitting_front`、`sitting_three_quarter`、`curious_head_tilt`、`happy_eyes_closed`、`grooming_or_idle`、`lying_alert`、`sleep_curled`、`paw_up_play`、`walking`、`back_view`

## 本地开发

```bash
npm install
npm run tauri dev
```

## 打包 Windows 安装包

```bash
npm run tauri -- build --bundles nsis
```

产物位于 `src-tauri/target/release/bundle/nsis/*.exe`。

需要 Rust（MSVC 工具链）、Node 18+ 与 Windows 10/11 SDK。
