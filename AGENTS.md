# IJIA School Account Center Agent Instructions

本文件用于指导 编码代理 在本仓库中生成、修改和解释代码时遵循统一约定。

## Pull Request 相关

- Review PR 时，一律使用中文进行评论和沟通。

## 项目概况

- 语言主要为 TypeScript，使用 pnpm 12 workspace 管理依赖，使用 oxfmt 格式化。
- 前端位于 `fe/`，使用 React、TanStack Router、Ant Design、Vite。
- 后端位于 `be/`，使用 Node.js 26 + Hono。
- 前后的接口共享类型与 DTO 位于 `dto/`。
- 单元测试使用 Vitest，E2E 使用 Playwright。

## 生成代码的基本原则

- 优先保持现有实现风格，做最小、聚焦的修改，不要无关重构。
- 优先修复根因，不要只做表层规避。
- 除非用户明确要求，否则不要随意调整目录结构、公共 API、文件命名或大面积重排代码。
- 生成代码时优先补全现有模块，而不是引入新的抽象层。
- 如果已有同类实现，优先参考并复用现有模式、工具函数、类型定义和测试写法。

## 代码风格

- 使用 ES Module 风格的 TypeScript。
- 仅在逻辑不直观时添加简短注释，不要写解释变量赋值这类低价值注释。
- 尽量复用现有类型，避免随意引入 `any`。
- 常量对象可使用 `as const`。
- 保持现有导入风格与路径别名，例如前端/后端常见的 `@/`，测试中的 `#test/`。

## 前端约定

- 前端代码放在 `fe/` 下，优先沿用现有 React 组件、路由和请求层组织方式。
- UI 优先使用 Ant Design 与现有页面组件风格，避免无必要地引入新的 UI 框架。
- 路由相关改动优先遵循 TanStack Router 现有结构。
- 浏览器逻辑中注意 SSR/SPA 区分，避免直接写出与当前入口模式冲突的代码。
- 请求、状态、Provider、路由等能力优先放入已有目录，不重复造轮子。

## 后端约定

- 后端代码放在 `be/src/` 下，接口实现优先遵循现有 Hono 路由组织结构。
- 新接口或 DTO 变更时，注意同步检查 `dto/`、接口类型导出和调用侧是否需要更新。
- 优先复用现有 SQL 工具、fixture、test util 和路由挂载模式。
- 错误处理、资源关闭、启动逻辑等基础设施代码应与现有入口风格保持一致。

## 测试与验证

- 修改后端接口、数据处理、权限逻辑时，优先补充或更新 Vitest 测试。
- 修复 bug 时，优先添加能复现问题的测试用例。
- 如果新增接口，理想情况下应补充对应的 API 测试。
- 前端复杂逻辑至少提供可验证的使用方式、边界条件或必要测试建议。

## SQL 与数据库访问

- 使用 @asla/pg 0.3.0。优先使用 @/db/statement.ts 的 sql 模板绑定参数。复杂查询和批量 INSERT 可以使用 @asla/yoursql，使用 statement 包装可信语句。
- 表名、列名、排序和函数名只能使用固定标识符或白名单。不要把外部输入当作原始 SQL，也不要用 String 对象绕过参数绑定。
- query 返回延迟读取器。按结果语义调用 rows、row、firstRow、rowCount 或 execute 一次。firstRow 空结果返回 null。
- 多步写入优先在同一事务顺序执行，复用调用方已有的事务。使用 await using 管理事务，成功后显式 commit。使用 using 管理 borrow 返回的独占连接。
- 复用 @ijia/school-db/db 的表类型和常量。数据库定义由 school_db 的 sql/init 维护。

## 数据库测试

- 使用 Vitest 和现有 test/fixtures/db_connect.ts。通过 @ijia/school-db/testlib 建立独立测试库，保留资源释放与借出连接检查。
- PG_URL 只指向 postgres 管理库，用于登录和创建或删除本轮临时库。禁止连接 ijia、复用固定测试库、修改管理库或集群角色。
- 业务查询和初始化仅在新建的随机测试库执行。结束时只清理本轮资源。Redis 测试键使用隔离前缀，禁止清空实例。
