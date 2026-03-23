---
name: weibo-operations
version: 1.0.0
description: "微博运营助手 | Weibo Operations. 实时抓取微博热点话题、分析对标账号发帖风格与热度、生成运营方案。使用 OpenClaw browser tool 直连真实 Chrome，复用微博登录状态。专注娱乐圈热点追踪账号运营。"
author: douwe
platforms:
  - openclaw
tags:
  - weibo
  - social-media
  - entertainment
  - content-operations
  - browser-automation
---

# Weibo Operations — 微博运营助手

娱乐圈热点追踪账号的专业运营工具。**使用 OpenClaw browser tool 直连你的真实 Chrome，复用微博登录状态，无需重新扫码。**

---

## 快速开始

**只需3步：**

1. 在 Chrome 中访问 weibo.com 并登录你的账号

2. 在 OpenClaw 中使用此 skill，browser tool 会自动使用你的真实 Chrome

3. 开始运营：抓热搜、分析账号、发布内容

## 功能概览

| 功能 | 说明 |
|------|------|
| 热点抓取 | 实时获取微博热搜榜、娱乐榜、话题榜 |
| 对标分析 | 分析竞品账号的发帖风格、热度、互动数据 |
| 策略生成 | 基于分析结果生成可落地的运营方案 |
| 内容发布 | 复用已有浏览器登录状态，自动发布微博 |
| 账号管理 | 查看数据、粉丝互动管理 |

**浏览器复用：** 直接连接你已打开的 Chrome，不启动新浏览器，不重复登录。

---

## ⚠️ 强制规则：必须使用 user profile

**必须使用 OpenClaw 的 browser tool，带 `profile="user"` 参数：**

```
使用 browser tool
  - profile: "user"
  - 操作: navigate / screenshot / evaluate 等
```

**绝对禁止：**
- `puppeteer.launch()` / `playwright.launch()` — 启动隔离浏览器
- `browser tool` 不带 profile 或 profile="openclaw" — 会使用隔离浏览器

**为什么：** `profile="user"` 会使用你真实 Chrome 的 cookies 和登录状态，`profile="openclaw"` 是独立的隔离浏览器，没有你的微博登录态。

---

## 触发词

**激活此skill的关键词：**
- "运营微博"
- "微博热点"
- "对标账号分析"
- "娱乐圈热搜"
- "微博发帖"
- "分析竞品"
- "生成运营方案"
- "用我的微博浏览器"
- "在我当前的浏览器操作微博"

---

## 工作流程

### 所有浏览器操作的通用步骤

```
1. 使用 browser tool，profile="user"
2. navigate 到目标页面
3. 执行操作 (抓取/分析/发布)
4. screenshot 确认结果 (可选)
```

---

### 1. 热点话题抓取

**必须连接到已有浏览器再抓取，禁止启动新浏览器。**

访问微博热搜页面，获取当前热点话题：

```
目标URL: https://s.weibo.com/top/summary
备选: https://weibo.com/hot/realtime
```

**抓取内容：**
- 热搜榜单 (排名、话题、热度值)
- 娱乐榜 (明星相关热点)
- 超话排行
- 实时上升热点

**数据输出格式：**
```markdown
## 微博热搜榜

| 排名 | 话题 | 热度 |
|------|------|------|
| 1 | #某明星新剧# | 1250万 |
| 2 | #某综艺开播# | 980万 |

## 娱乐榜热点

- #某某明星恋情曝光# 🔥
- #某某演唱会官宣#
```

---

### 2. 对标账号分析

**必须连接到已有浏览器再分析，禁止启动新浏览器。**

分析指定账号的发帖规律和内容策略：

**分析维度：**

1. **发帖频率**
   - 日均发帖数
   - 最佳发帖时间段
   - 周期性规律

2. **内容类型分布**
   - 文字类 vs 图片类 vs 视频类
   - 原创 vs 转发
   - 话题标签使用数量

3. **热度分析**
   - 平均点赞/评论/转发数
   - 爆款内容特征
   - 互动率计算

4. **风格标签**
   - 人设定位 (专业型/亲和型/幽默型)
   - 语言特点 (简短精炼/长文深度/网络用语)
   - 配图风格

**分析输出模板：**
```markdown
## @账号名 运营分析报告

### 基础数据
- 粉丝数：XXX万
- 置顶微博点赞：X万
- 日均发帖：X条

### 发帖规律
- 黄金时段：9:00-10:00, 12:00-13:00, 21:00-22:00
- 频率特征：工作日X条/天，周末X条/天
- 话题标签：平均每次X个

### 内容类型分布
- 原创图文：60%
- 转发互动：25%
- 视频内容：15%

### 热度分析
- 平均点赞：X万
- 平均评论：X千
- 平均转发：X千
- 爆款率：XX%

### 人设风格
- 定位：XXXX
- 语言风格：XXXX
- 特色标签：XXXX

### 可借鉴点
1. XXXXX
2. XXXXX
3. XXXXX
```

---

### 3. 运营策略生成

基于热点和对标分析，生成具体可执行的运营方案：

**输出包含：**

1. **选题方向**
   - 结合当前热点的选题建议
   - 差异化角度推荐

2. **内容方案**
   - 标题公式
   - 正文结构
   - 配图建议
   - 话题标签组合

3. **发布时机**
   - 最佳发布时间
   - 持续运营节点

4. **互动策略**
   - 预判评论区问题
   - 引导互动话术

**策略输出模板：**
```markdown
## 微博运营方案

### 选题方向
基于当前热点「XXX」，推荐以下选题：

1. **角度A** - XXXXXX
   - 差异化：XXXX
   - 预计热度：高/中/低

2. **角度B** - XXXXXX

### 内容模板

**标题：** #XXX# XXXXX | XXXXX

**正文结构：**
第一段：热点引入 (50字)
第二段：观点输出 (100字)
第三段：互动引导 (20字)

**话题标签：**
#娱乐圈# #热点追踪# #XXX# #XXX#

**发布时间：**
XX:00 (黄金时段)

### 预期效果
- 预计点赞：X千-X万
- 预计评论：X百-X千
- 互动率：XX%

### 备选预案
若热点「XXX」持续发酵，24小时后跟进角度：XXXX
```

---

### 4. 浏览器自动化操作 (使用 user profile)

**核心设计：** 使用 OpenClaw 的 browser tool，带 `profile="user"` 直连你的真实 Chrome，直接复用微博登录状态。

**前置准备：**
1. 在 Chrome 中打开 weibo.com 并登录
2. 确保 Chrome 处于正常运行状态

**支持的操作：**

| 操作 | browser tool 参数 |
|------|-----------------|
| 打开页面 | browser tool, profile="user", action=navigate, url=目标URL |
| 获取页面内容 | browser tool, profile="user", action=evaluate, script=提取逻辑 |
| 截图 | browser tool, profile="user", action=screenshot |
| 点击元素 | browser tool, profile="user", action=click, selector=CSS选择器 |
| 输入文本 | browser tool, profile="user", action=type, text=内容 |
| 滚动页面 | browser tool, profile="user", action=scroll, direction=down/up |

**正确调用方式：**
```
browser tool
  profile: "user"
  action: "navigate"
  url: "https://weibo.com"
```

**错误调用（隔离浏览器，无登录态）：**
```
browser tool
  action: "navigate"        # ❌ 缺少 profile，默认用 openclaw 隔离浏览器
  url: "https://weibo.com"

browser tool
  profile: "openclaw"       # ❌ openclaw 是隔离浏览器，没有你的登录态
  action: "navigate"
  url: "https://weibo.com"
```

**发布微博流程：**
```
1. browser tool (profile="user", navigate, url=weibo.com)
2. browser tool (profile="user", click, selector=发布框选择器)
3. browser tool (profile="user", type, text=内容)
4. browser tool (profile="user", click, selector=发布按钮选择器)
5. browser tool (profile="user", screenshot) # 确认发布成功
```

**元素定位优先级：**
1. `data-click-area` 属性 (微博主推的定位方式)
2. `class` 包含特定关键词
3. XPath 备用方案

**错误处理：**
- 页面显示未登录 → 用户需要先在 Chrome 中登录微博
- 操作无响应 → screenshot 截图查看当前页面状态
- 发布失败 → 提示用户手动发布

---

### 5. 账号数据分析

**定期输出报告：**
- 粉丝增长趋势
- 内容表现排行
- 互动率变化
- 与对标账号对比

---

## 热点行业标签参考

娱乐圈热点账号常用分类：

| 分类 | 示例话题 |
|------|---------|
| 明星动态 | #某某官宣# #某某新剧# #某某恋情# |
| 综艺热点 | #某某综艺名# #某某嘉宾# |
| 影视资讯 | #电影票房# #某某奖项# #红毯造型# |
| 音乐现场 | #某某演唱会# #某某新歌# |
| 时尚娱乐 | #某某代言# #某某封面# |
| 八卦爆料 | #某某回应# #某某否认# |

---

## 内容风格指南

### 娱乐号运营风格

**人设定位：**
- 专业娱乐编辑形象
- 第一时间跟进热点
- 观点鲜明但客观

**语言风格：**
- 简洁有力，标题党适度
- 网络用语适当使用
- 情绪共鸣制造

**配图风格：**
- 高清明星图
- 梗图/表情包
- 数据截图

**发布时间：**
| 时段 | 适合内容 |
|------|---------|
| 06:00-08:00 | 早间娱乐新闻 |
| 12:00-14:00 | 午间热点跟进 |
| 18:00-20:00 | 黄金时段爆点 |
| 21:00-23:00 | 深度分析/长文 |

---

## 使用说明

**无需任何配置**，只要你的 Chrome 已经登录了微博，直接使用即可。

**使用方法：**
在 OpenClaw 中提出你的需求，例如"帮我分析 @娱乐扒皮王 这个账号的运营策略"，我会通过 browser tool (profile="user") 打开你的 Chrome 进行操作。

---

## 注意事项

1. **登录状态** - 使用你 Chrome 的登录状态，确保 Chrome 中微博已登录
2. **频率限制** - 发帖频率建议不超过10条/天，避免账号异常
3. **内容合规** - 遵守微博社区规范，避免敏感内容
4. **热点时效** - 热点话题具有时效性，建议发现后2小时内发布
5. **profile 参数** - 每次使用 browser tool 都要带 profile="user"，不能省略

---

## 常见问题

| 问题 | 原因 | 解决方法 |
|------|------|----------|
| 页面显示未登录 | browser tool 未使用 profile="user" | 检查是否漏了 profile="user" 参数 |
| 隔离浏览器弹出 | 用了 profile="openclaw" 或没写 profile | 必须明确写 profile="user" |
| 操作无效 | 元素选择器变更 | 使用 screenshot 截图查看当前状态 |
| 微博登录失效 | Chrome 中重新登录了 | 确保 Chrome 中微博处于登录状态 |

---

## 使用示例

**用户：** "帮我分析一下@娱乐扒皮王这个账号的运营策略"

**执行步骤：**
1. 使用 browser tool，profile="user"，navigate 到 `https://weibo.com/娱乐扒皮王`
2. 滚动加载帖子数据 (scroll action)
3. 使用 evaluate 获取帖子数据
4. 分析发帖频率、内容类型、互动数据
5. 生成分析报告

**用户：** "最近有什么娱乐圈热点可以蹭？"

**执行步骤：**
1. browser tool (profile="user", navigate, url=weibo.com 或热搜页)
2. browser tool (profile="user", evaluate) 抓取热搜数据
3. 筛选娱乐相关热点
4. 推荐蹭热点角度和内容方案

---

*专注娱乐圈热点运营，让每条微博都有价值*
