# forge-core

forge 家族（image-forge / video-forge / music-forge）共用的**零依赖**基础层：通道传输、价格解析、schema 采集、registry 同步与校验助手。

不发布 npm 包；各 skill 以 **vendoring** 方式使用（`lib/forge-core.mjs` + sha256 锁），因此克隆即用、无需安装。

## 模块

| 导出 | 作用 |
|---|---|
| `createFal()` | fal 队列传输：`generate / resume / cancel`；错误带 `phase/status/retryable`（submit 阶段失败可切换通道） |
| `createReplicate()` | Replicate predictions 传输：`generate / resume / cancel / uploadFile`；`Prefer: wait=60`、429/5xx 退避、413 提示 |
| `parseFalUrls / parseReplicateOutput` | 统一解析图片与视频输出 |
| `parsePerSecond / parseImageGrid / parsePerImage / promoInfo / isTokenPricing / calibrateModelPrice` | 目录价文本解析（按秒/按张/促销按到期日反推全价/token 计费/质量×分辨率二维价） |
| `estimateUsd` | 按 price tiers / multipliers / duration / `video_in` 估价 |
| `harvestFalEndpoint / harvestFal` | 匿名抓取 fal 模型页内嵌 OpenAPI（desc 不截断）+ `pricingInfoOverride`，免 token |
| `harvestReplicateSlug` | 匿名抓取 Replicate 公开页 schema + `billingConfig`，免 token |
| `syncFalRegistry` | 把采集结果同步回 registry（params / required / schema 状态 / 价格） |
| `checkRegistryAgainstSchemas` | registry ↔ schema ↔ 价格档一致性断言（供各 skill 的 `verify.mjs` 复用） |

## 使用（在 skill 中）

```js
import { createFal, createReplicate } from '../lib/forge-core.mjs';
const fal = createFal();               // { generate, resume, cancel }
const rep = createReplicate();         // { generate, resume, cancel, uploadFile }
```

传输层返回统一形状 `{ task_id, urls, metrics?, raw }`，由 skill 映射成 `images[]` 或 `video_url`。

## 维护流程

1. 在本仓库修改 `forge-core.mjs`，跑 `node test/run.mjs`。
2. 在 skill 仓库运行 `node scripts/sync-core.mjs`（读取同级 `../forge-core/forge-core.mjs`，写入 `lib/forge-core.mjs` + `lib/forge-core.sha256`）。
3. skill 的 `verify.mjs` 会校验 vendored 副本与 sha256 锁一致。

## 许可

MIT
