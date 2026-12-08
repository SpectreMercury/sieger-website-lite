# Sieger Content Studio

后台地址：`/admin`。数据库为 GCP Cloud SQL PostgreSQL（2026-11-28 从 Neon 迁入），图片存放在 Google Cloud Storage。
管理员邮箱：`sales@sieger-global.com`。密码只保存在私密环境配置，不进入代码仓库。

## 配置

本地复制 `.env.example` 为 `.env.local`，填写数据库与管理员配置；当前迁移配置保存在 `.env.migration.local`，脚本会自动加载。该文件已被 Git 忽略。不要将其中密码、连接字符串或 API secret 提交到仓库或发到聊天里。

- `VITE_CMS_MODE=remote`：使用网站自身的 `/api/cms/*` 接口。
- `DATABASE_URL`：PostgreSQL 连接字符串。生产库在 GCP 项目 `project-260819-4` 的 Cloud SQL 实例 `sieger-billing-pg`（asia-southeast1，与账单系统共用实例），数据库 `sieger_cms`，用户 `sieger_cms`，强制 SSL。连接字符串只保存在 Vercel 环境变量中。
- 代码仍兼容 `NEON_DATABASE_URL`（存在时优先于 `DATABASE_URL`）；Neon 资源已删除，不要再设置该变量。
- `CMS_ADMIN_EMAIL`、`CMS_ADMIN_PASSWORD`：初始化管理员，密码至少 16 字符。

执行 `npm run cms:bootstrap` 创建表结构、管理员和仓库中随网站发布的文章。脚本可重复运行，不覆盖已有内容，也不会在部署时重设已有账号的密码。

## 图片存储

文章封面与正文图片存放在 GCP 项目 `project-260819-4` 的存储桶 `gs://sieger-website-media`（ASIA 多区域，公开只读，删除后保留 7 天可恢复）。

- 上传流程：后台向 `/api/cms/media` 申请 10 分钟有效的 V4 签名 URL，浏览器直接 `PUT` 到存储桶。存储桶 CORS 只允许 `https://www.sieger-global.com`、`https://sieger-global.com`、`https://sieger-global-website.vercel.app` 和 `http://localhost:5173` 上传；Vercel 预览部署的地址不在其中，新增后台访问地址时需用 `gcloud storage buckets update gs://sieger-website-media --cors-file=…` 同步。签名绑定文件类型（JPG/PNG/WebP/GIF）和大小（≤ 6 MB），篡改即被 GCS 拒绝；只有已登录管理员能申请。
- 无长期密钥：Vercel 函数用自身 OIDC 令牌，通过 Workload Identity Federation（池 `vercel`、提供方 `sieger-global-website`，仅限 Error404 团队的该项目）模拟服务账号 `sieger-media-uploader`，再用 IAM signBlob 签名。该服务账号只有这个存储桶的写入权限。
- 前台图片经 Vercel 图片优化（`/_vercel/image`）按尺寸输出 WebP/AVIF，配置在 `vercel.json` 的 `images`。
- 默认值写在 `server/media-storage.js`；如需更换，可用 `GCS_MEDIA_BUCKET`、`GCP_SERVICE_ACCOUNT_EMAIL`、`GCP_PROJECT_NUMBER`、`GCP_WORKLOAD_IDENTITY_POOL_ID`、`GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID` 覆盖。
- 本地 `npm run dev` 需先 `vercel env pull .env.local` 取得开发环境 OIDC 令牌（有效期 12 小时）。

执行 `npm run dev` 预览。Vite 开发服务已支持 CMS 接口。本地纯预览可设 `VITE_CMS_MODE=local`，内容仅保存在当前浏览器。

## 部署和管理员恢复

官网部署在 Vercel 的 **Error404** Pro 团队（scope：`error404-486a4a2d`），项目为 `sieger-global-website`。2026-10-21 已将项目和环境变量从原团队转入该团队；2026-11-28 数据库迁到 Cloud SQL，原 Neon 资源已删除。生产地址为 `https://sieger-global-website.vercel.app`。

新环境首次部署前确认绑定：

```sh
npx vercel link --yes --project sieger-global-website --scope error404-486a4a2d
npx vercel deploy --prod --scope error404-486a4a2d
```

Vercel 生产环境需要 `DATABASE_URL` 和管理员配置；图片上传无需额外密钥。构建流程先运行 `npm run cms:bootstrap`，再构建页面。生产环境缺少数据库或管理员初始化变量时会中止构建。

登录使用 HttpOnly、SameSite=Strict Cookie，生产环境额外启用 Secure。会话有效期 7 天，退出时立即撤销；数据库只保存会话令牌的摘要和 scrypt 密码哈希。登录尝试使用数据库计数，持续过多尝试会限制 15 分钟。未登录访客只能取得已发布文章的正文和翻译；草稿和已归档文章仅返回 slug/status，以正确隐藏仓库中同 slug 的默认文章。

需要重置密码时，先在私密配置中设置新 `CMS_ADMIN_PASSWORD`，执行 `npm run cms:reset-admin`。此操作同时撤销该管理员的所有旧会话。更新 Vercel 中同名生产变量，使配置与数据库一致。

## 原数据库内容恢复

网站源码中的文案、案例、文章和多语言兜底内容继续可用。原 Supabase 已无法连接，旧后台新增内容及上传的图片需要从原项目恢复或备份取回，不能凭新数据库重建。

可恢复原 PostgreSQL 连接时，在私密配置中填写 `SOURCE_DATABASE_URL`，然后：

```sh
mkdir -p cms-backups
npm run cms:transfer -- --export cms-backups/original.json
npm run cms:transfer -- --import cms-backups/original.json
```

导出包括官网内容、文章、翻译与 Gemini 设置，文件权限为 0600；不导出账号或会话。导入在事务中执行，更新同 ID 内容。不要将备份提交到 Git。旧 Supabase 图片 URL 需要在取回原文件后重新上传 Cloudinary，数据库导入不会自动复制图片文件。

AI 多语言功能继续使用后台的 Gemini 设置。旧设置无法取回时，需要在“AI 多语言”中重新填写自己的 Gemini API Key。

## 验证

```sh
npm test
npm run build
TEST_DATABASE_URL=postgresql://USER@127.0.0.1:PORT/sieger_cms_test npm test
```

数据库集成测试只接受本机独立的 `*_test` 数据库。覆盖真实 SQL、登录/退出/到期、跨站请求阻止、访客写入阻止、草稿及翻译权限、图片签名和登录频率限制。

`supabase-cms.sql` 保留为原系统恢复参考，不再用于新系统初始化。
