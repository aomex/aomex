import { TestWebApp } from '../../web/src/testing';
import { describe, expect, test } from 'vitest';
import request from 'supertest';
import { cors } from '../src';
import { middleware } from '@aomex/common';
describe('默认配置', function () {
  const app = new TestWebApp({
    mount: [cors()],
  });

  test('没有origin报头时，不应该设置 `Access-Control-Allow-Origin`', async () => {
    await request(app.listen())
      .get('/')
      .expect((res) => {
        expect(res.header).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test('设置 `Access-Control-Allow-Origin`', async () => {
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Access-Control-Allow-Origin', 'https://aomex.js.org');
  });

  test('预请求响应204状态码', async () => {
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Access-Control-Allow-Origin', 'https://aomex.js.org')
      .expect('Access-Control-Allow-Methods', 'GET,HEAD,QUERY,PUT,POST,DELETE,PATCH')
      .expect(204);
  });

  test('请求缺失 Access-Control-Request-Method 报文时不进行预请求', async () => {
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .expect(404);
  });

  test('`Vary`总是包含Origin字符串', async () => {
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Vary', 'Origin');
  });
});

describe('options.secureContext', function () {
  test('[true] 非预请求总是设置 `Cross-Origin-Opener-Policy` & `Cross-Origin-Embedder-Policy`', async () => {
    const app = new TestWebApp({
      mount: [cors({ secureContext: true })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Cross-Origin-Opener-Policy', 'same-origin')
      .expect('Cross-Origin-Embedder-Policy', 'require-corp')
      .expect(404);
  });

  test('[true] 预请求总是设置 `Cross-Origin-Opener-Policy` & `Cross-Origin-Embedder-Policy`', async () => {
    const app = new TestWebApp({
      mount: [cors({ secureContext: true })],
    });
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Cross-Origin-Opener-Policy', 'same-origin')
      .expect('Cross-Origin-Embedder-Policy', 'require-corp')
      .expect(204);
  });

  test('[true] 非预请求不设置 `Cross-Origin-Opener-Policy` & `Cross-Origin-Embedder-Policy`', async () => {
    const app = new TestWebApp({
      mount: [cors({ secureContext: false })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect((res) => {
        expect(res.header).not.toHaveProperty('cross-origin-opener-policy');
        expect(res.header).not.toHaveProperty('cross-origin-embedder-policy');
      })
      .expect(404);
  });

  test('[false] 预请求不设置 `Cross-Origin-Opener-Policy` & `Cross-Origin-Embedder-Policy`', async () => {
    const app = new TestWebApp({
      mount: [cors({ secureContext: false })],
    });
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect((res) => {
        expect(res.header).not.toHaveProperty('cross-origin-opener-policy');
        expect(res.header).not.toHaveProperty('cross-origin-embedder-policy');
      })
      .expect(204);
  });
});

describe('options.origin', function () {
  test.each([
    new TestWebApp({
      mount: [cors({ origin: () => '' })],
    }),
    new TestWebApp({
      mount: [cors({ origin: async () => '' })],
    }),
    new TestWebApp({
      mount: [cors({ origin: '' })],
    }),
  ])('禁用跨域', async (app) => {
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test.each([
    new TestWebApp({
      mount: [cors({ origin: () => '*' })],
    }),
    new TestWebApp({
      mount: [cors({ origin: async () => '*' })],
    }),
    new TestWebApp({
      mount: [cors({ origin: '*' })],
    }),
  ])('设置 Access-Control-Allow-Origin 为 *', async (app) => {
    await request(app.listen()).get('/').expect('Access-Control-Allow-Origin', '*');
  });

  test('数组白名单命中时回写请求 Origin', async () => {
    const app = new TestWebApp({
      mount: [
        cors({
          origin: ['https://aomex.js.org', 'https://example.com'],
        }),
      ],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Access-Control-Allow-Origin', 'https://aomex.js.org');
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://example.com')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Access-Control-Allow-Origin', 'https://example.com')
      .expect(204);
  });

  test.each([
    new TestWebApp({
      mount: [cors({ origin: ['https://aomex.js.org'] })],
    }),
    new TestWebApp({
      mount: [cors({ origin: [] })],
    }),
  ])('数组白名单未命中时不设置 Access-Control-Allow-Origin', async (app) => {
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://evil.example')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
    // 未命中白名单时不进入 CORS 预检短路，交由后续路由处理（此处无路由 → 404）
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://evil.example')
      .set('Access-Control-Request-Method', 'PUT')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      })
      .expect(404);
  });

  test('数组白名单无请求 Origin 时不设置 Access-Control-Allow-Origin', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://aomex.js.org'] })],
    });
    await request(app.listen())
      .get('/')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test('数组白名单不做子串匹配', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://aomex.js.org'] })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org.evil.com')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test('主机通配符 *.example.com 命中单级子域并回写 Origin', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['*.example.com'] })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://foo.example.com')
      .expect('Access-Control-Allow-Origin', 'https://foo.example.com');
    await request(app.listen())
      .get('/')
      .set('Origin', 'http://bar.example.com:8080')
      .expect('Access-Control-Allow-Origin', 'http://bar.example.com:8080');
  });

  test('主机通配符 *.example.com 不匹配 apex / 多级子域 / 后缀伪造', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['*.example.com'] })],
    });
    for (const origin of [
      'https://example.com',
      'https://a.b.example.com',
      'https://foo.example.com.evil.com',
      'https://example.com.evil.com',
      'https://fooexample.com',
      'null',
    ]) {
      await request(app.listen())
        .get('/')
        .set('Origin', origin)
        .expect((res) => {
          expect(res.headers).not.toHaveProperty('access-control-allow-origin');
        });
    }
  });

  test('多级主机通配符 *.*.*.example.com 按标签精确匹配', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['*.*.*.example.com'] })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://a.b.c.example.com')
      .expect('Access-Control-Allow-Origin', 'https://a.b.c.example.com');
    for (const origin of [
      'https://a.b.example.com',
      'https://a.b.c.d.example.com',
      'https://example.com',
    ]) {
      await request(app.listen())
        .get('/')
        .set('Origin', origin)
        .expect((res) => {
          expect(res.headers).not.toHaveProperty('access-control-allow-origin');
        });
    }
  });

  test('含协议的通配符只匹配完整 Origin', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://*.example.com'] })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://foo.example.com')
      .expect('Access-Control-Allow-Origin', 'https://foo.example.com');
    await request(app.listen())
      .get('/')
      .set('Origin', 'http://foo.example.com')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://foo.example.com:8443')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test('字符串精确项与数组相同：命中回写，未命中不设置', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: 'https://aomex.js.org' })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Access-Control-Allow-Origin', 'https://aomex.js.org');
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://evil.com')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test('字符串形式的主机通配符命中后回写请求 Origin', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: '*.example.com' })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://api.example.com')
      .expect('Access-Control-Allow-Origin', 'https://api.example.com');
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://evil.com')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test('白名单可混合精确项与通配符', async () => {
    const app = new TestWebApp({
      mount: [
        cors({
          origin: ['https://aomex.js.org', '*.example.com'],
        }),
      ],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Access-Control-Allow-Origin', 'https://aomex.js.org');
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://www.example.com')
      .expect('Access-Control-Allow-Origin', 'https://www.example.com');
  });

  test('凭证 + 主机通配符命中时回写具体 Origin 并设置 Credentials', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['*.example.com'], credentials: true })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://app.example.com')
      .expect('Access-Control-Allow-Origin', 'https://app.example.com')
      .expect('Access-Control-Allow-Credentials', 'true');
  });
});

describe('options.allowLocalhost', function () {
  test('放行 localhost / 127.0.0.1 / ::1 / *.localhost 任意端口', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://app.example.com'], allowLocalhost: true })],
    });
    for (const origin of [
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://[::1]:8080',
      'https://app.localhost',
      'http://foo.bar.localhost:4173',
    ]) {
      await request(app.listen())
        .get('/')
        .set('Origin', origin)
        .expect('Access-Control-Allow-Origin', origin);
    }
  });

  test('不放行非本机来源；业务白名单仍可用', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://app.example.com'], allowLocalhost: true })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://app.example.com')
      .expect('Access-Control-Allow-Origin', 'https://app.example.com');
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://evil.com')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test('仅 allowLocalhost 时不反射任意来源', async () => {
    const app = new TestWebApp({
      mount: [cors({ allowLocalhost: true })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'http://localhost:3000')
      .expect('Access-Control-Allow-Origin', 'http://localhost:3000');
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://evil.com')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test('origin 空字符串显式禁用时不叠加 allowLocalhost', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: '', allowLocalhost: true })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'http://localhost:3000')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test('拒绝 null Origin 与非 http(s) 本机形态', async () => {
    const app = new TestWebApp({
      mount: [cors({ allowLocalhost: true })],
    });
    for (const origin of ['null', 'localhost', 'http://localhost.evil.com']) {
      await request(app.listen())
        .get('/')
        .set('Origin', origin)
        .expect((res) => {
          expect(res.headers).not.toHaveProperty('access-control-allow-origin');
        });
    }
  });

  test('凭证 + 仅 allowLocalhost 可创建且命中时设置 Credentials', async () => {
    expect(() => cors({ credentials: true, allowLocalhost: true })).not.toThrow();
    const app = new TestWebApp({
      mount: [cors({ credentials: true, allowLocalhost: true })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'http://localhost:5173')
      .expect('Access-Control-Allow-Origin', 'http://localhost:5173')
      .expect('Access-Control-Allow-Credentials', 'true');
  });
});

describe('origin 攻防', function () {
  const expectNoCors = async (app: TestWebApp, origin: string) => {
    await request(app.listen())
      .get('/')
      .set('Origin', origin)
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  };

  test('任意路径均拒绝 Origin: null（含默认反射 / 精确白名单 / 函数返回）', async () => {
    await expectNoCors(new TestWebApp({ mount: [cors()] }), 'null');
    await expectNoCors(new TestWebApp({ mount: [cors({ origin: ['null'] })] }), 'null');
    await expectNoCors(
      new TestWebApp({ mount: [cors({ origin: () => 'null' })] }),
      'https://evil.com',
    );
    await expectNoCors(
      new TestWebApp({
        mount: [cors({ origin: ['*.example.com'], allowLocalhost: true })],
      }),
      'null',
    );
  });

  test('后缀 / 前缀 / 去点粘连伪造均不得命中 *.example.com', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['*.example.com'] })],
    });
    for (const origin of [
      'https://example.com',
      'https://foo.example.com.evil.com',
      'https://foo.example.com.evil',
      'https://example.com.evil.com',
      'https://notexample.com',
      'https://fooexample.com',
      'https://foo.example.com.bar.example.com',
      'https://foo.example.com.',
      'https://.example.com',
      'https://foo..example.com',
    ]) {
      await expectNoCors(app, origin);
    }
  });

  test('粘连通配 *example.com / ex*mple.com 永不命中（失败关闭）', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['*example.com', 'ex*mple.com', 'https://*example.com'] })],
    });
    for (const origin of [
      'https://evilexample.com',
      'https://example.com',
      'https://exXmple.com',
      'https://foo.example.com',
    ]) {
      await expectNoCors(app, origin);
    }
  });

  test('白名单字面量 * 不得被当成单标签主机通配', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['*'] })],
    });
    for (const origin of [
      'http://localhost',
      'https://evil',
      'https://a.b',
      'https://example.com',
    ]) {
      await expectNoCors(app, origin);
    }
  });

  test('origin: ["*"] 可与凭证共存但永不授予；字符串 origin: "*" 才写死 ACAO', async () => {
    expect(() => cors({ origin: ['*'], credentials: true })).not.toThrow();
    const denied = new TestWebApp({
      mount: [cors({ origin: ['*'], credentials: true })],
    });
    await expectNoCors(denied, 'https://evil.com');
    await expectNoCors(denied, 'http://localhost');

    const star = new TestWebApp({
      mount: [cors({ origin: '*' })],
    });
    await request(star.listen())
      .get('/')
      .set('Origin', 'https://evil.com')
      .expect('Access-Control-Allow-Origin', '*');
  });

  test('精确匹配要求规范 Origin 原文；大小写非规范不命中', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://app.example.com'] })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://app.example.com')
      .expect('Access-Control-Allow-Origin', 'https://app.example.com');
    for (const origin of [
      'HTTPS://app.example.com',
      'https://APP.example.com',
      'https://app.example.com:443',
      'https://app.example.com/',
      'https://app.example.com#x',
    ]) {
      await expectNoCors(app, origin);
    }
  });

  test('默认反射也拒绝非规范 Origin', async () => {
    const app = new TestWebApp({ mount: [cors()] });
    for (const origin of [
      'HTTPS://evil.com',
      'https://evil.com/',
      'https://user:pass@evil.com',
      'https://evil.com/path',
      'https://.evil',
      'https://evil.com.',
    ]) {
      await expectNoCors(app, origin);
    }
  });

  test('函数返回非规范来源时不授予 CORS', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: () => 'HTTPS://app.example.com' })],
    });
    await expectNoCors(app, 'https://app.example.com');
  });

  test('空白名单 + allowLocalhost 仅放行本机', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: [], allowLocalhost: true })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'http://localhost:3000')
      .expect('Access-Control-Allow-Origin', 'http://localhost:3000');
    await expectNoCors(app, 'https://app.example.com');
  });

  test('通配命中时预检仍回写具体 Origin', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['*.example.com'] })],
    });
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://api.example.com')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Access-Control-Allow-Origin', 'https://api.example.com')
      .expect(204);
  });

  test('正则元字符在模式中按字面量处理，不得扩大匹配面', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://*.exam(ple.com', 'https://foo.example.com'] })],
    });
    await expectNoCors(app, 'https://x.example.com');
    await expectNoCors(app, 'https://x.examXple.com');
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://foo.example.com')
      .expect('Access-Control-Allow-Origin', 'https://foo.example.com');
  });

  test('含协议通配拒绝 http 降级、额外端口、后缀伪造与 userinfo', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://*.example.com'] })],
    });
    for (const origin of [
      'http://foo.example.com',
      'https://foo.example.com:443',
      'https://foo.example.com:8443',
      'https://foo.example.com.evil.com',
      'https://user:pass@foo.example.com',
      'https://foo.example.com/',
      'https://foo.example.com/path',
      'https://foo.example.com?x=1',
    ]) {
      await expectNoCors(app, origin);
    }
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://foo.example.com')
      .expect('Access-Control-Allow-Origin', 'https://foo.example.com');
  });

  test('端口通配 https://*.example.com:* 仅放行带端口的同构 Origin', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://*.example.com:*'] })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://api.example.com:8443')
      .expect('Access-Control-Allow-Origin', 'https://api.example.com:8443');
    await expectNoCors(app, 'https://api.example.com');
    await expectNoCors(app, 'http://api.example.com:8443');
  });

  test('多值 Origin 报头不参与匹配与回写', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://aomex.js.org', '*.example.com'] })],
    });
    await request(app.listen())
      .get('/')
      // @ts-expect-error 故意传入多值 Origin 以覆盖非 string 分支
      .set('Origin', ['https://aomex.js.org', 'https://evil.com'])
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
      });
  });

  test('allowLocalhost 拒绝后缀伪造、空标签、非回环与非 http(s)', async () => {
    const app = new TestWebApp({
      mount: [cors({ allowLocalhost: true })],
    });
    for (const origin of [
      'http://localhost.evil.com',
      'http://evil-localhost.com',
      'http://notlocalhost',
      'http://.localhost',
      'http://foo..localhost',
      'http://foo.localhost.',
      'http://127.0.0.1.evil.com',
      'http://[::ffff:127.0.0.1]',
      'file://localhost',
      'ftp://127.0.0.1',
      'null',
    ]) {
      await expectNoCors(app, origin);
    }
  });

  test('allowLocalhost 拒绝非规范回环写法（须等于 url.origin）', async () => {
    const app = new TestWebApp({
      mount: [cors({ allowLocalhost: true })],
    });
    // Node 会把主机规范成 127.0.0.1，与报头原文不一致 → 失败关闭
    for (const origin of ['http://127.1:3000', 'http://2130706433:3000']) {
      await expectNoCors(app, origin);
    }
    await request(app.listen())
      .get('/')
      .set('Origin', 'http://127.0.0.1:3000')
      .expect('Access-Control-Allow-Origin', 'http://127.0.0.1:3000');
  });

  test('函数返回空串显式禁用时不叠加 allowLocalhost', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: () => '', allowLocalhost: true })],
    });
    await expectNoCors(app, 'http://localhost:3000');
  });

  test('正则：合法通配按单标签命中，且不越过协议/端口/大小写原文', async () => {
    const app = new TestWebApp({
      mount: [
        cors({
          origin: [
            '*.Example.COM',
            '*.*.example.com',
            'https://*',
            '*://example.com',
            'http://localhost:*',
          ],
        }),
      ],
    });
    for (const origin of [
      'https://api.example.com',
      'http://api.example.com',
      'https://a.b.example.com',
      'https://localhost',
      'https://intranet',
      'http://example.com',
      'https://example.com',
      'http://localhost:5173',
    ]) {
      await request(app.listen())
        .get('/')
        .set('Origin', origin)
        .expect('Access-Control-Allow-Origin', origin);
    }
    for (const origin of [
      'https://evil.com',
      'https://a.b.c.example.com',
      'https://localhost:443',
      'https://notexample.com',
      'https://example.com.evil.com',
      'http://localhost',
      'HTTP://localhost:5173',
      'http://localhost:80',
    ]) {
      await expectNoCors(app, origin);
    }
  });

  test('正则：粘连、量词与字符类模式失败关闭，不扩大匹配', async () => {
    const app = new TestWebApp({
      mount: [
        cors({
          origin: [
            'example*.com',
            '**.example.com',
            'https://foo*.example.com',
            'https://*.example.com*',
            '(.*)',
            '.*',
            '[*]',
            'https://*.example.com+',
            'https://*.example.com/',
            '* *.example.com',
            'https://user:pass@*.example.com',
          ],
        }),
      ],
    });
    for (const origin of [
      'https://example.com',
      'https://foo.example.com',
      'https://a.b.example.com',
      'https://evil.com',
      'https://xevil.com',
      'https://a.com',
      'https://.evil',
      'https://foo..com',
    ]) {
      await expectNoCors(app, origin);
    }
  });

  test('正则：localhost 不匹配相邻地址、半括号与非规范 Origin', async () => {
    const app = new TestWebApp({
      mount: [cors({ allowLocalhost: true })],
    });
    for (const origin of [
      'http://127.0.0.2',
      'http://127.0.0.10',
      'http://0.0.0.0',
      'http://[::2]',
      'http://localhost.',
      'HTTP://localhost',
      'http://localhost:80',
      'http://[0:0:0:0:0:0:0:1]:3000',
      'http://localhost.evil.com',
      'http://evillocalhost',
    ]) {
      await expectNoCors(app, origin);
    }
    await request(app.listen())
      .get('/')
      .set('Origin', 'http://[::1]:8080')
      .expect('Access-Control-Allow-Origin', 'http://[::1]:8080');
  });

  test('正则：长标签主机在时限内结束（无灾难性回溯）', async () => {
    const deepLocal = `http://${'a.'.repeat(40)}localhost`;
    const deepOther = `https://${'a.'.repeat(40)}example.com`;
    const app = new TestWebApp({
      mount: [cors({ origin: ['*.example.com'], allowLocalhost: true })],
    });
    const started = Date.now();
    await request(app.listen())
      .get('/')
      .set('Origin', deepLocal)
      .expect('Access-Control-Allow-Origin', deepLocal);
    await expectNoCors(app, deepOther);
    expect(Date.now() - started).toBeLessThan(1000);
  });

  test('凭证 + 通配命中回写具体 Origin，未命中不授予', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: ['https://*.example.com'], credentials: true })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://app.example.com')
      .expect('Access-Control-Allow-Origin', 'https://app.example.com')
      .expect('Access-Control-Allow-Credentials', 'true');
    await expectNoCors(app, 'http://app.example.com');
    await expectNoCors(app, 'https://app.example.com.evil.com');
  });
});

describe('options.exposeHeaders', function () {
  test('字符串', async () => {
    const app = new TestWebApp({
      mount: [cors({ exposeHeaders: 'content-length' })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Access-Control-Expose-Headers', 'content-length');
  });

  test('数组', async () => {
    const app = new TestWebApp({
      mount: [cors({ exposeHeaders: ['content-length', 'x-header'] })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Access-Control-Expose-Headers', 'content-length,x-header');
  });
});

describe('options.maxAge', function () {
  test('默认值', async () => {
    const app = new TestWebApp({
      mount: [cors()],
    });
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Access-Control-Max-Age', '3600')
      .expect(204);
  });

  test('使用数字', async () => {
    const app = new TestWebApp({
      mount: [cors({ maxAge: 7200 })],
    });
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Access-Control-Max-Age', '7200')
      .expect(204);
  });

  test('使用字符串', async () => {
    const app = new TestWebApp({
      mount: [cors({ maxAge: '3600' })],
    });
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Access-Control-Max-Age', '3600')
      .expect(204);
  });

  test('非预请求则不设置', async () => {
    const app = new TestWebApp({
      mount: [cors({ maxAge: 3600 })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-max-age');
      });
  });
});

describe('options.credentials', function () {
  test('凭证开启且静态 origin 为 * 时创建中间件即抛错', async () => {
    const { i18n } = await import('../src/i18n');
    expect(() => cors({ origin: '*', credentials: true })).toThrow(
      i18n.t('credentials_with_wildcard_origin'),
    );
  });

  test.each(<const>[
    { origin: '*', credentials: (): true => true },
    { origin: (): '*' => '*', credentials: true },
    {
      origin: async (): Promise<'*'> => '*',
      credentials: async (): Promise<true> => true,
    },
  ])('凭证开启且动态解析为 * 时请求阶段抛错', async (opts) => {
    const { i18n } = await import('../src/i18n');
    let caught: unknown;
    const app = new TestWebApp({
      mount: [
        middleware.web(async (_, next) => {
          try {
            await next();
          } catch (err) {
            caught = err;
          }
        }),
        cors(opts),
      ],
    });
    await request(app.listen()).get('/').set('Origin', 'https://aomex.js.org');
    expect(caught).toBeInstanceOf(Error);
    expect((caught as Error).message).toBe(i18n.t('credentials_with_wildcard_origin'));
  });

  test('凭证静态开启但未配置 origin 时创建中间件即抛错', async () => {
    const { i18n } = await import('../src/i18n');
    expect(() => cors({ credentials: true })).toThrow(
      i18n.t('credentials_without_origin'),
    );
  });

  test.each(<const>[
    { credentials: (): true => true },
    { credentials: async (): Promise<true> => true },
  ])('凭证函数返回 true 但未配置 origin 时请求阶段抛错', async (opts) => {
    const { i18n } = await import('../src/i18n');
    let caught: unknown;
    const app = new TestWebApp({
      mount: [
        middleware.web(async (_, next) => {
          try {
            await next();
          } catch (err) {
            caught = err;
          }
        }),
        cors(opts),
      ],
    });
    await request(app.listen()).get('/').set('Origin', 'https://aomex.js.org');
    expect(caught).toBeInstanceOf(Error);
    expect((caught as Error).message).toBe(i18n.t('credentials_without_origin'));
  });

  test('显式空白名单 + 凭证：未命中时不抛错且不设置 CORS', async () => {
    const app = new TestWebApp({
      mount: [cors({ origin: [], credentials: true })],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
        expect(res.headers).not.toHaveProperty('access-control-allow-credentials');
      });
  });

  test.each(<const>[
    { origin: '', credentials: true },
    { origin: (): string => '', credentials: true },
    { origin: async (): Promise<string> => '', credentials: true },
  ])('显式空 origin + 凭证：禁用 CORS 且不反射', async (opts) => {
    const app = new TestWebApp({
      mount: [cors(opts)],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
        expect(res.headers).not.toHaveProperty('access-control-allow-credentials');
      });
  });

  test.each(<const>[
    { origin: 'https://aomex.js.org', credentials: true },
    { origin: 'https://aomex.js.org', credentials: (): true => true },
    {
      origin: (): string => 'https://aomex.js.org',
      credentials: true,
    },
    {
      origin: async (): Promise<string> => 'https://aomex.js.org',
      credentials: async (): Promise<true> => true,
    },
  ])('凭证开启且显式具体来源时设置 Credentials', async (opts) => {
    const app = new TestWebApp({
      mount: [cors(opts)],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Access-Control-Allow-Origin', 'https://aomex.js.org')
      .expect('Access-Control-Allow-Credentials', 'true');
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'DELETE')
      .expect('Access-Control-Allow-Origin', 'https://aomex.js.org')
      .expect('Access-Control-Allow-Credentials', 'true')
      .expect(204);
  });

  test('凭证开启且数组白名单命中时设置 Credentials', async () => {
    const app = new TestWebApp({
      mount: [
        cors({
          origin: ['https://aomex.js.org', 'https://example.com'],
          credentials: true,
        }),
      ],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Access-Control-Allow-Origin', 'https://aomex.js.org')
      .expect('Access-Control-Allow-Credentials', 'true');
  });

  test('凭证开启且数组白名单未命中时不设置 CORS', async () => {
    const app = new TestWebApp({
      mount: [
        cors({
          origin: ['https://aomex.js.org'],
          credentials: true,
        }),
      ],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://evil.example')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-origin');
        expect(res.headers).not.toHaveProperty('access-control-allow-credentials');
      });
  });

  test.each([
    new TestWebApp({
      mount: [cors({})],
    }),
    new TestWebApp({
      mount: [cors({ credentials: false })],
    }),
    new TestWebApp({
      mount: [cors({ credentials: () => false })],
    }),
    new TestWebApp({
      mount: [cors({ credentials: async () => false })],
    }),
  ])('[false] 不设置 Access-Control-Allow-Credentials', async (app) => {
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-credentials');
      });

    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'DELETE')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-credentials');
      })
      .expect(204);
  });
});

describe('options.allowHeaders', function () {
  test('字符串', async () => {
    const app = new TestWebApp({
      mount: [cors({ allowHeaders: 'X-PINGOTHER' })],
    });

    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Access-Control-Allow-Headers', 'X-PINGOTHER')
      .expect(204);
  });

  test('数组', async () => {
    const app = new TestWebApp({
      mount: [cors({ allowHeaders: ['X-PINGOTHER', 'Y'] })],
    });

    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Access-Control-Allow-Headers', 'X-PINGOTHER,Y')
      .expect(204);
  });

  test('把请求报文 Access-Control-Request-Headers 上的内容复制到 Access-Control-Allow-Headers', async () => {
    const app = new TestWebApp({
      mount: [cors()],
    });
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .set('Access-Control-Request-Headers', 'X-PINGOTHER')
      .expect('Access-Control-Allow-Headers', 'X-PINGOTHER')
      .expect(204);
  });
});

describe('options.allowMethods', function () {
  test('默认值', async () => {
    const app = new TestWebApp({
      mount: [cors()],
    });

    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Access-Control-Allow-Methods', 'GET,HEAD,QUERY,PUT,POST,DELETE,PATCH')
      .expect(204);
  });

  test('数组', async () => {
    const app = new TestWebApp({
      mount: [cors({ allowMethods: ['GET', 'POST'] })],
    });

    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect('Access-Control-Allow-Methods', 'GET,POST')
      .expect(204);
  });

  test('跳过报文', async () => {
    const app = new TestWebApp({
      mount: [cors({ allowMethods: undefined })],
    });

    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect((res) => {
        expect(res.header).not.toHaveProperty('access-control-allow-methods');
      })
      .expect(204);
  });
});

describe('vary', () => {
  test('其他中间件设置了vary报文', async () => {
    const app = new TestWebApp({
      mount: [
        middleware.web((ctx, next) => {
          ctx.response.vary('Accept-Encoding');
          return next();
        }),
        cors({ allowMethods: undefined }),
      ],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Vary', 'Accept-Encoding, Origin');
  });

  test('其他中间件报错并设置了vary', async () => {
    const app = new TestWebApp({
      mount: [
        cors({ allowMethods: undefined }),
        middleware.web((ctx) => {
          // 5xx 默认不暴露 message；本用例要断言正文，需显式 expose
          ctx.throw(500, 'Oops', {
            expose: true,
            headers: {
              Vary: 'Accept-Encoding',
            },
          });
        }),
      ],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Vary', 'Accept-Encoding, Origin')
      .expect(500, 'Oops');
  });

  test('其他中间件报错并设置了vary=*', async () => {
    const app = new TestWebApp({
      mount: [
        cors({ allowMethods: undefined }),
        middleware.web((ctx) => {
          ctx.throw(500, 'Oops', {
            expose: true,
            headers: {
              Vary: '*',
            },
          });
        }),
      ],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Vary', '*')
      .expect(500, 'Oops');
  });

  test('其他中间件报错并设置了vary而且包含了Origin，则不能重复添加', async () => {
    const app = new TestWebApp({
      mount: [
        cors({ allowMethods: undefined }),
        middleware.web((ctx) => {
          ctx.throw(500, 'Oops', {
            expose: true,
            headers: {
              Vary: 'Origin, Accept-Encoding',
            },
          });
        }),
      ],
    });
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .expect('Vary', 'Origin, Accept-Encoding')
      .expect(500, 'Oops');
  });
});

test('options.privateNetworkAccess=false', async () => {
  const app = new TestWebApp({
    mount: [cors({ privateNetworkAccess: false })],
  });

  await request(app.listen())
    .get('/')
    .set('Origin', 'https://aomex.js.org')
    .set('Access-Control-Request-Method', 'PUT')
    .expect((res) => {
      expect(res.headers).not.toHaveProperty('access-control-allow-private-network');
    });
  await request(app.listen())
    .options('/')
    .set('Origin', 'https://aomex.js.org')
    .set('Access-Control-Request-Method', 'PUT')
    .expect((res) => {
      expect(res.headers).not.toHaveProperty('access-control-allow-private-network');
    })
    .expect(204);
  await request(app.listen())
    .options('/')
    .set('Origin', 'https://aomex.js.org')
    .set('Access-Control-Request-Method', 'PUT')
    .set('Access-Control-Request-Private-Network', 'true')
    .expect((res) => {
      expect(res.headers).not.toHaveProperty('access-control-allow-private-network');
    })
    .expect(204);
});

describe('options.privateNetworkAccess=true', function () {
  const app = new TestWebApp({
    mount: [cors({ privateNetworkAccess: true })],
  });
  test('非预请求不设置 `Access-Control-Allow-Private-Network`', async () => {
    await request(app.listen())
      .get('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-private-network');
      });
  });

  test('预请求不带 `Access-Control-Request-Private-Network` 时不设置 `Access-Control-Allow-Private-Network`', async () => {
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .expect((res) => {
        expect(res.headers).not.toHaveProperty('access-control-allow-private-network');
      })
      .expect(204);
  });

  test('预请求带 `Access-Control-Request-Private-Network` 时总是设置 `Access-Control-Allow-Private-Network`', async () => {
    await request(app.listen())
      .options('/')
      .set('Origin', 'https://aomex.js.org')
      .set('Access-Control-Request-Method', 'PUT')
      .set('Access-Control-Request-Private-Network', 'true')
      .expect(204)
      .expect('Access-Control-Allow-Private-Network', 'true');
  });
});
