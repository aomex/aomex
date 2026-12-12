import { HttpError, type WebContext, type WebMiddleware } from '@aomex/web';
import { middleware } from '@aomex/common';
import { append as appendVary } from 'vary';
import { i18n } from './i18n';

export interface CorsOptions {
  /**
   * 设置报头 Access-Control-Allow-Origin，表示该响应的资源是否被允许与给定的来源（origin）共享。
   * 默认值：未开启凭证时回写请求报头 `Origin`；开启凭证时必须显式配置，否则抛错
   * - 字符串：与数组相同的匹配规则，命中后回写请求 `Origin`；空字符串表示禁用 CORS；
   *   不包含凭据时也可设为 `*`，表示同意任意跨源请求（写死 `Access-Control-Allow-Origin: *`）
   * - 数组：白名单模式；仅当请求 `Origin` 命中列表时回写该来源。无 `*` 时为整串精确匹配（无 URL 规范化）；
   *   含 `*` 时：`*` 必须独占一个标签（两侧为边界），匹配除 `.` 以外的连续字符，如 `*.example.com`；
   *   `*example.com` 这类粘连写法永不命中；模式含 `://` 时对完整 Origin 匹配，否则只对 hostname 匹配
   * - 函数：按请求动态返回允许来源（或 `undefined` / `''` 禁用）；开启凭证时勿盲反射请求 `Origin`
   * - 任意模式下都不会对 `Origin: null` 授予 CORS（沙箱可伪造该值）
   */
  origin?:
    | string
    | string[]
    | ((ctx: WebContext) => string | undefined | Promise<string | undefined>);

  /**
   * 设置报头 Access-Control-Allow-Methods，表示客户端所要访问的资源允许使用的方法或方法列表。
   * 默认值：`GET,HEAD,QUERY,PUT,POST,DELETE,PATCH`
   */
  allowMethods?: string[] | string;

  /**
   * 设置报头 Access-Control-Expose-Headers，指示哪些响应报头可暴露给浏览器脚本。
   * 默认值：不设置该报头（浏览器仅暴露 CORS 安全列表：`Cache-Control`、`Content-Language`、`Content-Length`、`Content-Type`、`Expires`、`Last-Modified`、`Pragma`）
   *
   * ```typescript
   * cors({
   *   exposeHeaders: ['Content-Encoding', 'Kuma-Revision'],
   * });
   * ```
   *
   * @see https://developer.mozilla.org/zh_CN/docs/Web/HTTP/Headers/Access-Control-Expose-Headers
   */
  exposeHeaders?: string[] | string;

  /**
   * 设置报头 Access-Control-Allow-Headers。
   * 默认值：镜像请求报头 `Access-Control-Request-Headers`
   */
  allowHeaders?: string[] | string;

  /**
   * 设置报头 Access-Control-Max-Age，表示 `Access-Control-Allow-Methods` 与 `Access-Control-Allow-Headers` 可被缓存的最长时间。
   * 默认值：`3600`（单位：秒）
   *
   * 若为 `-1`，表示禁用缓存，每次请求前都需要 OPTIONS 预检
   */
  maxAge?: number | string;

  /**
   * 设置报头 Access-Control-Allow-Credentials。Credentials 可代表 cookies、authorization headers 或 TLS client certificates，需与客户端 `XMLHttpRequest.withCredentials` 或 Fetch `credentials` 配合使用。
   * 默认值：`false`
   *
   * 规范禁止 `Access-Control-Allow-Origin: *` 与凭证同时出现。开启凭证时必须显式配置允许来源（`origin` 或 `allowLocalhost`）：
   * - 未配置 `origin` 且未开启 `allowLocalhost`：直接抛错（静态 `credentials: true` 在创建时抛；`credentials` 为函数且返回 `true` 时在请求阶段抛）
   * - 解析结果为 `*`（含静态配置与函数返回）：直接抛错
   */
  credentials?: ((ctx: WebContext) => boolean | Promise<boolean>) | boolean;

  /**
   * 响应增加 `Cross-Origin-Opener-Policy` 与 `Cross-Origin-Embedder-Policy` 报头。
   * 默认值：`false`
   *
   * @see https://developer.mozilla.org/en_US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer/Planned_changes
   */
  secureContext?: boolean;

  /**
   * 处理请求报头 `Access-Control-Request-Private-Network`，并返回 `Access-Control-Allow-Private-Network`。
   * 默认值：`false`
   *
   * @link https://github.com/WICG/private-network-access
   */
  privateNetworkAccess?: boolean;

  /**
   * 额外放行本机开发来源，避免把 `localhost` 写进业务 `origin` 白名单。
   * 默认值：`false`
   *
   * 开启后，若请求 `Origin` 的 hostname 为 `localhost`、`*.localhost`、`127.0.0.1` 或 `::1`
   *（协议限 `http:` / `https:`，任意端口），则回写该来源。可与 `origin` 白名单并用；
   * 仅开启本项、未配置 `origin` 时只放行本机，不会默认反射任意跨域来源。
   *
   * 请用环境变量在开发环境打开、生产关闭（`process.env` 请用下标访问）：
   *
   * ```typescript
   * cors({
   *   origin: ['https://app.example.com'],
   *   allowLocalhost: process.env['NODE_ENV'] !== 'production',
   * });
   * ```
   */
  allowLocalhost?: boolean;
}

/**
 * 解析规范 Origin：http(s)、无 userinfo、报头原文须等于 `url.origin`。
 * `null`、空标签主机（前导/尾随点、`..`）一律失败关闭。
 */
const parseCanonicalOrigin = (requestOrigin: string): URL | undefined => {
  try {
    const url = new URL(requestOrigin);
    const host = url.hostname;
    if (
      (url.protocol !== 'http:' && url.protocol !== 'https:') ||
      url.username ||
      url.password ||
      requestOrigin !== url.origin ||
      !host ||
      host.startsWith('.') ||
      host.endsWith('.') ||
      host.includes('..')
    ) {
      return undefined;
    }
    return url;
  } catch {
    return undefined;
  }
};

/** 去掉标签边界上的 `*` 后若仍含 `*`，说明存在粘连通配 */
const hasUnsafeWildcard = (pattern: string): boolean =>
  /\*/.test(pattern.replace(/(?<=^|[./:])\*(?=$|[./:])/g, ''));

/**
 * 将白名单条目编译为匹配函数。
 * - 无 `*`：整串精确匹配
 * - 有 `*`：单标签通配；无协议时只比 hostname，否则比完整 Origin
 * - 字面量 `*`、粘连通配：永不命中
 */
const compileOriginPattern = (pattern: string): ((requestOrigin: string) => boolean) => {
  if (pattern === '*' || hasUnsafeWildcard(pattern)) return () => false;

  const wildcard = pattern.includes('*');
  const re = wildcard
    ? new RegExp(
        `^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^.]+')}$`,
        'i',
      )
    : undefined;
  const field = wildcard && !pattern.includes('://') ? 'hostname' : 'origin';

  return (requestOrigin) => {
    const url = parseCanonicalOrigin(requestOrigin);
    if (!url) return false;
    return re ? re.test(url[field]) : url.origin === pattern;
  };
};

/** 回环主机：localhost / *.localhost（无空标签）/ 127.0.0.1 / ::1（方括号须成对） */
const LOCALHOST_HOST_RE =
  /^(?:localhost|127\.0\.0\.1|::1|\[::1\]|(?:[^.]+\.)+localhost)$/i;

const isLocalhostOrigin = (requestOrigin: string): boolean => {
  const url = parseCanonicalOrigin(requestOrigin);
  return !!url && LOCALHOST_HOST_RE.test(url.hostname);
};

/**
 * `CORS`，全称Cross-Origin Resource Sharing，是一种允许当前域（domain）的资源（比如html/js/web service）被其他域（domain）的脚本请求访问的机制，通常由于同域安全策略（the same-origin security policy），浏览器会禁止跨域请求。
 */
export const cors = (options: CorsOptions = {}): WebMiddleware => {
  // 是否显式传了 origin（含空数组 / 函数）；与「漏配」区分
  const originConfigured = options.origin !== undefined;
  const allowLocalhost = !!options.allowLocalhost;
  // 开凭证时：origin 或 allowLocalhost 任一即可，禁止「未配置却默认反射」
  const allowSourceConfigured = originConfigured || allowLocalhost;

  options = {
    allowMethods: 'GET,HEAD,QUERY,PUT,POST,DELETE,PATCH',
    secureContext: false,
    maxAge: 3600,
    ...options,
  };

  (<const>['exposeHeaders', 'allowMethods', 'allowHeaders']).forEach((key) => {
    const value = options[key];
    if (Array.isArray(value)) {
      options[key] = value.join(',');
    }
  });

  if (options.maxAge !== undefined) {
    options.maxAge = String(options.maxAge);
  }

  // 静态非法组合尽早失败，避免带着错误配置启动
  if (options.credentials === true) {
    if (!allowSourceConfigured) {
      throw new Error(i18n.t('credentials_without_origin'));
    }
    if (options.origin === '*') {
      throw new Error(i18n.t('credentials_with_wildcard_origin'));
    }
  }

  // 字符串先归一成单元素数组，与数组共用同一套匹配；'*' / '' 仍是 ACAO 通配 / 显式禁用
  const originPatterns = Array.isArray(options.origin)
    ? options.origin
    : typeof options.origin === 'string' &&
        options.origin !== '*' &&
        options.origin !== ''
      ? [options.origin]
      : undefined;
  const originMatchers = originPatterns?.map(compileOriginPattern);

  return middleware.web(async (ctx, next) => {
    const { request, response } = ctx;
    const originHeader = request.headers['origin'];
    // 多值 Origin 视为不可信，不参与匹配与回写
    const requestOrigin = typeof originHeader === 'string' ? originHeader : undefined;

    // 如果服务器未使用通配符“*”，而是指定了明确的来源，那么为了向客户端表明服务器的返回会根据 Origin 请求报头而有所不同，必须在 Vary 响应报头中包含 Origin
    response.vary('Origin');

    let credentials: boolean;
    if (typeof options.credentials === 'function') {
      credentials = await options.credentials(ctx);
    } else {
      credentials = !!options.credentials;
    }

    // credentials 为函数且返回 true、同时又漏配允许来源：请求阶段抛错
    if (credentials && !allowSourceConfigured) {
      throw new Error(i18n.t('credentials_without_origin'));
    }

    let origin: string | undefined;
    // origin: '' 为显式禁用，不叠加 allowLocalhost
    let originDisabled = false;
    if (typeof options.origin === 'function') {
      const result = await options.origin(ctx);
      if (result === '') {
        origin = undefined;
        originDisabled = true;
      } else {
        origin = result;
      }
    } else if (originMatchers) {
      // 命中后回写请求 Origin（规范不允许对凭证请求返回多个来源）
      origin =
        requestOrigin && originMatchers.some((match) => match(requestOrigin))
          ? requestOrigin
          : undefined;
    } else if (typeof options.origin === 'string') {
      // 仅剩 '*'（写死 ACAO）或 ''（显式禁用）
      if (options.origin === '') {
        origin = undefined;
        originDisabled = true;
      } else {
        origin = options.origin;
      }
    } else if (allowLocalhost) {
      // 仅本机开关：不反射任意来源，交由下方 isLocalhostOrigin 补齐
      origin = undefined;
    } else {
      // 未配置 origin：回写请求 Origin（公开跨域默认；开凭证时已在上方抛错）
      origin = requestOrigin;
    }
    if (
      !origin &&
      !originDisabled &&
      allowLocalhost &&
      requestOrigin &&
      isLocalhostOrigin(requestOrigin)
    ) {
      origin = requestOrigin;
    }
    // 无来源、ACAO:* 以外的非规范来源（含 null）一律不授予 CORS
    if (!origin || (origin !== '*' && !parseCanonicalOrigin(origin))) {
      return next();
    }
    // 动态解析后仍可能出现 credentials + *（函数返回）
    if (credentials && origin === '*') {
      throw new Error(i18n.t('credentials_with_wildcard_origin'));
    }

    if (request.method === 'OPTIONS') {
      if (!request.headers['access-control-request-method']) return next();

      response.setHeader('Access-Control-Allow-Origin', origin);
      credentials && response.setHeader('Access-Control-Allow-Credentials', 'true');
      options.maxAge && response.setHeader('Access-Control-Max-Age', options.maxAge);
      options.privateNetworkAccess &&
        request.headers['access-control-request-private-network'] &&
        response.setHeader('Access-Control-Allow-Private-Network', 'true');
      options.allowMethods &&
        response.setHeader('Access-Control-Allow-Methods', options.allowMethods);
      if (options.secureContext) {
        response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
        response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      }
      const allowHeaders =
        options.allowHeaders || request.headers['access-control-request-headers'];
      if (allowHeaders) {
        response.setHeader('Access-Control-Allow-Headers', allowHeaders);
      }

      return ctx.send(204);
    }

    const corsHeaders: Record<string, any> = {};
    function setAndRecordHeader(key: string, value: any) {
      response.setHeader(key, value);
      corsHeaders[key] = value;
    }

    setAndRecordHeader('Access-Control-Allow-Origin', origin);
    credentials && setAndRecordHeader('Access-Control-Allow-Credentials', 'true');
    options.exposeHeaders &&
      setAndRecordHeader('Access-Control-Expose-Headers', options.exposeHeaders);
    if (options.secureContext) {
      setAndRecordHeader('Cross-Origin-Opener-Policy', 'same-origin');
      setAndRecordHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    }

    return next().catch((e) => {
      const err = HttpError.from(e);
      const errHeaders = err.headers || {};
      const varyWithOrigin = appendVary(
        String(errHeaders['vary'] || errHeaders['Vary'] || ''),
        'Origin',
      );
      delete errHeaders['Vary'];
      err.headers = {
        ...errHeaders,
        ...corsHeaders,
        ...{ vary: varyWithOrigin },
      };
      return Promise.reject(err);
    });
  });
};
