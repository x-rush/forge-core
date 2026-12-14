# forge-core

[![npm](https://img.shields.io/npm/v/@x-rush/forge-core?color=5DEFFF&label=npm)](https://www.npmjs.com/package/@x-rush/forge-core)

**The shared zero-dependency core behind [image-forge](https://github.com/x-rush/image-forge), [video-forge](https://github.com/x-rush/video-forge) and [music-forge](https://github.com/x-rush/music-forge).** One file, no dependencies, vendored into each skill with a sha256 lock.

It exists because the same three problems were being solved three times: talking to fal's queue and Replicate's predictions API, turning catalogue *text* into a usable price, and harvesting endpoint schemas without a token.

```bash
npm i @x-rush/forge-core        # or: deno add npm:@x-rush/forge-core
```

```js
import { createFal, createReplicate, falActualCost, estimateUsd, harvestFal } from './forge-core.mjs';

const fal = createFal({ apiKey: process.env.FAL_KEY });
const { task_id, urls, actual_cost_usd } = await fal.generate({ endpoint, body });   // real charge when the provider reports usage.cost
const rep = createReplicate({ apiKey: process.env.REPLICATE_API_TOKEN });
await rep.generate({ slug, body });                                                 // official models + Prefer: wait + Files API
```

What is in it:

| Area | Exports |
|---|---|
| Transports | `createFal`, `createReplicate`, `parseFalUrls`, `parseReplicateOutput`, `probeFalAuth`, `probeReplicateAuth` |
| Money | `falActualCost`, `parsePerSecond`, `parsePerImage`, `parseImageGrid`, `promoInfo`, `isTokenPricing`, `estimateUsd`, `calibrateModelPrice` |
| Harvesting (no token) | `harvestFalEndpoint`, `harvestFal`, `harvestReplicateSlug`, `normalizeOpenapi`, `normalizeReplicateSchema` |
| Registry | `syncFalRegistry`, `checkRegistryAgainstSchemas` |

Auth probes are read-only by design: fal is checked with a status request for a fake task id (401 = bad key, 404 = good key) and Replicate with `/v1/account` — neither can submit a job, so neither can be billed.

Vendoring: each skill ships `lib/forge-core.mjs` plus `lib/forge-core.sha256` and `lib/FORGE_CORE_COMMIT`; `scripts/sync-core.mjs` refreshes them and each skill's `verify.mjs` asserts the hash.

Run `node test/run.mjs` for the self-test. MIT.

By [@xrushai](https://x.com/xrushai) · [x-rush.ai](https://x-rush.ai)

---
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

```bash
npm i @x-rush/forge-core        # or: deno add npm:@x-rush/forge-core
```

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
