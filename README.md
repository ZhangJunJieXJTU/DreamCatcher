# 🌌 Dream Catcher (捕梦网)

> 捕捉潜意识的低语，将梦境编织成永恒的数字艺术。

**Dream Catcher** 是一个结合了生成式 AI、心理学分析与沉浸式交互的梦境记录与可视化平台。它通过语音识别捕捉你的梦境，利用 AI 进行深度心理分析，并将其转化为独特的视觉艺术作品。

![Dream Catcher Banner](https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=2568&auto=format&fit=crop)

## ✨ 核心功能

### 1. 🎙️ 语音织梦 (Voice Recording)
*   **实时转录**: 利用 Web Speech API，只需按住按钮讲述梦境，系统即可实时转换为文字。
*   **手动修订**: 支持对识别结果进行手动编辑和补充，确保梦境细节的准确性。
*   **声波可视化**: 动态的声波反馈，提供沉浸式的录音体验。

### 2. 🧠 AI 深度解析 (Deep Analysis)
*   **多维分析**: 内置 GPT-3.5 驱动的心理分析引擎，从荣格心理学角度解读梦境符号。
*   **行动建议**: 根据梦境内容，提供 3 条具体的日常行动指南，帮助连接潜意识与现实生活。
*   **叙事重构**: 将碎片化的梦境片段重写为第一人称的诗意独白。

### 3. 🎨 梦境可视化 (Dream Visualization)
*   **Prompt Engineering**: 自动将梦境文本转化为专业的 Stable Diffusion 绘画提示词。
*   **实时生成**: 调用 Pollinations.ai 接口，秒级生成 8K 分辨率的超现实主义梦境插画。

### 4. 📅 梦境日历 (Dream Calendar)
*   **持久化存储**: 梦境数据自动保存到本地 (Local Storage)，隐私安全。
*   **时光回溯**: 通过月视图日历查看过往梦境，点亮每一个有梦的日子。

### 5. 💌 明信片工坊 (Postcard Studio)
*   **所见即所得**: 内置强大的明信片编辑器。
*   **个性化定制**: 支持滤镜（梦幻、黑白、鲜艳等）、字体切换及背景图片替换。
*   **高清输出**: 生成标准 148mm × 100mm 比例的高清明信片，支持下载分享。

## 🛠️ 技术栈

*   **前端框架**: [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vitejs.dev/)
*   **状态管理**: [Zustand](https://github.com/pmndrs/zustand) (包含 Persist 中间件)
*   **UI/动画**: 
    *   [Tailwind CSS](https://tailwindcss.com/) - 实用优先的 CSS 框架
    *   [Framer Motion](https://www.framer.com/motion/) - 强大的动画库
    *   [Lucide React](https://lucide.dev/) - 精美的图标库
*   **AI 集成**: 
    *   [OpenAI API](https://openai.com/) - 文本生成与分析
    *   [Pollinations.ai](https://pollinations.ai/) - 图像生成
*   **工具库**:
    *   `html2canvas` - DOM 转图片
    *   `three.js` / `@react-three/fiber` - 3D 粒子背景

## 🚀 快速开始

### 环境要求
*   Node.js >= 16.0.0
*   npm 或 yarn

### 安装步骤

1.  **克隆仓库**
    ```bash
    git clone https://github.com/your-username/dream-catcher.git
    cd dream-catcher
    ```

2.  **安装依赖**
    ```bash
    npm install
    ```

3.  **配置环境变量**
    在 `src/components/ui/ProcessingView.tsx` 中配置您的 OpenAI API Key (注意：生产环境请使用后端代理)。

4.  **启动开发服务器**
    ```bash
    npm run dev
    ```
    打开浏览器访问 `http://localhost:5173`。

## 📖 使用指南

1.  **进入**: 点击首页麦克风开始，或点击右上角日历查看历史。
2.  **记录**: 允许麦克风权限，讲述您的梦境；或直接输入文本。
3.  **解析**: 等待星轨动画完成，AI 将为您生成梦境报告。
4.  **保存**: 在结果页点击“存入日历”保存记录。
5.  **分享**: 点击“生成明信片”，制作独一无二的梦境卡片分享给朋友。

## 🔒 隐私说明

本项目所有梦境数据（文本、图片链接、分析结果）均存储于用户浏览器的 **Local Storage** 中，未上传至任何中心化数据库。请勿随意清除浏览器缓存，以免数据丢失。

## 📄 许可证

[MIT License](LICENSE) © 2024 Dream Catcher
