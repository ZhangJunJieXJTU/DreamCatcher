# iOS 技术文档 (Technical Specifications)

## 1. 架构设计说明 (Architecture Design)

本项目将采用 **MVVM (Model-View-ViewModel)** 架构，结合 **SwiftUI** 的声明式特性和 **SwiftData** 的持久化能力。

### 架构分层
*   **Presentation Layer (View)**: 负责 UI 渲染和用户交互。使用 SwiftUI。
*   **Business Logic Layer (ViewModel)**: 负责状态管理、数据转换和业务逻辑。使用 `@Observable` 宏。
*   **Data Layer (Model/Service)**: 负责数据持久化和网络请求。使用 SwiftData 和 URLSession。

```mermaid
graph TD
    View[SwiftUI View] <--> ViewModel[ViewModel (@Observable)]
    ViewModel <--> Service[API Service]
    ViewModel <--> Database[SwiftData Context]
    Service <--> OpenAI[OpenAI API]
    Database <--> Storage[Local Storage / CloudKit]
```

## 2. 模块接口定义 (Module Interfaces)

### A. 梦境数据模型 (Dream Model)
```swift
import SwiftData

@Model
class DreamItem {
    var id: UUID
    var date: Date
    var originalText: String // 语音转录原文
    var optimizedPrompt: String // AI 优化后的 Prompt
    var imageUrl: String // 本地文件路径
    var interpretation: String // 梦境解析
    var story: String // 梦境故事
    
    init(...) { ... }
}
```

### B. 语音识别服务 (Speech Service)
```swift
class SpeechManager: ObservableObject {
    @Published var transcript: String = ""
    @Published var isRecording: Bool = false
    @Published var audioLevel: Float = 0.0 // 用于可视化
    
    func startRecording() async throws
    func stopRecording()
    func checkPermissions() async -> Bool
}
```

### C. AI 服务 (Dream Service)
```swift
struct DreamGenerationService {
    func optimizePrompt(input: String) async throws -> String
    func generateImage(prompt: String) async throws -> URL // 返回生成的图片临时 URL
    func analyzeDream(input: String) async throws -> (interpretation: String, story: String)
}
```

### D. 画廊模块 (Gallery Module)
*   **功能定位**: 提供沉浸式的梦境图像浏览体验，区别于日历的时间轴视角，画廊更强调视觉冲击和情感回顾。
*   **核心特性**:
    *   **瀑布流布局 (Masonry/Staggered Grid)**: 适应不同比例的梦境图片。
    *   **沉浸式浏览**: 点击进入全屏查看模式，支持左右滑动切换。
    *   **情感分类**: 根据 AI 分析的情绪标签（如：焦虑、愉悦、神秘）进行筛选。
*   **技术实现**:
    *   使用 `LazyVGrid` 或自定义 Layout 实现瀑布流。
    *   使用 `MathedGeometryEffect` 实现从缩略图到全屏的平滑转场。

## 3. 数据流程图 (Data Flow)

1.  **录入阶段**:
    *   用户按住按钮 -> `SpeechManager` 捕获音频 -> 实时更新 `transcript` -> 用户点击确认。
2.  **处理阶段**:
    *   `DreamViewModel` 接收文本 -> 调用 `DreamGenerationService` (并行) ->
        *   Task 1: 文本 -> GPT-3.5 -> 优化 Prompt -> Pollinations.ai -> 下载图片 -> 保存至 Documents 目录。
        *   Task 2: 文本 -> GPT-3.5 -> 解析与故事。
    *   UI 显示加载动画 (`StarTrackView`)。
3.  **保存阶段**:
    *   所有数据准备就绪 -> 创建 `DreamItem` -> `modelContext.insert(item)` -> 自动持久化。

## 4. 第三方库集成方案 (Libraries)

为了保持 App 轻量且利用原生优势，尽量减少第三方库依赖。

| 功能 | 推荐库 / 原生方案 | 原因 |
| :--- | :--- | :--- |
| **网络请求** | **URLSession** (原生) | Swift 的 async/await 网络请求已非常强大，无需 Alamofire。 |
| **图片加载** | **Kingfisher** | 强大的图片缓存、预加载和处理库，优于原生 `AsyncImage`。 |
| **UI 图标** | **SF Symbols** (原生) | 系统内置 5000+ 图标，矢量适配，无需集成 Lucide。 |
| **Markdown 渲染** | **SwiftUI-Markdown** | 如果需要渲染复杂的 AI 返回文本格式。 |
| **3D 渲染** | **SceneKit** (原生) | 性能好，包体积小。 |

## 5. 性能优化建议 (Performance Optimization)

1.  **图片资源管理**:
    *   Pollinations.ai 生成的图片可能较大。下载后应使用 `UIImageJPEGRepresentation` 进行压缩（如 0.7 质量）再写入磁盘。
    *   列表页加载图片时，使用 Kingfisher 的 `downsampling` 功能，避免 OOM (内存溢出)。
2.  **后台任务**:
    *   AI 生成可能耗时较长（10-20秒）。建议使用 `BSBackgroundAppRefreshTask` 或简单的 `Task.detached` 确保即使用户切到后台，生成任务也能完成。
3.  **列表渲染**:
    *   日历和历史记录列表必须使用 `LazyVGrid` 和 `LazyVStack`，确保只有屏幕内的视图被渲染。
4.  **粒子系统**:
    *   `SceneKit` 的粒子系统应在页面消失 (`onDisappear`) 时暂停渲染，以节省电量。

## 6. AI 接口配置与密钥 (AI Configuration & Secrets)

> ⚠️ **安全警告**: 本部分包含敏感的 API 密钥信息。在真实的 iOS 生产环境中，**绝对禁止**将密钥硬编码在代码中。以下配置仅用于原型开发和内部测试。

### A. 文本生成与分析 (OpenAI Compatible API)
本项目使用兼容 OpenAI 协议的第三方中转服务。

*   **API Base URL**: `https://yinli.one/v1`
*   **Model**: `gpt-3.5-turbo`
*   **API Key**: `sk-If5mjsjccL3mjtLbo0tDu9dtyeVXHkwcDBCjIwFN5qKx2Z9K`

**Swift 实现示例**:
```swift
let config = OpenAIConfiguration(
    apiKey: "sk-If5mjsjccL3mjtLbo0tDu9dtyeVXHkwcDBCjIwFN5qKx2Z9K",
    host: "yinli.one",
    scheme: "https"
)
// 建议创建一个名为 Secrets.swift 的文件并添加到 .gitignore 中来存放此 Key
```

### B. 图像生成 (Pollinations.ai)
使用无需鉴权的公开接口进行图像生成。

*   **URL Template**: 
    ```
    https://image.pollinations.ai/prompt/{encoded_prompt}?width=1080&height=720&seed={random_int}&nologo=true
    ```
*   **参数说明**:
    *   `prompt`: 经过 AI 优化的英文提示词 (需 URL Encode)
    *   `width/height`: 图片尺寸 (建议 1080x720)
    *   `seed`: 随机种子 (0-10000)，确保每次生成不同
    *   `nologo`: `true` (隐藏水印)

### C. iOS 工程配置建议
为了安全管理密钥，建议在 iOS 工程中采用以下方式之一：

1.  **Configuration Settings File (.xcconfig)**:
    *   创建 `Debug.xcconfig` 和 `Release.xcconfig`。
    *   添加 `OPENAI_API_KEY = sk-If5...`。
    *   在 `Info.plist` 中引用 `$(OPENAI_API_KEY)`。
    *   将 `.xcconfig` 文件添加到 `.gitignore`。

2.  **Secrets.swift (简单方案)**:
    *   创建 `Secrets.swift` 结构体：
        ```swift
        enum Secrets {
            static let openAIKey = "sk-If5mjsjccL3mjtLbo0tDu9dtyeVXHkwcDBCjIwFN5qKx2Z9K"
            static let baseURL = "https://yinli.one/v1"
        }
        ```
    *   **务必**将 `Secrets.swift` 添加到 `.gitignore`，防止推送到公共仓库。
