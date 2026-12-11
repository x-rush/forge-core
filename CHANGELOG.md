# Changelog

## v1.2.0 — 2026-12-11

- `falActualCost()`：从 fal 响应提取 `usage.cost`（真实 USD 扣费），`createFal().generate/resume` 返回 `actual_cost_usd`
- `checkRegistryAgainstSchemas()` 返回 `checked`（供各 skill 统计断言数）
- 自检新增 falActualCost 三态断言


## 1.1.0 — 2026-12-10
- 初始抽取：fal/Replicate 传输、价格解析（促销反推/token/二维价）、harvest（fal/replicate 免 token）、registry 同步、校验助手。
- `checkRegistryAgainstSchemas` 返回已检查操作数。
