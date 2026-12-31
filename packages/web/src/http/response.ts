import { ServerResponse, type IncomingMessage } from 'node:http';
import { stringifyJSON } from '@aomex/common';
import type { WebApp } from './app';
import assert from 'node:assert';
import * as statuses from 'statuses';
import { Stream } from 'node:stream';
import { getMimeType } from '../utils/get-mime-type';
import type {
  UpperStringHeaderKeys,
  UpperArrayHeaderKeys,
  UpperHeaderKeys,
} from './header';
import stream from 'node:stream';
import { finished } from 'node:stream/promises';
import destroy from 'destroy';
import { HttpError } from '../utils';
import type { RedirectStatus } from '../middleware/response-media';
import type { WebContext } from './context';
import type { WebRequest } from './request';
import { create as createContentDisposition } from 'content-disposition';
import { basename, extname } from 'node:path';
import { createReadStream } from 'node:fs';
import { vary as setVary } from 'vary';
import typeIs from 'type-is';
import type { OutgoingHttpHeaders } from 'node:http';
import {
  stringifySetCookie,
  type SerializeOptions as CookieSerializeOptions,
} from 'cookie';
import { MIMEType } from 'node:util';
import { i18n } from '../i18n';
import { applyResponseEnvelope } from './envelope';
import { ServerSentEvents } from './sse';

/** `setCookie` / `removeCookie` 使用的 Cookie 序列化选项（来自 `cookie` 包） */
export type { CookieSerializeOptions };

export type Body = string | object | Stream | Buffer | null;
export type BodyType = 'string' | 'json' | 'stream' | 'buffer' | 'null';

export class WebResponse extends ServerResponse {
  app!: WebApp;
  res!: ServerResponse;
  ctx!: WebContext;

  declare req: WebRequest;
  declare statusMessage: string;

  private _body: Body = null;
  private _bodyType: BodyType = 'null';
  private _jsonString: string = '';
  /**
   * 是否明确设置过内容
   */
  private _explicitBody: boolean = false;
  /**
   * 是否明确设置过状态码
   */
  private _explicitStatus = false;
  /**
   * `formatError` 已写过错误响应；`onError` 跳过默认纯文本兜底
   */
  private _errorHandled = false;
  private _statusCode: number = 404;
  private _updatingContentType: boolean = false;

  /**
   * 为 `true` 时无条件跳过 `WebApp.envelope` 套壳。
   * 用于文档页、裸 OpenAPI JSON 等基础设施响应。
   * 业务路由请优先用 `response({ skipEnvelope: true })`，按状态码登记并同步 OpenAPI。
   */
  skipEnvelope = false;

  /**
   * 按状态码跳过套壳（由 `response({ skipEnvelope: true })` 登记）。
   * 仅当最终 `statusCode` 落在集合内时跳过。
   */
  protected skipEnvelopeStatuses = new Set<number>();

  constructor(req: IncomingMessage) {
    super(req);
    this.onError = this.onError.bind(this);
    this.flush = this.flush.bind(this);
  }

  /**
   * 默认 `404`；赋值走 {@link setStatus}（记录显式状态、同步 statusMessage 等）。
   * TS2611 — 父类声明为数据属性，不允许用访问器覆盖；Node 运行时可被原型访问器盖住。
   */
  // @ts-expect-error TS2611
  override get statusCode(): number {
    return this._statusCode;
  }

  override set statusCode(code: number) {
    this.setStatus(code);
  }

  get contentLength(): number {
    const length = this.getHeader('Content-Length');
    return length ? Number(length) : 0;
  }

  set contentLength(length: number) {
    if (!this.hasHeader('Transfer-Encoding')) {
      this.setHeader('Content-Length', length);
    }
  }

  get contentType(): string {
    try {
      const contentType = this.getHeader('Content-Type');
      if (!contentType) return '';
      const mime = new MIMEType(contentType);
      return mime.essence;
    } catch {
      return '';
    }
  }

  set contentType(typeOrFilenameOrExt: string) {
    const mimeType = getMimeType(typeOrFilenameOrExt);
    const msg = `不合法的类型：'${typeOrFilenameOrExt}'`;
    if (!mimeType) throw new TypeError(msg);
    this.setHeader('Content-Type', mimeType);
    this.updateContentType();
  }

  get body(): Body {
    return this._body;
  }

  set body(val: Body) {
    val = this._body = val == null ? null : val;
    this._explicitBody = true;
    this._bodyType = this.getBodyType(val);
    if (this._bodyType === 'json') {
      this._jsonString = stringifyJSON(val);
    }

    // 未设置状态码时，需要自动设置（默认状态为404）
    if (!this._explicitStatus) {
      this.statusCode = 200;
    }
    this.updateContentType();
  }

  /**
   * 下载文件。
   * 返回的 Promise 在响应结束（发送完成或关闭）后 settled，便于清理临时文件。
   *
   * @param filePath 路径
   * @param type 附件类型。默认值：`attachment`
   *
   * @link https://developer.mozilla.org/zh_CN/docs/Web/HTTP/Headers/Content-Disposition
   *
   */
  download(
    filePath: string,
    type: 'attachment' | 'inline' = 'attachment',
  ): Promise<void> {
    this.contentType = extname(filePath);
    // content-disposition@2+ 不再 basename，绝对路径会原样进 filename 造成路径泄露
    this.setHeader(
      'content-disposition',
      createContentDisposition(basename(filePath), { type }),
    );
    this.body = createReadStream(filePath);
    return finished(this);
  }

  /**
   * 打开 SSE（Server-Sent Events）连接。
   *
   * 也可由 `response({ contentType: 'sse', emit })` 打开通道，并把消息
   * 收窄为 `event`↔`data` 对应的联合；`emit: {}` 时不能发任何事件。
   *
   * ```typescript
   * const sse = ctx.response.sse();
   * // 或 ctx.sse()
   * await sse.emit({ event: 'ready', data: { ok: true } });
   * ```
   */
  sse<Msg extends ServerSentEvents.Message = ServerSentEvents.Message>(
    options?: ServerSentEvents.Options,
  ): ServerSentEvents<Msg> {
    return new ServerSentEvents<Msg>(this.ctx, options);
  }

  declare getHeader: {
    (name: UpperStringHeaderKeys): string | undefined;
    (name: UpperArrayHeaderKeys): string[] | undefined;
    (name: string): string | string[] | undefined;
  };

  declare getHeaderNames: () => (
    UpperStringHeaderKeys | UpperArrayHeaderKeys | (string & {})
  )[];

  declare getHeaders: () => OutgoingHttpHeaders;

  flush(): void | Promise<void> {
    if (!this.writable || this.headersSent) return;

    // 成功 / onError 最终都走这里；套壳须在 null→文案 转换之前
    const envelope = this.app['options'].envelope;
    if (envelope) {
      return applyResponseEnvelope(this, envelope).then(() => {
        this.writeFlushedBody();
      });
    }

    this.writeFlushedBody();
  }

  declare hasHeader: (
    name: UpperStringHeaderKeys | UpperArrayHeaderKeys | (string & {}),
  ) => boolean;

  isJSON(value: Body): value is object {
    return value === this.body
      ? this._bodyType === 'json'
      : this.getBodyType(value) === 'json';
  }

  matchContentType(type: string, ...types: string[]): string | null {
    const result = typeIs.is(this.contentType, type, ...types);
    return result === false ? null : result;
  }

  onError(error?: Error | null) {
    if (error == null) return;

    const err = HttpError.from(error);
    const ctx = this.ctx as WebContext & WebApp.Props;

    if (this.headersSent) {
      // SSE 等已 flush 的流无法改写成 JSON 错误；只记日志并结束连接
      this.app.emit('error', err, ctx);
      if (this.writable) this.end();
      return;
    }

    if (this._errorHandled) {
      // 已写 body；外侧中间件仍可能在上行 catch 里改了 err.headers
      err.headers && this.setHeaders(err.headers);
    } else {
      this.removeHeaders(...this.getHeaderNames());
      err.headers && this.setHeaders(err.headers);
      // 先丢掉已写入的 body，避免 `statusCode` 按旧 JSON 把 Content-Type 设回去
      this.clearBody();
      this.statusCode = err.statusCode;
      this.ctx.send(
        err.expose ? err.message : (statuses.message[this.statusCode] ?? 'Error'),
      );
    }

    this.app.emit('error', err, ctx);
    return this.flush();
  }

  redirect(url: string): void;
  redirect(statusCode: RedirectStatus, url: string): void;
  redirect(status: number | string, url?: string): void {
    url = typeof url === 'string' ? url : status.toString();
    this.statusCode = typeof status === 'string' ? 302 : status;
    const href = new URL(url).href;
    this.setHeader('location', href);

    if (this.req.accept.types('text/html')) {
      this.contentType = 'text/html';
      this.body = i18n.t('response.redirect', {
        url: `<a href="${href}">${url
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
          .replaceAll('"', '&quot;')
          .replaceAll("'", '&#39;')}</a>`,
      });
    } else {
      this.contentType = 'text/plain';
      this.body = i18n.t('response.redirect', { url });
    }
  }

  /**
   * 删除 Cookie。浏览器按 `name` + `domain` + `path` 匹配，须与设置时一致才能清掉
   */
  removeCookie(name: string, options?: Pick<CookieSerializeOptions, 'path' | 'domain'>) {
    return this.setCookie(name, '', {
      ...options,
      maxAge: undefined,
      expires: new Date(0),
    });
  }

  declare removeHeader: (
    name: UpperStringHeaderKeys | UpperArrayHeaderKeys | (string & {}),
  ) => void;

  removeHeaders(
    ...headers: ((string & {}) | UpperStringHeaderKeys | UpperArrayHeaderKeys)[]
  ): void {
    headers.forEach(this.removeHeader.bind(this));
  }

  setCookie(name: string, value: string, options?: CookieSerializeOptions) {
    const { encode, ...attrs } = options ?? {};
    const cookies = this.getHeader('Set-Cookie') || [];
    cookies.push(
      stringifySetCookie(
        {
          name,
          value,
          path: '/',
          sameSite: true,
          httpOnly: true,
          secure: this.req.secure,
          ...attrs,
        },
        encode ? { encode } : undefined,
      ),
    );
    this.setHeader('Set-Cookie', cookies);
  }

  declare setHeader: {
    <T extends WebResponse>(name: UpperStringHeaderKeys, value: number | string): T;
    <T extends WebResponse>(name: UpperArrayHeaderKeys, value: readonly string[]): T;
    <T extends WebResponse>(name: string, value: number | string | readonly string[]): T;
  };

  override setHeaders(
    headers:
      | Headers
      | Map<string, string | number | readonly string[]>
      | ({
          [K: string]: string | number | readonly string[];
        } & { [K in UpperStringHeaderKeys]?: string | number } & {
          [K in UpperArrayHeaderKeys]?: readonly string[];
        }),
  ): this {
    if (headers instanceof Headers || headers instanceof Map) {
      return super.setHeaders(headers);
    }
    return super.setHeaders(new Map(Object.entries(headers)));
  }

  vary(
    field: UpperHeaderKeys | UpperHeaderKeys[] | (string & {}) | (string & {})[],
  ): string {
    setVary(this, field);
    return this.getHeader('Vary')!;
  }

  /** 套壳完成后写出当前 body（`flush` 的同步收尾） */
  protected writeFlushedBody(): void {
    if (!this.writable || this.headersSent) return;

    // null需要转换成字符串
    if (this.body === null) {
      if (this.contentType === 'application/json') {
        this.body = String(null);
      } else if (this._explicitBody) {
        this.body = '';
      } else {
        // 如果用户没有设置过status，则设置body的时候会修改为200。默认status == 404
        this.statusCode = this.statusCode;
        this.body = String(this.statusMessage || statuses.message[this.statusCode]);
      }
    }

    const { _bodyType } = this;

    if (statuses.isEmpty(this.statusCode)) return void this.end();
    if (this.req.method === 'HEAD') return void this.end();
    if (_bodyType === 'json') return void this.end(this._jsonString);
    if (_bodyType === 'string') return void this.end(this.body);
    if (_bodyType === 'buffer') return void this.end(this.body);
    if (_bodyType === 'stream') {
      const output = this.body as stream;
      if (!output.listenerCount('error')) {
        output.once('error', this.onError);
      }
      stream.finished(this, () => {
        destroy(output);
      });
      return void output.pipe(this);
    }
  }

  /** 丢掉已写入内容，不改 `_explicitBody`，避免 `statusCode` 按旧 JSON 重设 Content-Type */
  protected clearBody(): void {
    this._body = null;
    this._bodyType = 'null';
    this._jsonString = '';
  }

  protected setStatus(code: number) {
    assert(code >= 100 && code <= 999);
    this._statusCode = code;
    this._explicitStatus = true;
    this.statusMessage = String(statuses.message[code] || code);
    if (statuses.isEmpty(code)) {
      this.body = null;
    } else {
      // 如果先设置body再设置的status，则header可能不准确，需要重新设置
      this.updateContentType();
    }
  }

  protected updateContentType(): void {
    if (this._updatingContentType) return;
    this._updatingContentType = true;

    const { _bodyType } = this;
    const missType = !this.hasHeader('Content-Type');

    if (_bodyType === 'json') {
      this.contentLength = Buffer.byteLength(this._jsonString);
      if (missType) {
        this.contentType = 'application/json';
      }
    } else if (_bodyType === 'string') {
      const body = this.body as string;
      this.contentLength = Buffer.byteLength(body);
      if (missType) {
        this.contentType = /^\s*</.test(body) ? 'text/html' : 'text/plain';
      }
    } else if (_bodyType === 'null') {
      if (statuses.isEmpty(this.statusCode)) {
        // 设置空状态码
        this.removeHeaders('Content-Type', 'Content-Length', 'Transfer-Encoding');
      } else if (this.contentType === 'application/json') {
        this.contentLength = Buffer.byteLength(String(null));
      } else {
        // 业务未处理完，不能改变body的值，等 flush() 响应时处理
      }
    } else if (_bodyType === 'buffer') {
      const body = this.body as Buffer;
      this.contentLength = body.length;
      if (missType) {
        this.contentType = 'application/octet-stream';
      }
    } else if (_bodyType === 'stream') {
      if (missType) {
        this.contentType = 'application/octet-stream';
      }
    }

    this._updatingContentType = false;
  }

  protected getBodyType(body: Body): BodyType {
    if (body == null) return 'null';
    if (typeof body === 'string') return 'string';
    if (Buffer.isBuffer(body)) return 'buffer';
    if (body instanceof Stream) return 'stream';
    return 'json';
  }
}
