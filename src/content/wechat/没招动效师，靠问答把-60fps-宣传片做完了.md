---
title: 没招动效师，靠问答把 60fps 宣传片做完了
date: '2026-12-28'
tags: []
description: 最近在准备 Songless（我的猜歌 iOS App）的 App Store 审核与上线预热。
cover: /media/images/articles/ai-overseas-20261226/01-cover.png
---
![01-cover](/media/images/articles/hyperframes-skill-60fps/01-cover.png)

> 先说结论：告别不可控的文生视频（Sora/Runway）和繁重的 AE。HeyGen 开源的 HyperFrames 官方直接提供了 `/product-launch-video` 等开箱即用的 AI Skill，你甚至不需要懂一行前端代码，回答 AI 的几个问题，它就能自动生成分镜、写好代码并渲染出 4K 宣传片。

---

最近在准备 **Songless**（我的猜歌 iOS App）的 App Store 审核与上线预热。

功能做完后，遇到了独立开发最头疼的坎：**产品宣发视频与启动动效**。

用现成的 AI 文生视频（如 Runway、Sora 等）试了一圈，结果惨不忍睹——**UI 界面全被扭曲、文字全是乱码、按钮变形，根本没法用于严肃的产品演示**。

后来我盯上了 HeyGen 开源的 **HyperFrames**（`heygen-com/hyperframes`）。

最爽的是，我根本没有去啃底层的 HTML 或 GSAP 代码，而是直接用了它官方内置的 **AI Skills**。

我只是在对话框里敲了一个 `/product-launch-video`，回答了 AI 抛出的 3 个简短问题（产品是做什么的、主色调、想要什么风格），**剩下的所有事情——分镜设计、代码编排、音效卡点、静态校验、4K 渲染——全是 AI 全自动跑完的。**

几分钟后，一个 60fps、像素级对齐的丝滑 App 启动宣传片就躺在我的输出目录里了。

今天把这套「傻瓜式 Skill」的用法和它官方提供的几个核心技能拆解分享给大家。

---

## 一、为什么是 HyperFrames？从"大模型抽卡"到"代码级精准"

很多人用 AI 做视频，第一反应都是找文生视频大模型（Diffusion Model）。但做过产品宣发的人都知道，文生视频模型在真实商业场景有致命硬伤：

1. **不可控**：文字必糊，App UI 必变形，无法精准还原真实产品功能；
2. **无法微调**：想把第 3 秒的一句文案改掉，或者把背景颜色微调一下，大模型只能整段重抽卡，永远抽不出同一张脸；
3. **声画割裂**：音效和画面的点击动作几乎不可能做到毫秒级卡点。

而 HeyGen 开源的 **HyperFrames** 从根上换了思路：**它是用 HTML + TailwindCSS + GSAP 来写视频的**。

```
传统 AI 视频逻辑（Diffusion）：
Prompt → 概率扩散抽卡 → 画面扭曲 / 文字乱码 / 无法修改

HyperFrames + 官方 Skill 逻辑（Deterministic）：
回答几个问题 → AI 自动调用 Skill 编排代码 → 无头浏览器逐帧截取 → 100% 像素级精准 MP4
```

因为底层是纯代码，所以文字绝对高清锐利、UI 绝对 1:1 还原，并且想改哪一秒的文案，直接改对应的一行代码重新渲染就行，十几秒出片。

![02-compare](/media/images/articles/hyperframes-skill-60fps/02-compare.png)

---

## 二、官方核心 Skill 盘点：你只需要知道这几个入口

HyperFrames 最聪明的地方，在于它没有让用户去手动从 0 敲 HTML，而是把视频制作的专业工作流封装成了一套 **Agent Skills**。

我们在日常做独立产品时，最常用到的是以下几个：

### 1. `/product-launch-video`（产品发布与 App 宣发神器 ⭐⭐⭐）
- **适用场景**：SaaS 演示、App 上线宣传片、网站功能 Reveal、商业推广。
- **工作方式**：你只需要丢给它一个产品网址、一段功能介绍或几张截图，它会自动完成**网页资产抓取、设计规范（Design Tokens）提取、分镜剧本（STORYBOARD.md）规划、代码编写与最终渲染**。

### 2. `/general-video` 或 `/hyperframes`（通用视频总控）
- **适用场景**：不知道选哪个工作流，或者想做非标准形态的动态视频（如教程讲解、幻灯片、动态图表）。
- **工作方式**：它是整个 HyperFrames 的智能路由器。它会通过“意图访谈”跟你聊几句，根据你的目标自动派发给底层的对应子技能。

### 3. `/media-use`（音视频与素材管理管家）
- **适用场景**：自动解决背景音乐（BGM）、音效（SFX）、品牌 Logo、配音 TTS。
- **工作方式**：做视频最烦找无版权 BGM 和点击音效。这个 Skill 会自动从音频库里检索风格匹配的音乐，并精确卡在画面的转场和按钮点击处。

---

## 三、Songless 宣发视频实战：一问一答，5 分钟出片

给我的猜歌 App **Songless** 做宣发视频时，真实的交互简单到令人发指：

### Step 1：呼叫 Skill
在支持 Agent 的终端或 IDE 里，直接输入：
```text
/product-launch-video 帮我给 Songless 做一个 15 秒的 App Store 预热和启动视频
```

### Step 2：回答 AI 的 3 个确认问题
Skill 启动后，会自动进入简短的意图对齐流程，AI 问了我 3 个问题：

![03-questions](/media/images/articles/hyperframes-skill-60fps/03-questions.png)
1. **产品核心卖点是什么？**
   *我：“极简音乐猜歌，听前奏猜歌名，给音乐爱好者玩的。”*
2. **期望的视觉风格与配色？**
   *我：“暗黑极简风，Slate-950 背景 + Indigo 荧光色，配一点流光微晕。”*
3. **分镜节奏有何偏好？**
   *我：“0~3s Logo 亮相，3~11s 手机模型展示猜歌声波与点击交互，11~15s 结尾下载标语，节奏轻快。”*

### Step 3：AI 全自动接管执行

回答完这几个问题后，我就没再管了。AI 在后台自动完成了以下流水线：

![04-pipeline](/media/images/articles/hyperframes-skill-60fps/04-pipeline.png)

```
[Intent Locked] 锁定 BRIEF.md 需求规范
   ↓
[Storyboard] 自动生成分镜脚本：Intro (0-3s) → Gameplay (3-11s) → Outro (11-15s)
   ↓
[Design Spec] 自动配置 Tailwind 色值与排版规则
   ↓
[Code Gen] 编写模块化 HTML 与 GSAP 时间线（自动挂载 BGM 和 Ding 击中音效）
   ↓
[Auto Lint] 自动运行 `npx hyperframes check` 确保 0 报错
   ↓
[Render] 自动调用无头浏览器，无损导出 60fps 的 4K MP4！
```

几分钟后，终端提示完成，我在本地直接点开导出的 MP4，画质锐利、动效极为丝滑，音乐与点击音效卡点分毫不差。

---

## 四、如果想微调？一句话搞定

以前找人做视频，改个字幕或换个背景颜色，沟通成本极高。

而在 HyperFrames 的工作流里，因为底层是代码，微调只需要动动嘴：

- **改文案**：“*把第 12 秒的标语改成‘音乐记忆力挑战’*” → AI 直接修改对应的 HTML 文本，重新 render（耗时 10 秒）。
- **换音效**：“*点击选项时的 Ding 音效再清脆一点*” → AI 自动替换 `<audio>` 素材重新对齐。
- **做多语言/多尺寸**：“*帮我复制一份 9:16 竖屏版用于小红书/TikTok，并生成日文版*” → AI 批量改写配置，一键批量输出多份视频。

---

## 五、写在最后

在做独立产品的过程中，**不要把时间浪费在低频、高门槛的边缘技能上**。

![05-quote](/media/images/articles/hyperframes-skill-60fps/05-quote.png)

我们不需要人人成为 AE 大神，也不需要去忍受文生视频模型的不可控抽卡。

HeyGen 开源的 **HyperFrames** 把复杂的视频制作，封装成了 **人人都能通过问答调用的 AI Skill**：
- 它保留了 Web 技术栈（HTML/CSS）的高精度与灵活性；
- 同时通过 Agent Skill 抹平了所有技术门槛。

如果你也在做自己的独立产品，正愁没有宣传视频，强烈建议在你的 AI Agent 里装上这套 Skill 试一试。

