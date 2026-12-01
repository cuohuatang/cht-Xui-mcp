# 加入 CLAUDE.md / AGENTS.md 的 watch-loop 指令片段

把下面内容追加到项目的 `CLAUDE.md` 或 `AGENTS.md`（按你用的 agent 选一个）：

```markdown
## Agentation UI 反馈循环

当我说 "watch mode" 或 "agentation watch" 时，调用 agentation_watch_annotations 并循环。
每收到一条标注：

1. 调用 agentation_acknowledge(annotationId)，标记处理中。
2. 用标注里的 elementPath 作为 grep 目标，在代码库中定位对应元素/组件。
3. 按 comment 做最小范围的修改。
4. 调用 agentation_resolve(annotationId, "改动摘要")，标记已解决。
5. 回到第 1 步继续监听，直到我说停止或达到超时。

注意事项：
- 只改 comment 明确指出的问题，不做额外重构。
- 每次 resolve 附上简短摘要，便于回溯。
- 如果 elementPath 定位不到代码，用 nearbyText / cssClasses 辅助 grep，仍找不到则 reply 询问我。
```

可选：被动 hook 模式（所有平台通用）——用 hook 把 `agentation_get_all_pending` 的结果自动追加到每条用户消息，无需显式说 watch mode。具体 hook 写法按各 agent 平台的 hook 规范实现。

