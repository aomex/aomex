<p align="center">
  <img src="./aomex-avatar.jpg" width="128" alt="aomex" />
</p>

<h1 align="center">aomex</h1>

<p align="center">类型安全的 Node.js 框架。同一套中间件，同时写 Web 与 Console。</p>

<p align="center">
  <a href="https://aomex.js.org">文档</a>
</p>

<p align="center">
  <img src="https://img.shields.io/node/v/%40aomex%2Fcommon?logo=node.js" alt="node version" />
  <img src="https://img.shields.io/npm/dependency-version/%40aomex%2Fcommon/peer/typescript?logo=typescript" alt="npm peer typescript version" />
  <img src="https://img.shields.io/github/actions/workflow/status/aomex/aomex/lint.yml?branch=main&label=lint&logo=eslint" alt="lint" />
  <img src="https://img.shields.io/github/actions/workflow/status/aomex/aomex/test.yml?branch=main&label=test&logo=vitest" alt="test" />
  <img src="https://img.shields.io/codecov/c/github/aomex/aomex?logo=codecov" alt="Codecov" />
  <img src="https://img.shields.io/github/license/aomex/aomex?logo=open-source-initiative" alt="License" />
</p>

# 特性

- **TypeScript 贯穿**：路由参数、请求体、中间件上下文到业务代码，类型可推导、可跳转
- **同一套中间件模型**：Web HTTP 与 Console 指令共用组合与挂载方式
- **开箱能力**：校验、鉴权、缓存、日志出口、限流、压缩、CORS、OpenAPI / AsyncAPI 等按需安装
- **WebSocket**：Channel / room，可选 ws、Socket.IO 传输与 Redis 多机广播
- **定时与运维**：Cron 调度、访问日志、异步链路追踪，和业务服务生命周期对齐
- **Kafka**：主题单独声明；Web 里生产，Console 里按目录登记消费组，随服务关停断开
- **i18n**：错误与文案可多语言，框架内置能力同样走语言包

# 安装

使用脚手架一键安装

```bash
pnpm create aomex
yarn create aomex
npm create aomex
```

# 应用平台

| Name                          | Version                                             | Desc           |
| ----------------------------- | --------------------------------------------------- | -------------- |
| [web](./packages/web)         | ![npm](https://img.shields.io/npm/v/@aomex/web)     | Web 接口服务   |
| [console](./packages/console) | ![npm](https://img.shields.io/npm/v/@aomex/console) | 控制台指令服务 |

# 中间件

| Name                                                        | Version                                                            | Platform        | Desc                 |
| ----------------------------------------------------------- | ------------------------------------------------------------------ | --------------- | -------------------- |
| [compress](./packages/compress)                             | ![npm](https://img.shields.io/npm/v/@aomex/compress)               | web             | 压缩响应内容         |
| [cors](./packages/cors)                                     | ![npm](https://img.shields.io/npm/v/@aomex/cors)                   | web             | 跨域请求共享         |
| [csrf](./packages/csrf)                                     | ![npm](https://img.shields.io/npm/v/@aomex/csrf)                   | web             | CSRF 防护            |
| [abuse](./packages/abuse)                                   | ![npm](https://img.shields.io/npm/v/@aomex/abuse)                  | web / websocket | 滥用计数与封禁       |
| [helmet](./packages/helmet)                                 | ![npm](https://img.shields.io/npm/v/@aomex/helmet)                 | web             | 设置安全报文         |
| [pretty-json](./packages/pretty-json)                       | ![npm](https://img.shields.io/npm/v/@aomex/pretty-json)            | web             | 美化响应输出         |
| [serve-static](./packages/serve-static)                     | ![npm](https://img.shields.io/npm/v/@aomex/serve-static)           | web             | 静态文件服务         |
| [response-time](./packages/response-time)                   | ![npm](https://img.shields.io/npm/v/@aomex/response-time)          | web             | 设置服务响应时长报文 |
| [rate-limit](./packages/rate-limit)                         | ![npm](https://img.shields.io/npm/v/@aomex/rate-limit)             | web / websocket | 请求限速             |
| [rate-limit-redis-store](./packages/rate-limit-redis-store) | ![npm](https://img.shields.io/npm/v/@aomex/rate-limit-redis-store) | web / websocket | 请求限速 Redis 存储  |
| [etag](./packages/etag)                                     | ![npm](https://img.shields.io/npm/v/@aomex/etag)                   | web             | 设置 etag 报文       |
| [cron](./packages/cron)                                     | ![npm](https://img.shields.io/npm/v/@aomex/cron)                   | console         | 定时任务             |
| [async-trace](./packages/async-trace)                       | ![npm](https://img.shields.io/npm/v/@aomex/async-trace)            | 任意            | 异步逻辑链路追踪     |

# WebSocket

| Name                                                                      | Version                                                                   | Desc                                 |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------ |
| [websocket](./packages/websocket)                                         | ![npm](https://img.shields.io/npm/v/@aomex/websocket)                     | WebSocket 实时通道（Channel / room） |
| [websocket-ws-transport](./packages/websocket-ws-transport)               | ![npm](https://img.shields.io/npm/v/@aomex/websocket-ws-transport)        | 标准 ws 传输层                       |
| [websocket-socket-io-transport](./packages/websocket-socket-io-transport) | ![npm](https://img.shields.io/npm/v/@aomex/websocket-socket-io-transport) | Socket.IO 传输层                     |
| [websocket-redis-hub](./packages/websocket-redis-hub)                     | ![npm](https://img.shields.io/npm/v/@aomex/websocket-redis-hub)           | 多机房间与广播的 Redis Hub           |

# 日志

| Name                                                              | Version                                                               | Desc                         |
| ----------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------- |
| [logger](./packages/logger)                                       | ![npm](https://img.shields.io/npm/v/@aomex/logger)                    | 日志与内置出口               |
| [logger-sentry-transport](./packages/logger-sentry-transport)     | ![npm](https://img.shields.io/npm/v/@aomex/logger-sentry-transport)   | Sentry 出口                  |
| [logger-telegram-transport](./packages/logger-telegram-transport) | ![npm](https://img.shields.io/npm/v/@aomex/logger-telegram-transport) | Telegram Bot 出口            |
| [access-log](./packages/access-log)                               | ![npm](https://img.shields.io/npm/v/@aomex/access-log)                | 访问日志（HTTP / WebSocket） |

# 缓存

| Name                                                                  | Version                                                         | Desc         |
| --------------------------------------------------------------------- | --------------------------------------------------------------- | ------------ |
| [cache](./packages/cache)                                             | ![npm](https://img.shields.io/npm/v/@aomex/cache)               | 缓存服务     |
| [cache-memory](./packages/cache/src/adapters/cache-memory-adapter.ts) | `@aomex/cache/memory`                                           | 内存适配器   |
| [cache-file](./packages/cache/src/adapters/cache-file-adapter.ts)     | `@aomex/cache/file`                                             | 文件适配器   |
| [cache-redis](./packages/cache-redis-adapter)                         | ![npm](https://img.shields.io/npm/v/@aomex/cache-redis-adapter) | Redis 适配器 |

# 身份认证

| Name                                                                    | Version                                                       | Desc                          |
| ----------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------- |
| [auth](./packages/auth)                                                 | ![npm](https://img.shields.io/npm/v/@aomex/auth)              | 身份认证统一入口              |
| [auth-bearer](./packages/auth/src/strategies/auth-bearer-strategy.ts)   | `@aomex/auth/bearer`                                          | Bearer Token 策略             |
| [auth-api-key](./packages/auth/src/strategies/auth-api-key-strategy.ts) | `@aomex/auth/api-key`                                         | API Key 策略                  |
| [auth-session](./packages/auth/src/strategies/auth-session-strategy.ts) | `@aomex/auth/session`                                         | Cookie 会话策略               |
| [auth-jwt](./packages/auth-jwt-strategy)                                | ![npm](https://img.shields.io/npm/v/@aomex/auth-jwt-strategy) | Json Web Token 策略           |
| [oauth2-client](./packages/oauth2-client)                               | ![npm](https://img.shields.io/npm/v/@aomex/oauth2-client)     | OAuth 2.0 / OIDC 授权码客户端 |

# 文档

| Name                                                    | Version                                                        | Desc                                                     |
| ------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------- |
| [openapi-generator](./packages/openapi-generator)       | ![npm](https://img.shields.io/npm/v/@aomex/openapi-generator)  | 根据接口生成 openapi{.json,.yaml} 文件                   |
| [swagger-ui](./packages/swagger-ui)                     | ![npm](https://img.shields.io/npm/v/@aomex/swagger-ui)         | swagger 文档渲染网页                                     |
| [redoc-ui](./packages/redoc-ui)                         | ![npm](https://img.shields.io/npm/v/@aomex/redoc-ui)           | redoc 文档渲染网页                                       |
| [scalar-ui](./packages/scalar-ui)                       | ![npm](https://img.shields.io/npm/v/@aomex/scalar-ui)          | scalar 文档渲染网页                                      |
| [asyncapi-generator](./packages/asyncapi-generator)     | ![npm](https://img.shields.io/npm/v/@aomex/asyncapi-generator) | 根据 Channel 生成 AsyncAPI 文档                          |
| [asyncapi-ui](./packages/asyncapi-ui)                   | ![npm](https://img.shields.io/npm/v/@aomex/asyncapi-ui)        | AsyncAPI 文档渲染网页                                    |
| [foca-openapi](https://github.com/foca-js/foca-openapi) | ![npm](https://img.shields.io/npm/v/foca-openapi)              | 根据 openapi{.json,.yaml} 文件生成 TypeScript 请求客户端 |

# 数据

| Name                            | Version                                              | Desc                       |
| ------------------------------- | ---------------------------------------------------- | -------------------------- |
| [prisma](./packages/prisma)     | ![npm](https://img.shields.io/npm/v/@aomex/prisma)   | 从 Prisma 表结构生成验证器 |
| [mongoose](./packages/mongoose) | ![npm](https://img.shields.io/npm/v/@aomex/mongoose) | 与 mongoose 深度集成       |
