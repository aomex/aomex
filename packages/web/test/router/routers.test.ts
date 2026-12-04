import { TestWebApp } from '../../src/testing';
import { expect, test, vitest } from 'vitest';
import { dirname, join } from 'node:path';
import { middleware } from '@aomex/common';
import type Test from 'supertest/lib/test';
import supertest from 'supertest';
import { Router, routers } from '../../src';
import { router as routerA } from '../fixture/routers/a.router';
const dir = dirname(import.meta.dirname);

/** HTTP QUERY 须带 Content-Type（RFC 10008 / parseBody） */
const query = (agent: ReturnType<typeof supertest>, url: string): Test =>
  (agent.query as unknown as (url: string) => Test)(url).set(
    'Content-Type',
    'application/json',
  );

test('从路径动态加载', async () => {
  const app = new TestWebApp({
    mount: [routers(join(dir, 'fixture', 'routers'))],
  });
  await supertest(app.listen()).get('/test1').expect(200, 'foo');
  await supertest(app.listen()).get('/test2').expect(200, 'bar');
});

test('直接传入路由', async () => {
  const router = new Router({ prefix: '/test' });
  router.get('/users', {
    action: (ctx) => {
      ctx.send('foo-bar');
    },
  });
  const app = new TestWebApp({
    mount: [routers([router])],
  });
  await supertest(app.listen()).get('/test/users').expect(200, 'foo-bar');
});

test('路由实例只收集一次', async () => {
  const app = new TestWebApp({
    mount: [routers(join(dir, 'fixture', 'routers'))],
  });

  const spy = vitest.spyOn(routerA, 'collect');

  const agent = supertest(app.listen());
  await Promise.all([
    agent.get('/test1'),
    agent.get('/test2'),
    agent.get('/test1'),
    agent.get('/test2'),
    agent.get('/test1'),
    agent.get('/test2'),
    agent.post('/test1'),
    agent.post('/test2'),
  ]);
  expect(spy).toHaveBeenCalledTimes(1);
  spy.mockRestore();
});

test('相同静态路径不覆盖', async () => {
  const router = new Router();
  router.get('/foo', { action: (ctx) => ctx.send('foo!') });
  router.get('/foo', { action: (ctx) => ctx.send('bar!') });
  const app = new TestWebApp({
    mount: [routers([router])],
  });
  await supertest(app.listen()).get('/foo').expect(200, 'foo!');
});

test('相同动态路径不覆盖', async () => {
  const router = new Router();
  router.get('/foo/:bar', { action: (ctx) => ctx.send('foo!') });
  router.get('/foo/:bar', { action: (ctx) => ctx.send('bar!') });
  const app = new TestWebApp({
    mount: [routers([router])],
  });
  await supertest(app.listen()).get('/foo/x').expect(200, 'foo!');
});

test('静态路径比动态路径优先匹配', async () => {
  const router = new Router();
  router.get('/:foo', { action: (ctx) => ctx.send('foo!') });
  router.get('/bar', { action: (ctx) => ctx.send('bar!') });
  const app = new TestWebApp({
    mount: [routers([router])],
  });
  await supertest(app.listen()).get('/bar').expect(200, 'bar!');
  await supertest(app.listen()).get('/baz').expect(200, 'foo!');
});

test('未匹配上路由时继续其他中间件', async () => {
  const spy = vitest.fn();
  const app = new TestWebApp({
    mount: [routers(join(dir, 'fixture', 'routers')), middleware.web(spy)],
  });
  await supertest(app.listen()).get('/test1');
  expect(spy).toHaveBeenCalledTimes(0);
  await supertest(app.listen()).get('/not-match');
  expect(spy).toHaveBeenCalledOnce();
});

test('head请求与复用get请求', async () => {
  const app = new TestWebApp({
    mount: [routers(join(dir, 'fixture', 'routers'))],
  });
  await supertest(app.listen()).head('/test1').expect(200);
});

test('路径参数与尾斜杠', async () => {
  const router = new Router();
  router.get('/users/:userId/posts/:postId', {
    action: (ctx) => ctx.send(ctx.request.params),
  });
  const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
  await agent.get('/users/2/posts/5678').expect(200, { userId: '2', postId: '5678' });
  await agent.get('/users/2/posts/5678/').expect(200, { userId: '2', postId: '5678' });
});

test('参数百分号解码与非法编码', async () => {
  const router = new Router();
  router.get('/users/:userId/posts/:postId', {
    action: (ctx) => ctx.send(ctx.request.params),
  });
  router.get('/items/:id', {
    action: (ctx) => ctx.send(ctx.request.params),
  });
  const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
  await agent.get('/users/%23/posts/xxxx').expect(200, { userId: '#', postId: 'xxxx' });
  await agent.get('/items/%E0%A4%A').expect(200, { id: '%E0%A4%A' });
});

test('静态段百分号编码不匹配明文路由（失败关闭）', async () => {
  const router = new Router();
  router.get('/admin', {
    action: (ctx) => ctx.send(ctx.request.pathname),
  });
  router.get('/a/b', {
    action: (ctx) => ctx.send(ctx.request.pathname),
  });
  const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
  await agent.get('/admin').expect(200, '/admin');
  // %61 = a；路由按 URL.pathname 字面匹配，不把编码段当明文
  await agent.get('/%61dmin').expect(404);
  // %2F 不会被解成路径分隔，进不了 /a/b
  await agent.get('/a%2Fb').expect(404);
});

test('同段多参数末段贪婪', async () => {
  const router = new Router();
  router.get('/:file.:ext', {
    action: (ctx) => ctx.send(ctx.request.params),
  });
  const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
  await agent.get('/foo.json.html').expect(200, { file: 'foo', ext: 'json.html' });
  await agent.get('/foo.json').expect(200, { file: 'foo', ext: 'json' });
  await agent.get('/foo').expect(404);
  await agent.get('/foo.').expect(404);
});

test('通配 :path+ / :path*', async () => {
  const required = new Router();
  required.get('/files/:path+', {
    action: (ctx) => ctx.send(ctx.request.params),
  });
  const requiredAgent = supertest(
    new TestWebApp({ mount: [routers([required])] }).listen(),
  );
  await requiredAgent.get('/files/a/b/c').expect(200, { path: 'a/b/c' });
  await requiredAgent.get('/files').expect(404);

  const optional = new Router();
  optional.get('/files/:path*', {
    action: (ctx) => ctx.send(ctx.request.params),
  });
  const optionalAgent = supertest(
    new TestWebApp({ mount: [routers([optional])] }).listen(),
  );
  await optionalAgent.get('/files').expect(200, {});
  await optionalAgent.get('/files/a/b').expect(200, { path: 'a/b' });
});

test('可选命名参数 :id?', async () => {
  const router = new Router();
  router.get('/users/:id?', {
    action: (ctx) => ctx.send(ctx.request.params),
  });
  const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
  await agent.get('/users').expect(200, {});
  await agent.get('/users/42').expect(200, { id: '42' });
  await agent.get('/users/42/extra').expect(404);
});

test('非法路径在注册时抛出', () => {
  const router = new Router();
  expect(() => router.get('/:', { action: () => {} })).toThrow(
    'rou3: invalid param name "" (/:)',
  );
});

test('静态路径必须完整匹配', async () => {
  const router = new Router();
  router.get('/users', { action: (ctx) => ctx.send('ok') });
  const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
  for (const uri of [
    '/123users',
    '/users123',
    '/my/users',
    '/users/ok',
    '/user',
    '/users-123',
  ]) {
    await agent.get(uri).expect(404);
  }
  await agent.get('/users').expect(200, 'ok');
});

test('多个 Router 合并进同一 routers 树', async () => {
  const a = new Router();
  a.get('/a', { action: (ctx) => ctx.send('a') });
  const b = new Router();
  b.get('/b/:id', { action: (ctx) => ctx.send(ctx.request.params) });
  const agent = supertest(new TestWebApp({ mount: [routers([a, b])] }).listen());
  await agent.get('/a').expect(200, 'a');
  await agent.get('/b/9').expect(200, { id: '9' });
});

test('两个 routers 中间件互不共享树', async () => {
  const a = new Router();
  a.get('/only-a', { action: (ctx) => ctx.send('a') });
  const b = new Router();
  b.get('/only-b', { action: (ctx) => ctx.send('b') });
  const agent = supertest(
    new TestWebApp({ mount: [routers([a]), routers([b])] }).listen(),
  );
  await agent.get('/only-a').expect(200, 'a');
  await agent.get('/only-b').expect(200, 'b');
});

test('根路径 /', async () => {
  const router = new Router();
  router.get('/', { action: (ctx) => ctx.send('home') });
  await supertest(new TestWebApp({ mount: [routers([router])] }).listen())
    .get('/')
    .expect(200, 'home');
});

test('段内正则约束', async () => {
  const router = new Router();
  router.get('/users/:id(\\d+)', {
    action: (ctx) => ctx.send(ctx.request.params),
  });
  const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
  await agent.get('/users/12').expect(200, { id: '12' });
  await agent.get('/users/ab').expect(404);
});

test('params 无原型且可解码空格', async () => {
  const router = new Router();
  router.get('/q/:name', {
    action: (ctx) => {
      expect(Object.getPrototypeOf(ctx.request.params)).toBe(null);
      ctx.send(ctx.request.params);
    },
  });
  await supertest(new TestWebApp({ mount: [routers([router])] }).listen())
    .get('/q/hello%20world')
    .expect(200, { name: 'hello world' });
});

test('方法不匹配时继续后续中间件', async () => {
  const router = new Router();
  router.get('/item', { action: (ctx) => ctx.send('get') });
  const spy = vitest.fn(async (_ctx, next) => next());
  const agent = supertest(
    new TestWebApp({
      mount: [routers([router]), middleware.web(spy)],
    }).listen(),
  );
  await agent.get('/item').expect(200, 'get');
  expect(spy).toHaveBeenCalledTimes(0);
  await agent.post('/item').expect(404);
  expect(spy).toHaveBeenCalledOnce();
});

test('QUERY 动态参数', async () => {
  const router = new Router();
  router.query('/search/:q', {
    action: (ctx) => ctx.send(ctx.request.params),
  });
  const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
  await query(agent, '/search/foo').expect(200, { q: 'foo' });
});
