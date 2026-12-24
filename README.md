# 四级智学

[开始练习](https://czs-kong.github.io/CET4-Study/)

英语四级自主练习，覆盖词汇、听力、阅读、写作和翻译。支持初测、专项练习、错题本、备考偏好和学习报告。题目用于练习，不代表官方试卷。

无需注册。记录保存在当前浏览器，清除站点数据会删除记录。四道听力题使用随站发布的英文 MP3，由 Sound 按题目原文合成。支持暂停、继续和单独打开音频。

## 本地构建

使用 Node.js，运行 `npm ci` 和 `npm run build`。将 `docs/` 作为静态目录通过 HTTP 提供访问。GitHub Pages 使用 main 分支的 docs 目录。

独立静态版源自 [EduMultiAgent](https://github.com/LUCAS-LI21/EduMultiAgent) 的四级学习界面改造。使用 React、Phosphor Icons 和 esbuild。
