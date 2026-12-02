import { TestWebApp } from '../../src/testing';
import { middleware, rule } from '@aomex/common';
import { type TypeEqual, expectType } from 'ts-expect';
import { response, Router, WebContext } from '../../src';
// 创建实例
{
  new Router();
  new Router({});
  new Router({ prefix: '/' });
  new Router({ mount: [] });
  new Router({ mount: [middleware.web(() => {})] });
  // @ts-expect-error
  new Router({ mount: {} });
}

// 创建路由
{
  const router = new Router();
  router.get('/', {
    action: (ctx) => {
      expectType<WebContext>(ctx);
    },
  });
  router.get(['/a', '/b'], {
    action: (ctx) => {
      expectType<WebContext>(ctx);
    },
  });
  router.query('/', {
    action: (ctx) => {
      expectType<WebContext>(ctx);
    },
  });
  router.query(['/q1', '/q2'] as const, {
    action: (ctx) => {
      expectType<WebContext>(ctx);
    },
  });
  router.customize(['QUERY'], '/', {
    action: (ctx) => {
      expectType<WebContext>(ctx);
    },
  });
  router.customize(['POST', 'DELETE'], ['/x', '/y'], {
    action: (ctx) => {
      expectType<WebContext>(ctx);
    },
  });
  // @ts-expect-error
  router.get('/', {});
  // @ts-expect-error
  router.get(['/a'], {});
  // @ts-expect-error
  router.query('/', {});
  // @ts-expect-error
  router.customize(['QUERY'], '/', {});
}
// 中间件
declare module '@aomex/web' {
  namespace WebApp {
    type T = WebApp.Infer<typeof app>;
    interface Props extends T {}
  }
}
const app = new TestWebApp({
  mount: [
    middleware.web<{ abcde: boolean }>(() => {}),
    middleware.web<{ foo?: string }>(() => {}),
  ],
});
{
  const router = new Router({
    mount: [middleware.web<{ x: { y: 'z' } }>(() => {})],
  });

  router.get('/', {
    mount: [
      middleware.web<{ a: boolean }>(() => {}),
      middleware.web<{ b: string | undefined }>(() => {}),
    ],
    action: (ctx) => {
      const x = ctx.x;
      expectType<TypeEqual<{ y: 'z' }, typeof x>>(true);
      expectType<boolean>(ctx.a);
      expectType<string | undefined>(ctx.b);
      expectType<boolean>(ctx.abcde);
      expectType<string | undefined>(ctx.foo);
    },
  });

  router.get('', {
    mount: [middleware.web(() => {}), middleware.mixin(() => {})],
    action: () => {},
  });

  router.get('', {
    // @ts-expect-error
    mount: [middleware.console(() => {})],
    action: () => {},
  });

  router.get('', {
    // @ts-expect-error
    mount: [middleware.console(() => {})],
    action: () => {},
  });
}

// 响应方法定制
{
  const router = new Router();

  router.get('/', {
    action: (ctx) => {
      ctx.send(200, 'foo');
      ctx.send(201, 'foo');
      ctx.send(123, { foo: 'bar' });

      ctx.redirect('http://');
      ctx.redirect(302, 'http');
      // @ts-expect-error 305 已废弃（RFC 9110），不在 RedirectStatus
      ctx.redirect(305, 'http');

      ctx.throw(500);
      ctx.throw(503, 'error');
    },
  });

  router.get('/', {
    mount: [
      middleware.web<{ a: string }>(() => {}),
      response({
        statusCode: 200,
        content: rule.anyOf([rule.string(), rule.object({ foo: rule.string() })]),
      }),
    ],
    action: (ctx) => {
      ctx.send('foo');
      ctx.send(200, 'foo');
      ctx.send(200, { foo: 'bar' });
      ctx.send({ foo: 'bar' });
      // @ts-expect-error
      ctx.send();
      // @ts-expect-error
      ctx.send(201, 'foo');

      // @ts-expect-error
      ctx.redirect;
      // @ts-expect-error
      ctx.throw;
    },
  });

  router.get('/', {
    mount: [
      response({
        statusCode: 302,
      }),
    ],
    action: (ctx) => {
      ctx.redirect(302, 'foo bar');
      ctx.redirect(302, 'foo bar');
      // @ts-expect-error
      ctx.send;
      // @ts-expect-error
      ctx.throw;
    },
  });

  router.get('/', {
    mount: [
      response({
        statusCode: 200,
        content: rule.string(),
      }),
      response({
        statusCode: 201,
        content: rule.string(),
      }),
      response({
        statusCode: 401,
      }),
      response({
        statusCode: 302,
      }),
    ],
    action: (ctx) => {
      ctx.send(200, 'foo bar');
      ctx.send(201, 'foo bar');
      // @ts-expect-error
      ctx.send(202, 'foo bar');

      ctx.redirect(302, 'http');
      // @ts-expect-error
      ctx.redirect(301, 'http');

      ctx.throw(401);
      // @ts-expect-error
      ctx.throw(402);
    },
  });
}
