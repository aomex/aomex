import { Middleware, middleware, type OpenAPI } from '@aomex/common';
import type { Union2Intersection } from '@aomex/internal-tools';
import { match, type MatchFunction, type ParamData } from 'path-to-regexp';
import type { WebMiddlewareToken } from '../override';
import type { WebContext } from '../http';

export declare namespace Builder {
  export type Interface<
    Props extends object | unknown,
    T extends WebMiddlewareToken[] | [],
  > = Props & Union2Intersection<Middleware.CollectArrayType<T[number]>>;

  export type Context<
    Props extends object | unknown,
    T extends WebMiddlewareToken[] | [],
  > = Interface<Props, T> & OverrideWebContext<Interface<Props, T>>;

  /**
   * `response()` 可能注入的方法。互斥规则见 `response` 的 JSDoc。
   *
   * Builder：Props 只要出现其中任一，即从 `WebContext` **整组**剔除这四个，
   * 再仅加回 Props 里声明的（避免 `sse`+`throw` 与基类签名交叉）。
   */
  type ResponseMethods = 'send' | 'throw' | 'redirect' | 'sse';

  type OverrideWebContext<Props extends object | unknown> =
    Extract<keyof Props, ResponseMethods> extends never
      ? WebContext
      : Omit<WebContext, ResponseMethods>;

  export type Docs = Omit<
    OpenAPI.OperationObject,
    'parameters' | 'requestBody' | 'responses'
  > & {
    /**
     * 生成openapi时是否展示当前路由。默认：`true`
     */
    showInOpenapi?: boolean;
  };
}

export interface BuilderOptions<
  Props extends object | unknown,
  T extends WebMiddlewareToken[] | [],
> {
  /**
   * 禁用当前路由。默认 `false`
   */
  disabled?: boolean;
  mount?: T;
  docs?: Builder.Docs;
  action: (ctx: Builder.Context<Props, T>) => any;
}

const pureUriPattern = /^[\/a-z0-9-_]+$/i;
const duplicatedSlash = /\/{2,}/g;
const sideSlash = /(^\/|\/$)/g;

export class Builder<
  Props extends object | unknown = object,
  T extends WebMiddlewareToken[] | [] = [],
> {
  static METHODS = <const>['GET', 'QUERY', 'POST', 'PUT', 'PATCH', 'DELETE'];

  public readonly uri: string;
  public readonly docs: Builder.Docs;
  protected readonly middlewareList: WebMiddlewareToken[];
  protected readonly matchFn: MatchFunction<ParamData>;

  constructor(
    prefix: string,
    uri: string,
    protected readonly methods: readonly (typeof Builder.METHODS)[number][],
    options: BuilderOptions<Props, T>,
  ) {
    this.uri =
      '/' + (prefix + uri).replaceAll(duplicatedSlash, '/').replaceAll(sideSlash, '');
    this.docs = { ...options.docs };
    this.docs.showInOpenapi ??= true;
    this.middlewareList = [
      ...(options.mount || []),
      middleware.web((ctx, _) => options.action(ctx as any)),
    ];
    this.matchFn = match(this.uri);
  }

  public isPureUri() {
    return pureUriPattern.test(this.uri);
  }

  public match(pathname: string): Record<string, unknown> | false {
    const matchResult = this.matchFn(pathname);
    return matchResult ? matchResult.params : false;
  }
}
