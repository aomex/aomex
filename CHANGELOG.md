# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.26.0](https://github.com/aomex/aomex/compare/v4.25.1...v4.26.0) (2026-12-24)

### Bug Fixes

* **prisma:** 可空字段即使有默认值也生成 nullable ([115c25d](https://github.com/aomex/aomex/commit/115c25d699bcf828911e970e8984f3c76c965da0))
* **validator:** 组合器 optional/default 按子规则处理空串和 null ([8281404](https://github.com/aomex/aomex/commit/8281404a8305af4a304328ebec64309d6af4a912))

### Features

* **drizzle:** 新增与 drizzle 深度集成的校验、事务上下文与唯一约束处理 ([3757d71](https://github.com/aomex/aomex/commit/3757d71f5cd86b8b895e28717431af55b3e1fea8))
* **validator:** 新增 refine，并按调用顺序执行 transform ([b5ac16b](https://github.com/aomex/aomex/commit/b5ac16b20bed5d207dfa915d5bd4627a6de4f929))
* **validator:** 新增 uint8array 校验器 ([e484cac](https://github.com/aomex/aomex/commit/e484cac4d920ff2bc1d64d22787589212e78b3cd))


## [4.25.1](https://github.com/aomex/aomex/compare/v4.25.0...v4.25.1) (2026-12-23)

### Bug Fixes

* 发布npm时，未带上多语言包 ([a837920](https://github.com/aomex/aomex/commit/a8379200c9c2356a50787f6f3b8847512b5190b4))

### Performance Improvements

* **cron:** crons 按当前指令加载对应中间件 ([f41c15d](https://github.com/aomex/aomex/commit/f41c15d5cdf6dea03f791fbee7fc84be83afe585))
* **validator:** 日期校验仅在非时间戳解析时加载 luxon ([dca66e0](https://github.com/aomex/aomex/commit/dca66e0e6bf6e33aba60f4ec859bd5c7acb15b82))


# [4.25.0](https://github.com/aomex/aomex/compare/v4.24.0...v4.25.0) (2026-12-22)

### Features

* **cron:** 支持为任务子进程配置 Node 启动参数 ([f0b069e](https://github.com/aomex/aomex/commit/f0b069e34ed70821f2bb860c98a2a3a69b5496aa))

### Performance Improvements

* **prisma:** prismaInput/prismaOutput 改为 getter 懒加载 ([db2f669](https://github.com/aomex/aomex/commit/db2f669ba03d21cd166304714679ad3f2c880f48))


# [4.24.0](https://github.com/aomex/aomex/compare/v4.23.0...v4.24.0) (2026-12-20)

### Bug Fixes

* **cron:** 信号 SIGINT 时断开 stats 连接以正常退出 ([d36e2b5](https://github.com/aomex/aomex/commit/d36e2b568b460af140750b2efde5457c2f999269))

### Features

* **cache:** increment 支持 durationOnCreate 与 durationOnIncrement ([4694176](https://github.com/aomex/aomex/commit/4694176baf226351a31780c7b2f343748157c289))
* **cron:** 任务结束后立刻释放执行槽，同一触发改由周期计数防重跑 ([713c5d6](https://github.com/aomex/aomex/commit/713c5d69c043b2587a6841dd3734d44885e53abb))


# [4.23.0](https://github.com/aomex/aomex/compare/v4.22.0...v4.23.0) (2026-12-18)

### Bug Fixes

* **cron:** 支持 SIGTERM 信号优雅停止定时任务 ([d9111da](https://github.com/aomex/aomex/commit/d9111da9968e1ef40f5845cc7e7d56468ab732f2))

### Features

* **prisma:** 事务内通过原客户端访问时自动进入当前事务 ([e4fed6a](https://github.com/aomex/aomex/commit/e4fed6a518c0e681ac686b9e1910abbbd8a8a61e))
* **prisma:** 新增唯一键冲突中间件与 isDuplicateKey ([4d3a350](https://github.com/aomex/aomex/commit/4d3a350b4e38081dd7ed4f0b53000a8645cec14f))


# [4.22.0](https://github.com/aomex/aomex/compare/v4.21.0...v4.22.0) (2026-12-16)

### Features

* **quota:** 新增只读 usage 查询当前窗用量 ([4d6b57b](https://github.com/aomex/aomex/commit/4d6b57bb1d445841b293995ed748deded8217ca2))


# [4.21.0](https://github.com/aomex/aomex/compare/v4.20.2...v4.21.0) (2026-12-16)

### Features

* **cache:** 原子流程支持哈希 ([a81d0d9](https://github.com/aomex/aomex/commit/a81d0d94d2e1d5b4804e087b7c1feb27d44ec503))
* **quota:** 新增时段业务额度包 ([1df4fb3](https://github.com/aomex/aomex/commit/1df4fb38e866d93ed7e9fdd786341704e147813b))


## [4.20.2](https://github.com/aomex/aomex/compare/v4.20.1...v4.20.2) (2026-12-16)

### Bug Fixes

* **web:** 校验失败返回 422，上传解析错误透传客户端状态码 ([b96e710](https://github.com/aomex/aomex/commit/b96e71028c16cda69cd92e4dc34edf119e7c9b99))


## [4.20.1](https://github.com/aomex/aomex/compare/v4.20.0...v4.20.1) (2026-12-15)

### Bug Fixes

* **attempt-limit:** 移除公共 `check` 方法，防止业务用错 ([01b6edc](https://github.com/aomex/aomex/commit/01b6edcdfa6fdb0a165b1be51fae05042fc17842))
* **otp-challenge:** verify 时 `expected.destination` 改为可选，传入收益小 ([1c67760](https://github.com/aomex/aomex/commit/1c6776089ff3086e7e4e0456389bb431f9b5bdc2))
* **otp-challenge:** 验证码前导0可能导致路由校验丢失数字 ([3293dda](https://github.com/aomex/aomex/commit/3293dda0ab2f6143154a18ea01b34979e02435f9))


# [4.20.0](https://github.com/aomex/aomex/compare/v4.19.0...v4.20.0) (2026-12-15)

### Features

* **attempt-limit:** 新增尝试次数限制与撞线冷却 ([c743613](https://github.com/aomex/aomex/commit/c74361311985b5fed5c5485355f7296cb1708278))
* **cache:** 原子流程支持有序集合，限流改为走 Caching ([068c479](https://github.com/aomex/aomex/commit/068c4799adedf32e304269bae99fad801f71265b))
* **cache:** 新增 atomic 多键原子流程并对齐各适配器 ([868a848](https://github.com/aomex/aomex/commit/868a84844d0673acf993d926cddca043b4cf31e6))
* **cache:** 新增方法setIfExists，仅当缓存存在时才成功 ([3c3e4cc](https://github.com/aomex/aomex/commit/3c3e4cc289b5224f16483c4888b05469a9b09219))
* **common:** parseDuration 支持可选的毫秒取整 ([e5831ca](https://github.com/aomex/aomex/commit/e5831ca90928d515c6b15ba03755b0ad29d19a5b))
* **logger:** telegram日志去重合并消息追加计数行并补充多语言翻译 ([95cb9af](https://github.com/aomex/aomex/commit/95cb9af61ada6725d92c6f1d145f262e0fb2f9a6))
* **otp-challenge:** 新增一次性验证码挑战包 ([aaf6415](https://github.com/aomex/aomex/commit/aaf6415f4ba71fb3e422835c1195296db8f1744c))


# [4.19.0](https://github.com/aomex/aomex/compare/v4.18.0...v4.19.0) (2026-12-12)

### Bug Fixes

* **auth:** openapi 未借用 formatError 的格式 ([47a0ddd](https://github.com/aomex/aomex/commit/47a0ddd3a05b245c7adc4090d6de2db0b7b37692))
* **web:** formatError 不再写 OpenAPI responses，仅供 response 借用 ([06d1d1c](https://github.com/aomex/aomex/commit/06d1d1cb446f3356420c7347a7294acb81ca8c3a))
* **web:** 嵌套 formatError 时 OpenAPI 约定键按层压栈恢复 ([e23ff3c](https://github.com/aomex/aomex/commit/e23ff3ca3f631b1abdb4ab29bcc9815a4aff09a5))

### Features

* **cors:** 支持 Origin 主机通配符与 allowLocalhost ([d3ffc7a](https://github.com/aomex/aomex/commit/d3ffc7a4d037f7541e5ec8e2ba7e5eb316cbb658))


# [4.18.0](https://github.com/aomex/aomex/compare/v4.17.0...v4.18.0) (2026-12-12)

### Bug Fixes

* **cron:** 调整默认的卡住时间为 20 分钟 ([5afa574](https://github.com/aomex/aomex/commit/5afa5740b5ac88a77d621f2d93988a4d3261d7eb))

### Features

* **compress:** 升级 compressible 到 3.0，开始压缩 octet-stream ([f1e0acc](https://github.com/aomex/aomex/commit/f1e0acca36ff927dfce69fc81e90018fc0c243f9))
* **validator:** schema.extend 支持按字段映射改写 ([ecc5b8f](https://github.com/aomex/aomex/commit/ecc5b8f7596f851c29d73b451dad9e19d82d762c))


# [4.17.0](https://github.com/aomex/aomex/compare/v4.16.3...v4.17.0) (2026-12-06)

### Bug Fixes

* **web:** formatError OpenAPI 改为 4XX/5XX，避免 default 污染 2xx/3xx ([9b5ae5b](https://github.com/aomex/aomex/commit/9b5ae5b8527edd0b970a12161a6d42e69adf5be9))
* **web:** 成功状态码借用了formatError()的格式 ([2b805f4](https://github.com/aomex/aomex/commit/2b805f44f33e299a886fc5ba076e908fa0cf957f))

### Features

* **internal-tools:** 新增 raceWithTimeout，sleep 支持 DurationInput 与 AbortSignal ([fe947a1](https://github.com/aomex/aomex/commit/fe947a139a8336877e44560b42909a88e71a2d3b))


## [4.16.3](https://github.com/aomex/aomex/compare/v4.16.2...v4.16.3) (2026-12-06)

### Bug Fixes

* **console:** app.exit()无法触发why-running诊断 ([5787cec](https://github.com/aomex/aomex/commit/5787cec3c972d2cc4b642398db4700f3147df883))


## [4.16.2](https://github.com/aomex/aomex/compare/v4.16.1...v4.16.2) (2026-12-06)

### Bug Fixes

* **console:** 执行完任务后未销毁服务 ([77f717f](https://github.com/aomex/aomex/commit/77f717fb1f810ce60aafa8d8999e00d201c72aab))
* **cron:** 子进程颜色输出改为继承父进程环境 ([42d0552](https://github.com/aomex/aomex/commit/42d0552f37bba2fa00af29d17d54f819cb5ec691))
* **cron:** 父/子 进程断开时安全处理 IPC 续期 ([6116f15](https://github.com/aomex/aomex/commit/6116f159b89d64b0f7bfdba1fbc5cc7cdc212d20))
* **logger:** console日志颜色开启条件太严格 ([ae17a6a](https://github.com/aomex/aomex/commit/ae17a6a600f0b73a7365a41290eba5893d9e2abe))


## [4.16.1](https://github.com/aomex/aomex/compare/v4.16.0...v4.16.1) (2026-12-04)

### Bug Fixes

* **middleware:** dependsOn 保留全 optional 的上游 Props ([452dbfb](https://github.com/aomex/aomex/commit/452dbfbcb632fd5c1dc375ed952f712d033a3db9))


# [4.16.0](https://github.com/aomex/aomex/compare/v4.15.0...v4.16.0) (2026-12-04)

### Features

* **logger-telegram-transport:** 优化 dedupe 合并策略 ([c214e72](https://github.com/aomex/aomex/commit/c214e72d743bae4c58fb4f8a9c6b78ed47eabf47))
* **logger:** 添加 cleanStack 选项以清洗错误堆栈信息 ([5c72c93](https://github.com/aomex/aomex/commit/5c72c932d31d0ed0072f0973800f8068d5ae4bc5))


# [4.15.0](https://github.com/aomex/aomex/compare/v4.14.0...v4.15.0) (2026-12-04)

### Bug Fixes

* **cron:** 移除 isAlive 未实现的 maxTimeoutMS 参数 ([f4ab1c2](https://github.com/aomex/aomex/commit/f4ab1c21373bf02f2a5518e1da5341c60c654cad))

### Features

* **cron:** 增设卡住超时时间强制终止定时任务 ([9be454f](https://github.com/aomex/aomex/commit/9be454f2ea05144c1cb082b834f3d7c99641d486))


# [4.14.0](https://github.com/aomex/aomex/compare/v4.13.0...v4.14.0) (2026-12-03)

### Bug Fixes

* **web:** 移除废弃的305状态码 ([e0a163e](https://github.com/aomex/aomex/commit/e0a163e25c481811d58930b3f7cba4e79cfe356a))

### Features

* **web:** 支持 HTTP QUERY 方法（RFC 10008） ([43ed9b4](https://github.com/aomex/aomex/commit/43ed9b40dbf29db54c91e872b2769c0007354d49))
* **web:** 路由 uri 支持数组 ([54fed91](https://github.com/aomex/aomex/commit/54fed9122eee1e578f87713c4ff50ed40fdc2eb1))


# [4.13.0](https://github.com/aomex/aomex/compare/v4.12.0...v4.13.0) (2026-12-01)

### Features

* **prisma:** 移除 definePrismaSchema，生成物直接导出使用 ([d5975e8](https://github.com/aomex/aomex/commit/d5975e8c8e8df72246d0d46f782e65a39513bd57))


# [4.12.0](https://github.com/aomex/aomex/compare/v4.11.0...v4.12.0) (2026-12-01)

### Features

* **common:** combineServices 自登记关停，App 不再传入 services ([0e801ce](https://github.com/aomex/aomex/commit/0e801cecb5b154d11f5d5e4f485385d7e96fc27c))
* **prisma:** 新增 nullToDbNull，写入前将可空 Json 的 null 转为 DbNull ([ec4af54](https://github.com/aomex/aomex/commit/ec4af54725de834b0bfac2767d53abcb51d534b7))


# [4.11.0](https://github.com/aomex/aomex/compare/v4.10.0...v4.11.0) (2026-12-01)

### Bug Fixes

* **console:** 信号关停不再强制 process.exit ([fff6524](https://github.com/aomex/aomex/commit/fff6524c42ae074fc84c9505a6f752cb875f6e83))

### Features

* **cron:** 存在 node.config.json 时向子任务注入 --config-file ([9511417](https://github.com/aomex/aomex/commit/95114178fbdee0ba2e8d7d81b1b0c47e7eb03895))
* **web:** 新增 exit 事件触发机制，框架不再自动执行 process.exit() ([1e9b9f1](https://github.com/aomex/aomex/commit/1e9b9f121b65fbb8bb7b7d1968c115c556c6630a))


# [4.10.0](https://github.com/aomex/aomex/compare/v4.9.0...v4.10.0) (2026-11-30)

### Features

* **web:** response 支持 SSE 事件表声明并收窄 sse().send 类型 ([2d522f7](https://github.com/aomex/aomex/commit/2d522f7d266dd3fa716cf41485dda42631be7ca8))


# [4.9.0](https://github.com/aomex/aomex/compare/v4.8.0...v4.9.0) (2026-11-30)

### Features

* **common:** 更新 OpenAPI 版本至 3.2.0 ([d6e5a1a](https://github.com/aomex/aomex/commit/d6e5a1a4e7b7d3dc9aa151a7ae06b891deba413d))
* **common:** 添加环境变量读取器 ([a54c617](https://github.com/aomex/aomex/commit/a54c6175b574d358a4c24d4bac467769bcea8bf2))
* **validator:** 新增 tuple 元组校验及 rest 尾项支持 ([2b455be](https://github.com/aomex/aomex/commit/2b455be48105dd0240c7d3bcfad64aabf83af7a9))


# [4.8.0](https://github.com/aomex/aomex/compare/v4.7.0...v4.8.0) (2026-11-26)

### Features

* **kafka:** 新增类型安全的 Kafka 生产消费封装 ([2c49117](https://github.com/aomex/aomex/commit/2c49117152b50f3b2125928ed58cf92ff98c485b))


# [4.7.0](https://github.com/aomex/aomex/compare/v4.6.0...v4.7.0) (2026-11-25)

### Bug Fixes

* **cron:** ping的时候重新竞争有可能导致退出中的任务再锁一轮 ([8e2bbd2](https://github.com/aomex/aomex/commit/8e2bbd2b5a0e85aad9f619e5099a0f778c2059bf))

### Features

* **cache:** 以共享 Caching 替代 BaseCacheService，createRemember 绑定实例 ([58595bc](https://github.com/aomex/aomex/commit/58595bcb61e149faa988d4479c3be3b0673ed1eb))
* **logger:** 以 Logger 替代 BaseLoggerService，并统一 lifecycle 失败清门闩 ([6a750d3](https://github.com/aomex/aomex/commit/6a750d3af7068a5ff9805f6cc6549a0da0092bfd))


# [4.6.0](https://github.com/aomex/aomex/compare/v4.5.0...v4.6.0) (2026-11-24)

### Features

* **web,websocket:** 新增 Exact 类型并统一 slot/response/emit/formatError 出站精确匹配 ([cecde1f](https://github.com/aomex/aomex/commit/cecde1fb569b16f518d61efe3c66819622c533b3))
* **web:** envelope.slot 的 get 回调增加 ctx 入参 ([1b4ca75](https://github.com/aomex/aomex/commit/1b4ca756d4023ddd8bc5087dde80c7e18b69ca3e))


# [4.5.0](https://github.com/aomex/aomex/compare/v4.4.0...v4.5.0) (2026-11-24)

### Bug Fixes

* **abuse:** socket 封禁时回推 error 后以 1008 断开连接 ([bd473a5](https://github.com/aomex/aomex/commit/bd473a516c8b7920f9438e24c82c59b8f58cd7cf))

### Features

* **abuse:** createAbuse 拆为 .web()/.socket() 并增加 socket-events 策略 ([3798757](https://github.com/aomex/aomex/commit/37987575bbe13e9f3046f762c9efafab07ed3f75))
* **access-log:** 由 http-access-log 重命名并增加 websocket 访问日志 ([1426d7b](https://github.com/aomex/aomex/commit/1426d7b624b150f94f28b485be29c69e54e87b07))
* **asyncapi-generator:** 从 Channel 生成 AsyncAPI 3 文档 ([ade2777](https://github.com/aomex/aomex/commit/ade2777c06d6aeda85cf2865e2f62d1679302a51))
* **asyncapi-ui:** 初始化 AsyncAPI UI 组件 ([0a25457](https://github.com/aomex/aomex/commit/0a25457a940ff54b12850d73bba2e57282cb9c8a))
* **common:** 添加 AsyncAPI 类型定义 ([afddb02](https://github.com/aomex/aomex/commit/afddb02a113c67979a857dbb5f12f546af7ece44))
* **rate-limit:** 增加websocket限速中间件 ([0412cf7](https://github.com/aomex/aomex/commit/0412cf70208958e932d07e2e496529c7afddd350))
* **websocket:** 新增实时通道，支持 ws、Socket.IO 与 Redis 多机广播 ([b2a1eaa](https://github.com/aomex/aomex/commit/b2a1eaab11b0b720c038f6ea3319895229ce45a0))
* **web:** 关停钩子与 Server 关闭并行 ([2fbf4b6](https://github.com/aomex/aomex/commit/2fbf4b6ef5ae4eb2f5451c1f6ac15b9f6466d423))


# [4.4.0](https://github.com/aomex/aomex/compare/v4.3.0...v4.4.0) (2026-11-22)

### Bug Fixes

* **oauth2-client:** 自动登记 store 生命周期管理 ([59efc94](https://github.com/aomex/aomex/commit/59efc94bf06cc5d2cd9bfbe2279dc6e06acce01b))

### Features

* **cache:** 添加单飞功能以支持并发调用结果共享 ([dc3be88](https://github.com/aomex/aomex/commit/dc3be8843d9039c66afb08d81a072fcfae8eecc9))


# [4.3.0](https://github.com/aomex/aomex/compare/v4.2.0...v4.3.0) (2026-11-21)

### Bug Fixes

* **cache:** memory适配器自增自减保留已有 TTL ([73bfc76](https://github.com/aomex/aomex/commit/73bfc765fa12321cdf304f7b8eae386e76b44341))

### Features

* **abuse:** 新增滥用计数与封禁中间件 ([6e0c8ef](https://github.com/aomex/aomex/commit/6e0c8ef7a151b23087591fea2d8ec1ec0bc9642f))
* **cache:** 支持新操作方法 getAndDelete ([6f4deec](https://github.com/aomex/aomex/commit/6f4deecc4593e575caad2d5c04eb1873c0b12e46))
* **cache:** 设置缓存支持 DurationInput ([67321c0](https://github.com/aomex/aomex/commit/67321c01fd0536b1079889bd4ec49c91bb0848e9))
* **common:** 新增duration字符串解析 ([c37c2ce](https://github.com/aomex/aomex/commit/c37c2ce3d4ac1f7ce3ea646ef66904afceb30ee9))
* **oauth2-client:** 新增 OAuth 2.0 / OIDC 授权码客户端 ([03123e2](https://github.com/aomex/aomex/commit/03123e2382f1a61c8829a070cdd2d79957d6f2bb))


# [4.2.0](https://github.com/aomex/aomex/compare/v4.1.0...v4.2.0) (2026-11-20)

### Bug Fixes

* **cors:** 禁止携带凭证场景默认反射 Origin ([521dd60](https://github.com/aomex/aomex/commit/521dd6081da95cc3c9e483e2582348726bcc4e29))

### Features

* **auth:** 新增 Cookie Session 认证策略 ([9f31c1d](https://github.com/aomex/aomex/commit/9f31c1d591d3fe670d6c3d45c36bedbef595f9ce))
* **csrf:** 新增双提交 Cookie CSRF 防护中间件 ([be6dbd1](https://github.com/aomex/aomex/commit/be6dbd19e37dd8bedca4f2d6643d22442a6c0739))
* **web:** 增强 HttpError header支持，允许 Set-Cookie 数组类型 ([80b4971](https://github.com/aomex/aomex/commit/80b49713a08a68ae8c190ac9ea3020b83250450f))

### Performance Improvements

* **console:** 在加载业务入口前启用模块编译缓存 ([2a3c6f1](https://github.com/aomex/aomex/commit/2a3c6f11f2db752eb8ae278c5a127d1333dfeb85))


# [4.1.0](https://github.com/aomex/aomex/compare/v4.0.0...v4.1.0) (2026-11-18)

### Bug Fixes

* **web:** 删除响应中的ETag头以确保内容一致性 ([b539c15](https://github.com/aomex/aomex/commit/b539c159192361dcc434c2d4a5bfb5e4ea5b1efa))
* **web:** 统一套壳时有部分场景会把JSON当成字符串填充 ([d5bac04](https://github.com/aomex/aomex/commit/d5bac04039691423f6c336fac8e5e21d87774e30))

### Features

* **common:** 新增 AOMEX_RUNTIME 环境变量，同时弃用 AOMEX_CLI_MODE ([7fd8d86](https://github.com/aomex/aomex/commit/7fd8d864fb5a98131b9316abefce222615134938))
* **scalar-ui:** 增加文档UI ([185683a](https://github.com/aomex/aomex/commit/185683a04e3430b7a6c8bb478c2d487d03897c87))
* **web:** 支持 skipEnvelope 跳过响应套壳 ([738bd27](https://github.com/aomex/aomex/commit/738bd271255230a63a0e9d60ee848b1da281fbd3))


# [4.0.0](https://github.com/aomex/aomex/compare/v3.30.7...v4.0.0) (2026-11-17)

* chore!: 升级依赖至最新 ([9a679fa](https://github.com/aomex/aomex/commit/9a679faf0a4e2b313e8ce9081c1ecc65356b844c))
* feat(auth)!: 增加api-key策略 ([43a453c](https://github.com/aomex/aomex/commit/43a453cbb96ba50228fbdebdf96f34a820bbf9a0))
* feat(cache)!: 新增文件缓存，适配器改为子路径导出并移除工厂函数 ([943b243](https://github.com/aomex/aomex/commit/943b2432ebc97db8f4f199ff0ee8fa2c2dc04bfd))
* feat(logger)!: 引入 BaseLoggerService ([4c2657a](https://github.com/aomex/aomex/commit/4c2657aae21d3fcbe139d4de3477a6415d901b2c))
* feat(cache)!: 引入BaseCacheService服务和remember装饰器 ([f48dba5](https://github.com/aomex/aomex/commit/f48dba555e6ddfaa4cc5b240b30cea6e4b39a0c1))
* feat(service)!: 服务改为懒加载代理 ([6e68e80](https://github.com/aomex/aomex/commit/6e68e80ffc33ff3cdc11216bbdb50badaf485566))
* feat(prisma)!: 生成 schema 并通过 definePrismaSchema 作为唯一业务入口 ([7dad8a4](https://github.com/aomex/aomex/commit/7dad8a478eaf3a9b4953aca19c5a2294986a7e36))
* chore!: 升级至 TypeScript 7 并将构建工具迁移到 tsdown ([a111409](https://github.com/aomex/aomex/commit/a111409021e2ee81ee5fb20ccc75480c9b5fa4c0))

### Bug Fixes

* **auth:** signature 改用 randomBytes 生成令牌 ([d855f07](https://github.com/aomex/aomex/commit/d855f075d3bd24891a9f21860a6efbc20c8dc7c8))
* **openapi:** 生成文档时webapp必填 ([189eedd](https://github.com/aomex/aomex/commit/189eedd863a6f0567694f4216d330af687e71ea2))
* **trace-async,response-time:** 函数指定返回类型防止打包后内联import ([13a28e5](https://github.com/aomex/aomex/commit/13a28e5cf6e1cf67499182677fb1f43af62dc803))
* **web:** 升级 path-to-regexp 到 8.4.2 以修复潜在漏洞 ([a0ac817](https://github.com/aomex/aomex/commit/a0ac8173d8a477b36d322f15ab8ee6134e50ed7e))
* **web:** 补充法语语言包字段 ([e668d44](https://github.com/aomex/aomex/commit/e668d4458ca04c3dbb4ca135f45f40e152dcc80f))
* **web:** 请求响应后未及时清理上传的附件 ([f06d3e6](https://github.com/aomex/aomex/commit/f06d3e6245cf96a4e01fbe46d61aa61b6b7682da))
* **web:** 限制 multipart 上传文件数量并拒绝空文件 ([058a285](https://github.com/aomex/aomex/commit/058a285a85b12f4d1bc9a3cec426413a143e910d))

### Features

* **cache:** 引入CacheKey类以增强缓存键管理功能 ([3d94097](https://github.com/aomex/aomex/commit/3d940976219585f63336675a037c46656ba29b55))
* **common:** 中间件 skip 支持直接传 boolean ([ce870bf](https://github.com/aomex/aomex/commit/ce870bf7fcb0a1e83c3fdc3bb5ce8655df8a15ee))
* **middleware:** 新增 dependsOn 借用上游中间件类型提示 ([8066ac0](https://github.com/aomex/aomex/commit/8066ac0a92bf740e17f75a2c39033c9ff807eefb))
* **openapi:** generateOpenapi 支持挂载 Web 全局中间件 ([3310e3e](https://github.com/aomex/aomex/commit/3310e3eb75e88ad31c6658337ff3f84ce4c4a1f2))
* **openapi:** 将 schema 提升为 components 中的 $ref ([5ab3757](https://github.com/aomex/aomex/commit/5ab37579b795b27bf29d860b667a7ae2ddd623b7))
* **rate-limit:** 为存储介质设置生命周期 ([7406462](https://github.com/aomex/aomex/commit/740646275a6d7a751f59c556481f5c914503b162))
* **service:** 增加registerLifecycle管理第三方服务的生命周期 ([62ef5ac](https://github.com/aomex/aomex/commit/62ef5ac8497b466a5b76c3bc396ec34f84773a97))
* **service:** 添加 eager 选项以支持服务的预初始化 ([f60d847](https://github.com/aomex/aomex/commit/f60d847df05d0e8d83c1204e957c16f3ffc74cee))
* **validator:** rule.enum 支持传入 TS enum / 枚举对象 ([c9ba327](https://github.com/aomex/aomex/commit/c9ba327c52d53a0339ed9d8f6795a4d843f8635b))
* **validator:** schema 增加 required 方法 ([003745d](https://github.com/aomex/aomex/commit/003745d655b955d951190a5bac45d189a51ef863))
* **validator:** validate 支持 throwOnError: false 返回 data/errors ([64975c7](https://github.com/aomex/aomex/commit/64975c7d61287009aade8b32183b6738d841715b))
* **validator:** 增加 rule.record 别名 ([2a70fdf](https://github.com/aomex/aomex/commit/2a70fdf07fd9ba9f2ecb1c129d6e2833d2edcb8a))
* **validator:** 抽出 toDocument 并为 object schema 写入 x-ref ([3dceddc](https://github.com/aomex/aomex/commit/3dceddc675eb9c15ab96794fbea744ab95d1576a))
* **validator:** 数组验证器增加唯一性验证 ([b0b0e4e](https://github.com/aomex/aomex/commit/b0b0e4e6e31e429881fa8c5a94eb2519b5a7c9c6))
* **validator:** 新增 decimal 验证器 ([defac31](https://github.com/aomex/aomex/commit/defac314df697cf5b5cc061ea4ef6ceef1a5186d))
* **validator:** 新增 schema() 以支持字段集派生与复用 ([83ff898](https://github.com/aomex/aomex/commit/83ff8982c81521242bd1a2835c68dd09b3175ed2))
* **validator:** 新增 Validator.has 探测是否包含指定验证器 ([6dc867c](https://github.com/aomex/aomex/commit/6dc867c78cda9fca7f760398f0290870ab13800c))
* **validator:** 添加 enum 验证器的 pick 和 omit 方法以支持值的选择与排除 ([6473fde](https://github.com/aomex/aomex/commit/6473fde4d640af7c00078b17ca3d1ed1623970f4))
* **validator:** 添加 LiteralValidator 支持字面量验证 ([bd50533](https://github.com/aomex/aomex/commit/bd505331c08784e974b6f0f10c877141add8c7fb))
* **validator:** 规则允许深度嵌套对象字面量 ([356495c](https://github.com/aomex/aomex/commit/356495cf73c0954986351bfb3f5e625f7f8fd6ff))
* **validator:** 验证器规则入口支持传入schema ([7f0be2e](https://github.com/aomex/aomex/commit/7f0be2e027ad8e527989850ca331cde1d31830e0))
* **web:** body中间件允许验证基础数据类型 ([b7d44f4](https://github.com/aomex/aomex/commit/b7d44f40b317d7e72bdc2737c11e0453956daa5d))
* **web:** multipart 按校验器收紧上传配额，并以文件签名校验类型 ([c29a331](https://github.com/aomex/aomex/commit/c29a331231f0f90984da87475e3be69cf78423cc))
* **web:** webApp 退出时支持超时强制断开 ([cba07c3](https://github.com/aomex/aomex/commit/cba07c3345a6e6604e3bfd898dfe147d89621857))
* **web:** 传参中间件支持传入schema ([9534123](https://github.com/aomex/aomex/commit/953412380e6b9a6d01954e737371b94a5b50887c))
* **web:** 修改下载方法以返回 Promise，确保响应结束后清理临时文件 ([59eb9ee](https://github.com/aomex/aomex/commit/59eb9eeafb13cae06864deb75ed3b07184badee0))
* **web:** 响应支持SSE消息类型 ([ffbcf87](https://github.com/aomex/aomex/commit/ffbcf875b5d88270bb22b556fd0f75e49241e052))
* **web:** 引入 formatError 中间件响应异常内容 ([9adec57](https://github.com/aomex/aomex/commit/9adec5751648635332528871ef9570dd40e38805))
* **web:** 新增响应体套壳 envelope，统一为 HTTP 200 与声明式结构 ([e691a27](https://github.com/aomex/aomex/commit/e691a2725811149302c9c51a95d608eda94a7bef))
* **web:** 添加 clusterListen 函数以支持多进程监听端口 ([1030873](https://github.com/aomex/aomex/commit/1030873adbdb28d13ef27dece6ca109328843ae2))
* **web:** 添加客户端 IP 解析支持，允许配置代理头和跳转层数 ([9f94acd](https://github.com/aomex/aomex/commit/9f94acd62f8e90ff8aa2dc5f81202dfdfbf4a5b6))

### BREAKING CHANGES

* `destroyServices` 改为内部 API
* bearer策略从`@aomex/auth/bearer`导入
* combineServices 仅接受 `() => import(...)` 工厂，不再直接传 Class
* http-logger 重命名为 http-access-log
* logger需绑定到service中使用
* mongoose 最低版本为v9
* Node.js 最低版本提升至 `>=24.0.0`。
* 最低 TypeScript 版本为 7。
* 对外服务方法一律返回 Promise；字段不再对外暴露
* 服务生命周期 `init`/`destroy` 重命名为 `onInit`/`onDestroy`
* 移除 `memoryAdapter` / `redisAdapter`，改为直接new Class
* 移除 Service 构造注入的 `services`，类内互调改为直接 import
* 装饰器从 Caching.decorate 改为 remember
* 请改用 definePrismaSchema(generated) 获取 prismaInput/prismaOutput/prismaEnum


## [3.30.7](https://github.com/aomex/aomex/compare/v3.30.6...v3.30.7) (2026-11-01)


### Bug Fixes

* **swagger:** 增强路径安全性，防止路径穿越访问目录外文件 ([806ba28](https://github.com/aomex/aomex/commit/806ba28708e14f3f93de9789b7cb32fac44ce84e))





## [3.30.6](https://github.com/aomex/aomex/compare/v3.30.5...v3.30.6) (2026-10-19)


### Bug Fixes

* **cron:** 延迟任务竞争以均衡服务器负载 ([2ef1980](https://github.com/aomex/aomex/commit/2ef1980d09bb4a95ee9b9e575780c3a10b7cd1ba))
* **cron:** 系统卡顿时可能造成启动的定时任务超过指定数量 ([251ed74](https://github.com/aomex/aomex/commit/251ed746813682c662319850ce185be06d786e31))





## [3.30.5](https://github.com/aomex/aomex/compare/v3.30.4...v3.30.5) (2026-06-16)


### Bug Fixes

* **cron:** 停止任务时，可能会提前终止接收指令列表 ([9621676](https://github.com/aomex/aomex/commit/9621676346d583c850ccce53ab9944f29df16a3b))





## [3.30.4](https://github.com/aomex/aomex/compare/v3.30.3...v3.30.4) (2026-01-21)


### Bug Fixes

* **cron:** 任务早于waitingTimeout结束，会导致排队任务获得执行权 ([8e26cfb](https://github.com/aomex/aomex/commit/8e26cfb9eb8db49db14cc29ca54fd97b0c589c1c))





## [3.30.3](https://github.com/aomex/aomex/compare/v3.30.2...v3.30.3) (2025-12-01)


### Bug Fixes

* **prisma:** 带空字符串默认值的字段允许传入空字符串 ([65b698f](https://github.com/aomex/aomex/commit/65b698f0a45b88539e34c7c41d2ac59281599452))
* **prisma:** 非必填字段允许传入null值 ([5187a53](https://github.com/aomex/aomex/commit/5187a533169d844db88100b31aa2d6fd098e1113))





## [3.30.2](https://github.com/aomex/aomex/compare/v3.30.1...v3.30.2) (2025-12-01)


### Bug Fixes

* **prisma:** 覆盖字段未区分input和output ([a2a7b5f](https://github.com/aomex/aomex/commit/a2a7b5f4df2510d6084bf4115e943fe7cdb62123))





## [3.30.1](https://github.com/aomex/aomex/compare/v3.30.0...v3.30.1) (2025-12-01)


### Bug Fixes

* **prisma:** 导出路径从文件名变成目录 ([597b18e](https://github.com/aomex/aomex/commit/597b18ede0a4106bde32c6d9d2966a16b9a0635e))





# [3.30.0](https://github.com/aomex/aomex/compare/v3.29.2...v3.30.0) (2025-11-30)


### Bug Fixes

* **cron:** 防止定时任务变成僵尸进程 ([3a83e48](https://github.com/aomex/aomex/commit/3a83e48cb7c902bf20dc31457b6300e09d8e0be6))


### Features

* **prisma:** prisma版本升级到7.0 ([a8c9880](https://github.com/aomex/aomex/commit/a8c98808303ac6ba2ac5bc0a9322d90b0097fd65))
* **prisma:** 支持覆盖字段规则 ([13f2aee](https://github.com/aomex/aomex/commit/13f2aeea730a0715a5d601e48dd51ba70c41bcd8))





## [3.29.2](https://github.com/aomex/aomex/compare/v3.29.1...v3.29.2) (2025-08-25)


### Bug Fixes

* **validator:** 支持布尔值作为枚举值 ([a00920d](https://github.com/aomex/aomex/commit/a00920d3cfb7cc33bf9c6c8b2223662f4f41215b))
* **web:** 请求体限制从1mb增加到32mb ([dc38862](https://github.com/aomex/aomex/commit/dc38862f57548f7211b6ba7bf9b0a60333c9c346))





## [3.29.1](https://github.com/aomex/aomex/compare/v3.29.0...v3.29.1) (2025-07-26)


### Bug Fixes

* **cron:** 部分场景下未能按任务时间准时执行 ([fe3cb88](https://github.com/aomex/aomex/commit/fe3cb8801641cb1aca09bf071e58c89af70bb25f))
* **tools:** sleep指定时间超过最大值时会立刻执行 ([7c0b771](https://github.com/aomex/aomex/commit/7c0b771b04037fcfde6d262fb4bde433b8d59429))





# [3.29.0](https://github.com/aomex/aomex/compare/v3.28.3...v3.29.0) (2025-07-17)


### Bug Fixes

* **validator:** 枚举未正确识别字符串0 ([49580bb](https://github.com/aomex/aomex/commit/49580bb38b52debaa1052a1e6fc1424cbc97c4da))


### Features

* **auth:** 身份信息统一放在auth属性下 ([b0ce152](https://github.com/aomex/aomex/commit/b0ce152dc0cc30b1132d663e888cdbbd0b070eef))
* **response-time:** 中间件导出为函数类型 ([00d99e0](https://github.com/aomex/aomex/commit/00d99e0aa4566bd225fa73e7dbf839be2ac93d7c))
* **service:** 添加服务销毁功能 ([7a2df1b](https://github.com/aomex/aomex/commit/7a2df1bd7ba53a7aaf9ecedf3dbaf728da08d2f1))





## [3.28.3](https://github.com/aomex/aomex/compare/v3.28.2...v3.28.3) (2025-07-10)


### Bug Fixes

* **auth:** bearer认证方式未设置openapi ([90055d7](https://github.com/aomex/aomex/commit/90055d74897797cae246a16712540f6983e6317c))





## [3.28.2](https://github.com/aomex/aomex/compare/v3.28.1...v3.28.2) (2025-07-09)


### Bug Fixes

* **web:** 上传文件指定后缀名为媒体类型时无法正确识别 ([574a3df](https://github.com/aomex/aomex/commit/574a3df76d773bd131f6d5cae8506e4a9e580f92))





## [3.28.1](https://github.com/aomex/aomex/compare/v3.28.0...v3.28.1) (2025-07-08)


### Bug Fixes

* **auth:** 策略权限参数使用扩展符时无法获得类型提示 ([6f10710](https://github.com/aomex/aomex/commit/6f1071008b171f6d413bb36840a2a1e63dd100e7))





# [3.28.0](https://github.com/aomex/aomex/compare/v3.27.4...v3.28.0) (2025-07-08)


### Features

* **auth:** 增加权限认证 ([bb8d7ff](https://github.com/aomex/aomex/commit/bb8d7ff105126cb9c4e5171142ee07f6d56a8000))





## [3.27.4](https://github.com/aomex/aomex/compare/v3.27.3...v3.27.4) (2025-06-29)


### Bug Fixes

* **cron:** 任务结束前可能未设置过期时间导致缓存无法释放 ([6bc0b7f](https://github.com/aomex/aomex/commit/6bc0b7fb8b961c13394bfb183a28dc0ff9afc3d9))





## [3.27.3](https://github.com/aomex/aomex/compare/v3.27.2...v3.27.3) (2025-06-29)


### Bug Fixes

* **cron:** cjs包使用了具名导出 ([2b0f37c](https://github.com/aomex/aomex/commit/2b0f37cc3e11699ea44257223b19985d3126745d))
* **cron:** 非正常退出时可能导致不可重叠任务一直无法触发 ([b063df4](https://github.com/aomex/aomex/commit/b063df47269ac50f1899e329dade02c88caaede9))





## [3.27.2](https://github.com/aomex/aomex/compare/v3.27.1...v3.27.2) (2025-06-04)


### Bug Fixes

* **cors:** 设置 Access-Control-Max-Age 默认值为 3600 秒 ([ad070a9](https://github.com/aomex/aomex/commit/ad070a9c96eaa2be1ec48657127c8da1525ccbcb))
* **mongoose:** 修改迁移表名为__aomex_migration ([5f12d41](https://github.com/aomex/aomex/commit/5f12d4199d466da5ddd7676bfbe554b39c1fef2a))





## [3.27.1](https://github.com/aomex/aomex/compare/v3.27.0...v3.27.1) (2025-05-22)


### Bug Fixes

* **console:** 动态引入tsImport ([964958f](https://github.com/aomex/aomex/commit/964958f79b083c15c9235cc7c84289b325581c4a))





# [3.27.0](https://github.com/aomex/aomex/compare/v3.26.0...v3.27.0) (2025-05-03)


### Bug Fixes

* **cron:** 子进程初始化状态可能会遗漏cron:stop事件 ([d6759b1](https://github.com/aomex/aomex/commit/d6759b150e61088d4460ef93def411c129e9c245))
* **cron:** 延迟发送停止指令以确保子进程正确处理cron:stop指令 ([98fd2c9](https://github.com/aomex/aomex/commit/98fd2c9f2523e5c87911404adcb056f9558ad509))


### Features

* **cron:** 指令增加isCurrentTime方法 ([54057b6](https://github.com/aomex/aomex/commit/54057b6b845476c2d30e313f31506fb87547b65a))





# [3.26.0](https://github.com/aomex/aomex/compare/v3.25.0...v3.26.0) (2025-05-03)


### Bug Fixes

* **cache:** 装饰器模式在分布式服务中有缓存击穿的风险 ([3f3d4aa](https://github.com/aomex/aomex/commit/3f3d4aadb0a8cea6cdb13a9cf7288311194b1822))
* **file-import:** 文件路径转换成url协议 ([c989625](https://github.com/aomex/aomex/commit/c989625e0d2e02fe1a6e144bd3706a55ce24a2b9))


### Features

* **compress:** 增加zstd压缩算法 ([278436c](https://github.com/aomex/aomex/commit/278436c6abd4abd8cb9a18d749c9e3f83fa546d7))
* **cron:** 指令运行时允许使用`ctx.cron.isAlive()`半永久执行 ([a91f228](https://github.com/aomex/aomex/commit/a91f228234fe0960c38550a38fb241b970e9bb12))





# [3.25.0](https://github.com/aomex/aomex/compare/v3.24.0...v3.25.0) (2025-04-22)


### Bug Fixes

* **cron:** 运行时cron属性设置为一定存在 ([5786dc0](https://github.com/aomex/aomex/commit/5786dc0848974880be050da427040c97bd4c7aff))


### Features

* **console:** cli 模式下开启编译缓存 ([6715f9f](https://github.com/aomex/aomex/commit/6715f9fabc326fb666fa015037b54f35d53b05e7))
* **mongoose:** 增加迁移文件创建成功提示信息 ([3631ae2](https://github.com/aomex/aomex/commit/3631ae23743c7fe0a51e73f2a28612475d4f0d67))
* **swagger-ui,redoc-ui:** 增加头部标签配置 ([ac30843](https://github.com/aomex/aomex/commit/ac30843bcd61885c0f8ab39d8e6e412f5a867707))





# [3.24.0](https://github.com/aomex/aomex/compare/v3.23.3...v3.24.0) (2025-04-20)


### Features

* **mongoose:** decimal123和objectid验证器的默认值支持传入字符串 ([e954d56](https://github.com/aomex/aomex/commit/e954d5653af0854aa8e1f84fbf57da4a3b77e572))
* **mongoose:** 创建迁移文件时，支持使用对话输入文件名 ([9261a31](https://github.com/aomex/aomex/commit/9261a314539532f01d96049be9b31c4856ba36ec))
* **mongoose:** 回滚指令增加--all参数回滚全部 ([2136394](https://github.com/aomex/aomex/commit/213639407dc232f60fd53251e0a1d040011b87a1))
* **redoc-ui:** 增加redoc文档平台 ([b5f4197](https://github.com/aomex/aomex/commit/b5f4197a68cb361d95483888f727d5dbb579350d))





## [3.23.3](https://github.com/aomex/aomex/compare/v3.23.2...v3.23.3) (2025-04-18)


### Reverts

* **console:** 使用glob包代替fs.glob ([f6dde24](https://github.com/aomex/aomex/commit/f6dde24ed1b2a4e320d219bb6a1613491b98bdbb))





## [3.23.2](https://github.com/aomex/aomex/compare/v3.23.1...v3.23.2) (2025-04-18)


### Bug Fixes

* **mongoose:** 记录迁移文件时未删除扩展名 ([d051232](https://github.com/aomex/aomex/commit/d051232516d5cb5535dafbae964b6782ea54d155))





## [3.23.1](https://github.com/aomex/aomex/compare/v3.23.0...v3.23.1) (2025-04-18)


### Bug Fixes

* **mongoose:** 无效的导出模块 Connection ([af06e45](https://github.com/aomex/aomex/commit/af06e450318d07ae0489779443fe610b18aea709))
* **mongoose:** 迁移目录可能目录不存在 ([bcdb986](https://github.com/aomex/aomex/commit/bcdb9869318062097b5a31d501cdfb8a51b53910))





# [3.23.0](https://github.com/aomex/aomex/compare/v3.22.0...v3.23.0) (2025-04-16)


### Features

* **mongoose:** 支持数据迁移 ([5e24813](https://github.com/aomex/aomex/commit/5e24813b5a7d0b87688e3cf4f666f7a9dcb2748e))
* **mongoose:** 模型名称和集合名称保持一致 ([6cbb02f](https://github.com/aomex/aomex/commit/6cbb02fcdb59a64207e5029585d517453043a465))





# [3.22.0](https://github.com/aomex/aomex/compare/v3.21.1...v3.22.0) (2025-04-07)


### Bug Fixes

* **mongoose:** 泛型 ModelInput 推导的可选属性无法跳过 ([29f60b7](https://github.com/aomex/aomex/commit/29f60b7d3d4a100faa934681be183e2cecebd135))


### Features

* **console:** 增加 AOMEX_CLI_MODE 环境变量 ([f8c9372](https://github.com/aomex/aomex/commit/f8c937278cb652629f293a14925dd9815e0c769c))





## [3.21.1](https://github.com/aomex/aomex/compare/v3.21.0...v3.21.1) (2025-04-06)


### Bug Fixes

* **mongoose:** 忘记导出ModelInput类型 ([b3dce65](https://github.com/aomex/aomex/commit/b3dce656571bb7d1c448dc77d091e198716b7e81))





# [3.21.0](https://github.com/aomex/aomex/compare/v3.20.0...v3.21.0) (2025-04-06)


### Features

* **mongoose:** 增加模型输入和输出两种类型提示 ([0cf2e7b](https://github.com/aomex/aomex/commit/0cf2e7bd6efe614011b38a1534d251e13074fd46))
* **mongoose:** 模型使用nullable时代表设置 default: null ([31d15fa](https://github.com/aomex/aomex/commit/31d15fac9c44e957ad6046832a5d1402d5d22a65))





# [3.20.0](https://github.com/aomex/aomex/compare/v3.19.2...v3.20.0) (2025-04-05)


### Features

* **mongoose:** 函数 formatMongoResult 支持选择是否删除扩展字段 ([94ec6f0](https://github.com/aomex/aomex/commit/94ec6f070ba92c5843021b18027f246a972a2d9b))





## [3.19.2](https://github.com/aomex/aomex/compare/v3.19.1...v3.19.2) (2025-04-05)

**Note:** Version bump only for package aomex





## [3.19.1](https://github.com/aomex/aomex/compare/v3.19.0...v3.19.1) (2025-04-05)

**Note:** Version bump only for package aomex





# [3.19.0](https://github.com/aomex/aomex/compare/v3.18.0...v3.19.0) (2025-04-05)


### Bug Fixes

* **cache:** 缓存装饰器缺失过程链路追踪 ([e2fb368](https://github.com/aomex/aomex/commit/e2fb368ffe20fb2da7fff1dd89d0e1e1412de2a5))
* **task:** 排队的任务在下达停止服务后未被清理 ([3773a16](https://github.com/aomex/aomex/commit/3773a164af24ce2d8bc077a0209a35f0a5dfca82))


### Features

* **mongoose:** 创建mongoose模型帮助函数 ([0908337](https://github.com/aomex/aomex/commit/0908337706be04d68a56860bb95de09d45b1d35a))
* **validator:** 使用date验证器 ([c088886](https://github.com/aomex/aomex/commit/c088886edbf13437ca444336818579f03f382e8b))





# [3.18.0](https://github.com/aomex/aomex/compare/v3.17.3...v3.18.0) (2025-04-03)


### Features

* **cache:** 引入async-trace追踪装饰器链路调用 ([022be02](https://github.com/aomex/aomex/commit/022be0201639594d1ff050f2dda32ed9a9e19425))





## [3.17.3](https://github.com/aomex/aomex/compare/v3.17.2...v3.17.3) (2025-03-26)


### Bug Fixes

* 内部依赖使用固定版本号 ([aa70c2a](https://github.com/aomex/aomex/commit/aa70c2ad444414ec6619b9579ad8037a7191a86f))





## [3.17.2](https://github.com/aomex/aomex/compare/v3.17.1...v3.17.2) (2025-03-26)


### Bug Fixes

* 内部依赖使用固定版本号 ([3458aa1](https://github.com/aomex/aomex/commit/3458aa1e2bf58360ad77654623404d41938f91fb))





## [3.17.1](https://github.com/aomex/aomex/compare/v3.17.0...v3.17.1) (2025-03-09)


### Bug Fixes

* **logger:** 发布后类型提示不生效 ([b57f409](https://github.com/aomex/aomex/commit/b57f4090a5085a7dceb877691cf14ae1f96786bf))





# [3.17.0](https://github.com/aomex/aomex/compare/v3.16.0...v3.17.0) (2025-03-09)


### Features

* **http-logger:** 增加disable属性禁用日志 ([8d43283](https://github.com/aomex/aomex/commit/8d43283b00e5df9e398655b5e5b78049cd20083a))
* **logger:** 增加方法countTransports ([3bb0a90](https://github.com/aomex/aomex/commit/3bb0a904a79d2699d6b4b8970f9e99a65c571426))
* **logger:** 独立安装 ([9a3f444](https://github.com/aomex/aomex/commit/9a3f4446ba7dd2da9a7f52eec8891624e9208435))





# [3.16.0](https://github.com/aomex/aomex/compare/v3.15.1...v3.16.0) (2025-03-09)


### Features

* **logger:** 使用新的文件名日期占位符 ([3bde946](https://github.com/aomex/aomex/commit/3bde9464bf9485238024462842108bd6af267af2))
* **logger:** 增加通用类CustomTransport ([d8254c3](https://github.com/aomex/aomex/commit/d8254c382b3daf924e98856cccc416ce9c0ce316))





## [3.15.1](https://github.com/aomex/aomex/compare/v3.15.0...v3.15.1) (2025-02-09)


### Bug Fixes

* **swagger-ui:** 地址带公共路径时无法访问静态资源 ([4fff73d](https://github.com/aomex/aomex/commit/4fff73d633cdde54441ad0a02411a26853f9d828))





# [3.15.0](https://github.com/aomex/aomex/compare/v3.14.2...v3.15.0) (2025-02-09)


### Features

* **cron:** 增加serves参数控制服务数量 ([fb275f7](https://github.com/aomex/aomex/commit/fb275f704376e78a8a4eed224160c0962188abb3))
* **cron:** 指令增加cron属性 ([5978936](https://github.com/aomex/aomex/commit/5978936ce238d0b5c84aaaf03eb60af0c3fb7830))





## [3.14.2](https://github.com/aomex/aomex/compare/v3.14.1...v3.14.2) (2025-01-14)


### Bug Fixes

* **service:** 执行初始化方法init时无法访问其它服务 ([45973c1](https://github.com/aomex/aomex/commit/45973c145f0954f6a8959ffdadcc207a34960722))





## [3.14.1](https://github.com/aomex/aomex/compare/v3.14.0...v3.14.1) (2025-01-09)


### Bug Fixes

* **web:** 内置的querystring字符串无法解析数组 ([27fed26](https://github.com/aomex/aomex/commit/27fed26f4e81d7182bcc0aee8142923cb0380732))





# [3.14.0](https://github.com/aomex/aomex/compare/v3.13.1...v3.14.0) (2025-01-02)


### Features

* **cron:** 非重叠任务允许等待旧任务完成直到等待超时 ([8b75762](https://github.com/aomex/aomex/commit/8b75762bcb249e783a15cb7da0228dd3bd6d50f4))





## [3.13.1](https://github.com/aomex/aomex/compare/v3.13.0...v3.13.1) (2024-12-29)


### Bug Fixes

* **prisma:** win系统下未生成.d.ts内容 ([c774914](https://github.com/aomex/aomex/commit/c7749142a6ad3df8a828e26e4bc9762648488d61))
* **prisma:** 兼容prisma ([0dfcc07](https://github.com/aomex/aomex/commit/0dfcc0746e1fe4c59bad9cff9aeff878591b22da))





# [3.13.0](https://github.com/aomex/aomex/compare/v3.12.1...v3.13.0) (2024-12-27)


### Bug Fixes

* **web:** response未设置content时需省略运行时body参数 ([402c7e2](https://github.com/aomex/aomex/commit/402c7e2ca2a479ccee2f0baf0953a9b325ea3247))
* **web:** 打印错误日志时误删错误栈信息 ([58328ed](https://github.com/aomex/aomex/commit/58328ed806ff5df0b35832751ca6d4f1f84595e2))


### Features

* **cache:** 支持存储大数字 ([44835de](https://github.com/aomex/aomex/commit/44835defcd0fabbde0d41701011c71e73dbf73ad))
* **prisma:** 基于prisma生成输入输出规则 ([8041a24](https://github.com/aomex/aomex/commit/8041a240183e87541f3b81a3046126f55f037232))
* **validator:** any-of,all-of,one-of 增加optional和nullable方法 ([a5c52fc](https://github.com/aomex/aomex/commit/a5c52fc3768afea20eaf30213f1d847a0122b449))





## [3.12.1](https://github.com/aomex/aomex/compare/v3.12.0...v3.12.1) (2024-12-19)


### Bug Fixes

* **cache:** 未解析深层结构的复杂类型 ([5a83b3f](https://github.com/aomex/aomex/commit/5a83b3fa2be216e128c307f75c988f3375421339))
* **cron:** 子进程退出时可能不触发close事件 ([0eb5e71](https://github.com/aomex/aomex/commit/0eb5e719566e8dc889711c5bde617af0638c13aa))





# [3.12.0](https://github.com/aomex/aomex/compare/v3.11.0...v3.12.0) (2024-11-07)


### Features

* **cache:** 支持Date类型 ([06b1b2c](https://github.com/aomex/aomex/commit/06b1b2c42ef13dd3d90b0ae29cb58c8a5a4118b8))





# [3.11.0](https://github.com/aomex/aomex/compare/v3.10.0...v3.11.0) (2024-11-07)


### Features

* **cache:** 支持自动生成key ([5316cc4](https://github.com/aomex/aomex/commit/5316cc4a514e89307c302dac4689b81cf8b1fa71))





# [3.10.0](https://github.com/aomex/aomex/compare/v3.9.0...v3.10.0) (2024-11-02)


### Bug Fixes

* **cache:** 手动指定类型产生冲突 ([7b88433](https://github.com/aomex/aomex/commit/7b88433726a8de4b0de3c40ac62fcf0ed02eb536))


### Features

* **async-trace:** 增加toStack方法生成调用栈 ([af40ece](https://github.com/aomex/aomex/commit/af40ece4234c2f0add7342828b45647863afd534))
* **logger:** timestamp使用日期类型 ([26a5931](https://github.com/aomex/aomex/commit/26a5931ca0a9dfdb5a7abcdfd967092e5334aa04))
* **logger:** 增加promise方法以保证日志输送完毕 ([1945be3](https://github.com/aomex/aomex/commit/1945be387d142c71bdc79faabe1216f4c072642e))





# [3.9.0](https://github.com/aomex/aomex/compare/v3.8.1...v3.9.0) (2024-10-30)


### Features

* **common:** 增加日志系统 ([99c93b3](https://github.com/aomex/aomex/commit/99c93b3f2eadd7cd1749ed53450c64a66d309e4b))
* **http-logger:** 请求日志简化为一条 ([71a9c91](https://github.com/aomex/aomex/commit/71a9c91df80adbfb87ca07b25b52c3b430ad1b12))





## [3.8.1](https://github.com/aomex/aomex/compare/v3.8.0...v3.8.1) (2024-10-26)


### Bug Fixes

* **core:** 验证器哈希表复合类型丢失 ([f280f3f](https://github.com/aomex/aomex/commit/f280f3f4ba1ef70ed7c612d422d22b1982f4d762))





# [3.8.0](https://github.com/aomex/aomex/compare/v3.7.2...v3.8.0) (2024-10-26)


### Features

* **cache:** 增加方法装饰器 ([e1ecc7f](https://github.com/aomex/aomex/commit/e1ecc7f3b995e77f174f6f2d1fe3f35933c662f4))
* **core:** 取消支持typescript 5.4 ([f6bc6af](https://github.com/aomex/aomex/commit/f6bc6afba28654a246f55e4223fd86fb60816b44))


### Performance Improvements

* **console:** 使用require的形式引入table包以减少node启动时间 ([059a05f](https://github.com/aomex/aomex/commit/059a05f8c4b1e90a3cf02175bc9249ae33840e7a))
* **openapi:** 使用require的形式引入文档验证包以减少node启动时间 ([d52f430](https://github.com/aomex/aomex/commit/d52f4305d480ad86af58b389685aae13b031ae83))





## [3.7.2](https://github.com/aomex/aomex/compare/v3.7.1...v3.7.2) (2024-10-22)


### Performance Improvements

* **core:** 字面量对象验证器也共享问号修饰符 ([b21e6f3](https://github.com/aomex/aomex/commit/b21e6f3806f525cf5030cd32aab2cac5cfe87da6))





## [3.7.1](https://github.com/aomex/aomex/compare/v3.7.0...v3.7.1) (2024-10-22)


### Bug Fixes

* **core:** url验证器string.format改为uri ([9a2b9c3](https://github.com/aomex/aomex/commit/9a2b9c36e81ee930bf2f7ab782037464325ea866))
* **core:** 对象验证器作为输出结构时，可选属性无法跳过（需传undefined） ([b2ef2a7](https://github.com/aomex/aomex/commit/b2ef2a7d9843f1b84e1040ed1b827ff0cc74de5e))


### Performance Improvements

* **core:** bigint验证器增加示例 ([5042007](https://github.com/aomex/aomex/commit/5042007b9d8c8e3e42e8fa353810c79c28050746))
* **core:** ulid验证器增加示例 ([d833983](https://github.com/aomex/aomex/commit/d833983164a4c228e5e9883eaa8e386149a4b403))





# [3.7.0](https://github.com/aomex/aomex/compare/v3.6.0...v3.7.0) (2024-10-19)


### Bug Fixes

* **async-trace:** 追踪方法默认label不加括号 ([5d62f7c](https://github.com/aomex/aomex/commit/5d62f7ca08037506d02668edba4a8e3bb612710b))
* **core:** rule.dateTime()取消函数重载 ([8da090f](https://github.com/aomex/aomex/commit/8da090fd7cd3d6e47ba85317c7146b6b6efe6859))
* **web:** setHeaders是node.js内置方法 ([e53d569](https://github.com/aomex/aomex/commit/e53d5699cd24d5e8dba330eba224ff00853bca1b))


### Features

* **core:** 对象验证器支持动态字段 ([f189415](https://github.com/aomex/aomex/commit/f189415ca0fa65d0f61a279ed0a06cb47bcd67dd))





# [3.6.0](https://github.com/aomex/aomex/compare/v3.5.0...v3.6.0) (2024-10-17)


### Features

* **async-trace:** 方法追踪时，默认标签优先使用displayName属性 ([4458c39](https://github.com/aomex/aomex/commit/4458c397da7498a51323f45e874e1689fb6ac81b))
* **async-trace:** 记录报错信息 ([4861ee0](https://github.com/aomex/aomex/commit/4861ee03b09869b395f26b2aa3e3aa70dc27fe1f))
* **core:** 服务层displayName自动去掉service后缀 ([581017f](https://github.com/aomex/aomex/commit/581017f98405b23d0d1827a3fd7b8d0fb3898bfd))





# [3.5.0](https://github.com/aomex/aomex/compare/v3.4.2...v3.5.0) (2024-10-16)


### Features

* **cron:** 子任务支持source-maps ([968b44d](https://github.com/aomex/aomex/commit/968b44d08132f0d6d379ff84c5fe56f033965ee0))
* **cron:** 子任务支持输出颜色 ([58a7530](https://github.com/aomex/aomex/commit/58a75303a037aef2bf5c416fe8c9a7356809de45))





## [3.4.2](https://github.com/aomex/aomex/compare/v3.4.1...v3.4.2) (2024-10-07)


### Bug Fixes

* **auth:** contextKey在路由层无法使用类型推导 ([2d787df](https://github.com/aomex/aomex/commit/2d787df16256c669b26b221359834a380ec2b6ed))





## [3.4.1](https://github.com/aomex/aomex/compare/v3.4.0...v3.4.1) (2024-10-06)


### Bug Fixes

* **core:** 中间件skip返回类型无法使用在app ([801b791](https://github.com/aomex/aomex/commit/801b791247d6f74b61fe4c513866c759dc5c9f84))





# [3.4.0](https://github.com/aomex/aomex/compare/v3.3.0...v3.4.0) (2024-10-04)


### Bug Fixes

* **cache:** key转为hash导致无法快速查找 ([09bf73e](https://github.com/aomex/aomex/commit/09bf73eb34c7fcb7477e01572f19ed2bdf7ef11e))
* **console:** terminal无法打印字符串以外的值 ([622bd85](https://github.com/aomex/aomex/commit/622bd85bed5878faa274b02ece6607c59aa44e9b))


### Features

* **cache:** 支持存储Map和Set类型 ([4cf2943](https://github.com/aomex/aomex/commit/4cf2943e87fd4511472e516a243154e0eb0ec8ae))
* **core:** date-time规则增加解析格式 ([3b2ab20](https://github.com/aomex/aomex/commit/3b2ab20daccbd0a637f9e3950035d4e3bea018b5))
* **web:** request暴露headers和rawHeaders属性 ([3f15488](https://github.com/aomex/aomex/commit/3f154882429860c1a6100194c9d42af40f077728))





# [3.3.0](https://github.com/aomex/aomex/compare/v3.2.4...v3.3.0) (2024-09-26)


### Features

* **cron:** 增加overlap属性 ([8853059](https://github.com/aomex/aomex/commit/885305937608e0b92182ebac09e10a4226a33ae7))





## [3.2.4](https://github.com/aomex/aomex/compare/v3.2.3...v3.2.4) (2024-09-25)


### Bug Fixes

* **console:** 设置单个i18n语言没有意义 ([1984782](https://github.com/aomex/aomex/commit/198478221c5822cd9c6b4179238e03a314a0ad2e))
* **web:** 设置单个i18n语言没有意义 ([2e1b977](https://github.com/aomex/aomex/commit/2e1b977f4d496850662ea76de00c42367ea429f8))





## [3.2.3](https://github.com/aomex/aomex/compare/v3.2.2...v3.2.3) (2024-09-25)

**Note:** Version bump only for package aomex





## [3.2.2](https://github.com/aomex/aomex/compare/v3.2.1...v3.2.2) (2024-09-19)


### Bug Fixes

* **console:** terminal.runTasks 设置标题无效 ([bd6aa81](https://github.com/aomex/aomex/commit/bd6aa81983c0c88c5955436f4b5e485e85afe018))





## [3.2.1](https://github.com/aomex/aomex/compare/v3.2.0...v3.2.1) (2024-09-17)


### Bug Fixes

* **console:** generateTable结尾多生成了一个换行符 ([0c1f145](https://github.com/aomex/aomex/commit/0c1f145bfa03017add8f3f59a1372ace5f85555c))


### Performance Improvements

* **cron:** 美化终端列表 ([5b18187](https://github.com/aomex/aomex/commit/5b18187b1c8f94fa290c52ad74c0a15d791ea4dc))





# [3.2.0](https://github.com/aomex/aomex/compare/v3.1.1...v3.2.0) (2024-09-17)


### Bug Fixes

* **console:** typescript@5.4在filter场景无法收窄类型 ([f8bbe56](https://github.com/aomex/aomex/commit/f8bbe56b4d7098f26e01e6db8dfd7a332c1a616c))


### Features

* **cache-redis-adapter:** redis启用延迟连接 ([9a72142](https://github.com/aomex/aomex/commit/9a721421e6b8db273b052a3678ee6daaef12f5da))
* **console:** 增加终端实用函数 ([1a172f6](https://github.com/aomex/aomex/commit/1a172f654b049eb3e975dbc08c883de708f02869))





## [3.1.1](https://github.com/aomex/aomex/compare/v3.1.0...v3.1.1) (2024-09-13)


### Bug Fixes

* **cache-redis-adapter:** 依赖了需要用户安装的库 ([cb8ae3c](https://github.com/aomex/aomex/commit/cb8ae3c3c08a875b9ba2b6b5cc4ab65216152093))
* **core:** 打包后相对路径定义的模块无效 ([8b6e705](https://github.com/aomex/aomex/commit/8b6e7055814efd2f6743700b7718d03b7a1ff0df))
* **rate-limit-redis-store:** 依赖了需要用户安装的库 ([0bf9dff](https://github.com/aomex/aomex/commit/0bf9dff627a769e9d8181e61efb954381a9d59c1))





# [3.1.0](https://github.com/aomex/aomex/compare/v3.0.0...v3.1.0) (2024-09-13)


### Bug Fixes

* update peer deps ([98b7c10](https://github.com/aomex/aomex/commit/98b7c10068a3c62a0361b1b43a86728a7d445ab5))


### Features

* **auth-jwt-adapter:** 泛型支持处理过的数据 ([6417891](https://github.com/aomex/aomex/commit/641789178f6b87cf50e0d6ff451ffbe912ba3257))
* **auth:** 适配器使用函数入口 ([913314c](https://github.com/aomex/aomex/commit/913314cbb5dc23236fa4e6f71b46208dfd22f941))
* **cache:** 适配器提供函数入口 ([f626b13](https://github.com/aomex/aomex/commit/f626b13bdc6a6740ef6da29e75d60e7510793c0c))





# 3.0.0 (2024-08-10)

### Features

* **core:** uuid增加6/7/8三个版本 ([d37c2b0](https://github.com/aomex/aomex/commit/d37c2b09744a747c692b8c48dd2968e1315cbfb4))





# [2.2.0](https://github.com/aomex/aomex/compare/v2.1.0...v2.2.0) (2024-08-05)


### Bug Fixes

* **core:** rule.allOf返回了联合类型 ([061121c](https://github.com/aomex/aomex/commit/061121cd42f6f326a367e98434391aa3e1664379))


### Features

* **auth:** 身份认证中间件 ([03d0f43](https://github.com/aomex/aomex/commit/03d0f436e8bf51ee8100dbb7d44f9cb96089cffb))
* **cache:** 适配器模式 ([ac8c318](https://github.com/aomex/aomex/commit/ac8c318ec67d6f880c8d291fc341f5156a6b47d9))





# [2.1.0](https://github.com/aomex/aomex/compare/v2.0.2...v2.1.0) (2024-07-28)


### Bug Fixes

* **console:** 帮助信息未国际化 ([d68370f](https://github.com/aomex/aomex/commit/d68370fa8c248d207db819d5cdda90b26981bb2f))
* **core:** rule.oneOf验证器匹配超过一个规则未报错 ([9052e20](https://github.com/aomex/aomex/commit/9052e2099fa0516c40d7824c898293563d2d4407))


### Features

* **core:** 增加allOf验证器 ([d74feb1](https://github.com/aomex/aomex/commit/d74feb1c463d4febbcf0980e314b2fc15373911d))
* **core:** 增加allOf验证器 ([81e24cc](https://github.com/aomex/aomex/commit/81e24cc78c11d5122b92b4ee6f47132e894e5e4b))





## [2.0.2](https://github.com/aomex/aomex/compare/v2.0.1...v2.0.2) (2024-07-27)


### Bug Fixes

* **cron:** overlap和concurrent概念重叠 ([5453764](https://github.com/aomex/aomex/commit/5453764284d0c6d4143267b0694a530a29432b96))





## [2.0.1](https://github.com/aomex/aomex/compare/v2.0.0...v2.0.1) (2024-07-26)


### Bug Fixes

* **cache-redis-store:** 包名错误 ([b6839f8](https://github.com/aomex/aomex/commit/b6839f89a7291ba0cfa765c5acd79233d789d052))
* **swagger-ui:** 网页资源加载失败 ([4e4526b](https://github.com/aomex/aomex/commit/4e4526b7fd6bbcf1b8f35851fde4f7032ab9e081))
* **swagger-ui:** 静态文件未发布到npm ([2abebca](https://github.com/aomex/aomex/commit/2abebca6cbb747a693476e0be0907424f1389826))
* 未更新peerDependencies ([0492453](https://github.com/aomex/aomex/commit/0492453d5a748aa6dd2047622a19a86dc7b6036e))





# [2.0.0](https://github.com/aomex/aomex/compare/v1.7.0...v2.0.0) (2024-07-26)


### Bug Fixes

* **openapi:** generateOpenapi返回了错误的类型 ([8850020](https://github.com/aomex/aomex/commit/88500207da300caf8bfaa2fffe717bc63e1ca73d))
* **openapi:** 保存文件时使用更严格的方式判断后缀 ([a69ae0f](https://github.com/aomex/aomex/commit/a69ae0f791e18d6b322313709b3874e4efffd128))


### Features

* **cache:** 新的缓存库 ([cca0b52](https://github.com/aomex/aomex/commit/cca0b52d86029fb1303cd9bd1f362d2dd8b406b6))
* **console:** commander合并到console库 ([e41df73](https://github.com/aomex/aomex/commit/e41df73517ddefbad253d1decede8cc938e31f26))
* **serve-static:** 增加formatPath参数 ([226d8cd](https://github.com/aomex/aomex/commit/226d8cd914b907679bf0b68e0b00e21bc25cf42e))
* **swagger-ui:** swagger服务 ([c024922](https://github.com/aomex/aomex/commit/c02492206a9c7bc38964ee7a687a7e8bcf9b3f65))
* **swagger-ui:** 识别.yml后缀 ([bd8b716](https://github.com/aomex/aomex/commit/bd8b71642c93bb3a5e60412d73f6c5d4d4351907))
* **web:** router库合并到web库 ([7268973](https://github.com/aomex/aomex/commit/72689738b9a7eb1eb77c9b0bb651d47e58ed5532))
* **web:** 路由组支持设置文档说明 ([1452ecc](https://github.com/aomex/aomex/commit/1452ecc5ae6d50c5b4f230967dca5cbf58b1378d))


### BREAKING CHANGES

* **cache:** 1. 删除了memory-cache,redis-cache,file-cache
2. 采用适配器形式创建缓存实例
* **web:** @aomex/router已被删除
* **console:** @aomex/commander已被删除





# [1.7.0](https://github.com/aomex/aomex/compare/v1.6.0...v1.7.0) (2024-07-13)


### Features

* **async-trace:** traceMiddleware的记录回调函数增加ctx参数 ([7fbf5db](https://github.com/aomex/aomex/commit/7fbf5db76e6bf425c5d390bd1ede47c6d03600dc))
* **web:** 请求实体包含二进制类型时，采用multipart/form-data的文档格式 ([59f5c74](https://github.com/aomex/aomex/commit/59f5c74b2a4e23599042eb8f9ead860a10436298))





# [1.6.0](https://github.com/aomex/aomex/compare/v1.5.1...v1.6.0) (2024-07-05)


### Features

* **async-trace:** 追踪方法时允许不传参数 ([9aecbb4](https://github.com/aomex/aomex/commit/9aecbb4e88e20e58a26d8227e4fc98e1448ec998))
* **router:** 删除路径数组格式 ([f9a9a00](https://github.com/aomex/aomex/commit/f9a9a0022cbf387acc9d96d78d05019511046986))
* **web:** response.download修改签名 ([849b150](https://github.com/aomex/aomex/commit/849b1509f8eee7687189339ee4b77588f6451890))


### Performance Improvements

* **router:** 多个method共享匹配逻辑 ([b238d64](https://github.com/aomex/aomex/commit/b238d6418f0bcedc9867d38a6accabee66a81830))
* **router:** 路由细分为动静态路由，加速匹配 ([be9324f](https://github.com/aomex/aomex/commit/be9324f73da5132f50dbbeebe537a8e55b9d9c28))





## [1.5.1](https://github.com/aomex/aomex/compare/v1.5.0...v1.5.1) (2024-07-04)

**Note:** Version bump only for package aomex





# [1.5.0](https://github.com/aomex/aomex/compare/v1.4.0...v1.5.0) (2024-07-04)


### Bug Fixes

* **serve-static:** 发送压缩文件时不能设置content-length ([93ee4d6](https://github.com/aomex/aomex/commit/93ee4d6a4de930eee798d0bfe4819657a1a7d577))


### Features

* **openapi:** 增加generateOpenapi函数快速生成文档 ([b048aac](https://github.com/aomex/aomex/commit/b048aacc5ff8a21be499b2f3af42aa61f6209697))
* **router:** 路由增加文档属性 showInOpenapi ([cff6b01](https://github.com/aomex/aomex/commit/cff6b01834d1e5f3c07e1b9e2b903cf11138e51e))
* **web:** request.body改为同步获取 ([bbc2075](https://github.com/aomex/aomex/commit/bbc207535cb97ebb8e928ca07f8d51056259cfd2))





# [1.4.0](https://github.com/aomex/aomex/compare/v1.3.0...v1.4.0) (2024-06-29)


### Features

* **openapi:** 允许自定义指令名称 ([3b3a81b](https://github.com/aomex/aomex/commit/3b3a81b97f2b843810bb5bb8d2be58ee4175e398))
* **serve-static:** 增加静态文件服务 ([4eb67c0](https://github.com/aomex/aomex/commit/4eb67c03657afc0ec4a11b15b0b2d16685481c43))
* **web:** 开启debug时如实响应5xx错误信息 ([f6b0c82](https://github.com/aomex/aomex/commit/f6b0c82bf1123962e0848fc89c7179f0656c20fa))





# [1.3.0](https://github.com/aomex/aomex/compare/v1.2.0...v1.3.0) (2024-06-28)


### Bug Fixes

* 打包时遇到类型报错 ([486f4e5](https://github.com/aomex/aomex/commit/486f4e56fa663dba757c0f3a5fb7e37210f03ab8))


### Features

* **core:** 删除中间件链条概念 ([12f42e6](https://github.com/aomex/aomex/commit/12f42e6ba15f3118b98f5ff31832121b1b2b9896))





# [1.2.0](https://github.com/aomex/aomex/compare/v1.1.0...v1.2.0) (2024-06-27)


### Features

* **console:** 未找到指令时，只提示最匹配的一个指令 ([f0f42ca](https://github.com/aomex/aomex/commit/f0f42ca22cb3fd9a79a4f22aee7bdaa246866d10))
* **core:** 数字验证器增加precision方法 ([a565de1](https://github.com/aomex/aomex/commit/a565de18adf9015eea7abddf98927d08371763ac))





# 1.1.0 (2024-06-27)


### Features

* 初始化 ([3350159](https://github.com/aomex/aomex/commit/3350159454ad230e6d910405f907293b059b1f49))
