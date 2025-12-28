# iOS 移植代码分析报告 (Code Analysis Report)

## 1. 现有代码兼容性评估 (Compatibility Assessment)

### 总体架构
当前项目基于 **React + TypeScript + Vite**，属于典型的单页应用 (SPA)。iOS 原生开发通常使用 **Swift + SwiftUI**。两者的编程范式（声明式 UI）高度相似，这大大降低了逻辑迁移的难度，但底层 API 和渲染机制完全不同，代码无法直接复用。

### 核心模块评估

| 模块 | 当前实现 (Web) | iOS 兼容性 | 风险等级 |
| :--- | :--- | :--- | :--- |
| **UI 渲染** | HTML/CSS/Tailwind | **不兼容**。需重写为 SwiftUI Views。 | 高 |
| **状态管理** | Zustand (Global Store) | **部分概念通用**。需迁移至 `@Observable` / `SwiftData`。 | 中 |
| **语音识别** | Web Speech API | **不兼容**。需迁移至 `SFSpeechRecognizer`。 | 高 |
| **AI 处理** | OpenAI SDK (JS) | **逻辑通用**。需替换为 Swift 网络请求或 Swift SDK。 | 低 |
| **图片生成** | html2canvas | **不兼容**。需迁移至 `ImageRenderer`。 | 高 |
| **3D 背景** | Three.js (WebGL) | **不兼容**。需迁移至 `SceneKit` 或 `Metal`。 | 极高 |
| **数据存储** | localStorage | **不推荐**。需迁移至 `SwiftData` 或 `CoreData`。 | 中 |

---

## 2. 需要重写的组件 (Components to Rewrite)

### A. 视图层 (Views)
1.  **`RecordingView.tsx` -> `DreamRecordingView.swift`**
    *   **挑战**: 替换 Web Audio API 可视化逻辑。iOS 需使用 `AVAudioRecorder` 获取音频振幅数据来驱动 UI 动画。
2.  **`ProcessingView.tsx` -> `DreamProcessingView.swift`**
    *   **挑战**: 动画效果迁移。Web 端使用 Framer Motion 实现的 "Star Track" 动画需使用 SwiftUI 的 `withAnimation` 和 `RotationEffect` 重写。
3.  **`PostcardView.tsx` -> `PostcardView.swift`**
    *   **挑战**: 布局系统差异。Web 使用 Flexbox/Grid，SwiftUI 使用 `VStack`/`HStack`/`ZStack`。需重新实现拍立得风格的 UI 布局。
4.  **`CalendarView.tsx` -> `DreamCalendarView.swift`**
    *   **挑战**: 日历逻辑。建议直接使用 iOS 16+ 的 `UICalendarView` 组件，配合自定义 `UICalendarSelectionSingleDateDelegate`。

### B. 逻辑层 (Logic/Hooks)
1.  **`useSpeechRecognition.ts`**
    *   **重写方案**: 创建 `SpeechManager` 单例类，封装 `SFSpeechRecognizer` 和 `AVAudioEngine`。
2.  **`useDreamStore.ts`**
    *   **重写方案**: 创建 `DreamDataService`，使用 SwiftData 的 `@Model` 定义 `Dream` 实体，替代简单的 JSON 存储。

### C. 基础设施 (Infrastructure)
1.  **`ParticleBackground.tsx`**
    *   **重写方案**: 这是最复杂的迁移点。建议使用 **SceneKit** 创建粒子系统 (`SCNParticleSystem`)，这比在 iOS 上手动实现 WebGL (OpenGL ES/Metal) 要简单得多，且性能更好。

---

## 3. Swift/Objective-C 移植方案 (Porting Plan)

### 阶段一：基础架构搭建
*   **语言**: Swift 5.9+
*   **UI 框架**: SwiftUI (iOS 17+)
*   **架构模式**: MVVM (Model-View-ViewModel)
    *   **Model**: SwiftData 实体 (`DreamItem`)
    *   **View**: SwiftUI 视图
    *   **ViewModel**: 负责业务逻辑（如调用 OpenAI，处理语音状态）

### 阶段二：核心功能实现
1.  **网络层**: 使用 `async/await` + `URLSession` 封装 OpenAI API 调用。
2.  **语音层**: 实现 `SpeechRecognizer` 类，处理权限申请和实时回调。
3.  **数据层**: 配置 `ModelContainer`，实现增删改查。

### 阶段三：UI/UX 还原
1.  **动画**: 使用 SwiftUI 的 `.phaseAnimator` (iOS 17) 还原复杂的加载动画。
2.  **明信片**: 使用 `ImageRenderer(content: view).uiImage` 将 SwiftUI 视图导出为图片，并调用 `UIActivityViewController` 进行原生分享。

### 关键风险点 (Risk Analysis)
1.  **API Key 安全**: 当前 Web 端直接调用 OpenAI API。iOS 端应用极易被逆向工程提取 Key。
    *   **缓解**: 必须搭建后端代理服务，或在 App 中使用混淆技术（非完美方案）。
2.  **iCloud 同步**: iOS 用户期望数据在设备间同步。
    *   **建议**: 开启 SwiftData 的 CloudKit 自动同步功能。
