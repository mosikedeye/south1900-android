# 南看台 · SOUTH 1900

独立开发的非官方拜仁球迷 Android 应用。此仓库保存 v3.3.1 的**源码恢复备份**，不是未经改动的原始 Android 工程。

## 恢复范围和来源

- `app/src/main/assets/site/`：直接从已交付的 v3.3.1 APK 提取的 HTML、CSS、JavaScript、JSON 和图片；179 个文件与 APK 内对应文件逐字节一致。这部分是真实发布时的前端源文件。
- `app/src/main/java/`：原始 Android DEX 采用 [JADX 1.5.7](https://github.com/skylot/jadx/releases/tag/v1.5.7) 恢复出的 Java 代码（原生 WebView 容器、提醒服务、版本核验、阵容同步等）。反编译结果不保证与原始手写源码一致。
- `app/src/main/res/` 和 `AndroidManifest.xml`：从同一 APK 解码恢复的资源及清单。
- `build.gradle`、`settings.gradle`、`app/build.gradle`：JADX 生成的 Gradle 工程模板，尚未验证可以重新编译；含反编译警告的代码需人工校核。
- `recovery-reference/R.java.txt`：恢复出的资源 ID 参考；不参与构建（正常构建时 R 由 Android Gradle Plugin 生成）。

APK 版本：3.3.1（versionCode 11），包名 `cn.redhome.fanhub`，最低 Android 8.0（API 26），目标 SDK 35。
原始 APK SHA-256：`40274b8e37d7e31a003f7c550ad9e08fe4746ad2413144a83421e9682ff05260`。

## 功能

比赛中心（赛程、比分、赛后统计），阵容、球员档案与同位置雷达对比，历史数据、首发预测、新闻、荣誉、个人看台、比赛提醒、日历导出、主题及素材专区。

## 如何查看

只查看前端：在根目录执行 `python -m http.server 8080 --directory app/src/main/assets/site`，浏览器打开 `http://localhost:8080`。依赖 Android 原生桥接的功能在浏览器中不一定可用。原生工程需要 Android SDK 35 和兼容 Gradle/AGP，并需要修复及验证恢复源码后才可重新构建。此仓库不宣称原生构建通过。

## 安全与素材

未包含 APK 签名私钥、GitHub 凭证、Gradle 本地配置或原签名元数据。更新公钥是 APK 内用于验签的公开材料；私钥不在仓库中。若需覆盖安装，须使用原签名私钥重新签名，不能从 APK 反推出私钥。

数据来源和摄影授权保留在应用的来源说明中；俱乐部队徽、球员肖像和部分照片的公开发行权需另行核对。本项目非俱乐部官方出品，当前整理仅用于私有 GitHub 备份。
