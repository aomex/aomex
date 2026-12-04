import { type ComposeFn, middleware } from '@aomex/common';
import {
  pathToFiles,
  type GlobPathOptions,
  getFileValues,
} from '@aomex/internal-file-import';
import { addRoute, createRouter, findRoute, type RouterContext } from 'rou3';
import type { WebMiddleware } from '../override';
import { Router } from './router';

export const routers = (options: GlobPathOptions | Router[]): WebMiddleware => {
  let initialized: boolean = false;
  const tree: RouterContext<ComposeFn> = createRouter();

  let routers: Router[];
  let promise: Promise<void> = Promise.resolve();

  if (isRouters(options)) {
    routers = options;
  } else {
    promise = pathToFiles(options).then(async (files) => {
      routers = await getFileValues<Router>(
        files,
        (item) => !!item && item instanceof Router,
      );
    });
  }

  const initialize = () => {
    for (let i = 0; i < routers.length; ++i) {
      const collected = routers[i]!['collect']();
      for (let j = 0; j < collected.length; ++j) {
        const item = collected[j]!;
        for (const method of item.methods) {
          // 同 method+uri 重复注册时，rou3 查找仍取先注册者
          addRoute(tree, method, item.uri, item.route);
        }
      }
    }
    initialized = true;
  };

  return middleware.web(async (ctx, next) => {
    if (!routers) await promise;
    if (!initialized) initialize();

    const rawMethod = ctx.request.method;
    // HEAD 复用 GET 路由表（与旧实现一致）
    const method = rawMethod === 'HEAD' ? 'GET' : rawMethod;
    const hit = findRoute(tree, method, ctx.request.pathname);
    if (!hit) return next();

    ctx.request.params = decodeRouteParams(hit.params);
    return hit.data(ctx, next);
  });
};

const isRouters = (options: GlobPathOptions | Router[]): options is Router[] => {
  return Array.isArray(options) && options.some((item) => item instanceof Router);
};

/** rou3 参数做 decodeURIComponent；无参数时用无原型空对象 */
const decodeRouteParams = (params?: Record<string, string>): Record<string, unknown> => {
  const out: Record<string, unknown> = Object.create(null);
  if (!params) return out;
  for (const key of Object.keys(params)) {
    const value = params[key]!;
    try {
      out[key] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  }
  return out;
};
