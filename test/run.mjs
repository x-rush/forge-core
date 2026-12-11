#!/usr/bin/env node
// forge-core 自检：价格解析/估价（用真实 fal 目录价文本样本；不联网）
import assert from 'node:assert/strict';
import { calibrateModelPrice, estimateUsd, parsePerSecond, falActualCost, probeFalAuth, probeReplicateAuth } from '../forge-core.mjs';

const samples = {
  wan30: ['For every second of video you generate, you will be charged **$0.05** **480p**, **$0.10** **720p**, or **$0.20** **1080p**. For example, a **5s** video at **720p** will cost **$0.50**.'],
  h3: ['Video costs **$0.05** per second at **480p**, **$0.06** per second at **768p**, **$0.13** per second at **2K** and **$0.16** per second at **4K**.'],
  h3max: ['Billing is calculated per second of video generated. Through **October 31, 2026**, the **35%** promotional discount applies: **$0.0325** at **480p**, **$0.052** at **768p**, and **$0.104** at **1080p** per second.'],
  omni11: ['Billing is calculated per second of output video, by resolution. For **360p**, your request will cost **$0.03** per second; for **720p**, **$0.10** per second; for **1080p**, **$0.15** per second; and for **4K**, **$0.30** per second.'],
  nb21: ['Text/thinking tokens (per 1M): **$1.764** input, **$8.823** output. Image tokens (per 1M): **$1.764** input, **$35.294** output.'],
  grok: ['Your request will cost **$0.04** (low) or **$0.06** (medium) per image for 1K, and **$0.06** (low) or **$0.08** (medium) per image for 2K.'],
};

const tiers = (texts) => calibrateModelPrice(texts, { kind: 'per_second', tiers: [] }).price.tiers;
assert.deepEqual(tiers(samples.wan30).map((t) => [t.criteria.resolution, t.usd]), [['480p', 0.05], ['720p', 0.1], ['1080p', 0.2]]);
assert.deepEqual(tiers(samples.h3).map((t) => [t.criteria.resolution, t.usd]), [['480p', 0.05], ['768p', 0.06], ['2k', 0.13], ['4k', 0.16]]);
assert.deepEqual(tiers(samples.h3max).map((t) => [t.criteria.resolution, t.usd]), [['480p', 0.05], ['768p', 0.08], ['1080p', 0.16]]);
assert.deepEqual(tiers(samples.omni11).map((t) => [t.criteria.resolution, t.usd]), [['360p', 0.03], ['720p', 0.1], ['1080p', 0.15], ['4k', 0.3]]);
assert.equal(calibrateModelPrice(samples.nb21, null).source, 'token');
assert.equal(tiers(samples.grok).length, 4);
assert.equal(estimateUsd({ kind: 'per_image', tiers: [{ criteria: { quality: 'medium', resolution: '1K' }, usd: 0.06 }] }, {}, { quality: { default: 'medium' }, resolution: { default: '1K' } }), 0.06);
assert.equal(estimateUsd({ kind: 'per_second', tiers: [{ criteria: { resolution: '480p' }, usd: 0.05 }] }, { resolution: '480p' }, {}, { n: 1, duration: 5 }), 0.25);
assert.ok(parsePerSecond(samples.wan30[0])?.length === 3);
assert.equal(falActualCost({ usage: { cost: 0.0413468 } }), 0.0413468);
assert.equal(falActualCost({ usage: {} }), null);
assert.equal(falActualCost({}), null);
// 鉴权探测：无 key 时必须立刻返回 missing_key（不发网络请求）
const pf = await probeFalAuth({});
assert.equal(pf.ok, false);
assert.equal(pf.reason, 'missing_key');
const pr = await probeReplicateAuth({});
assert.equal(pr.ok, false);
assert.equal(pr.reason, 'missing_key');
console.log('✅ forge-core self-test passed');
