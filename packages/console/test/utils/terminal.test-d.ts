import { expectType } from 'ts-expect';
import { terminal } from '../../src';

type Session = Awaited<ReturnType<typeof terminal.createSession>>;

{
  const pending = terminal.createSession();
  expectType<Promise<Session>>(pending);

  // @ts-expect-error createSession 返回 Promise，不能直接当 session 用
  pending.update('hello');
  // @ts-expect-error createSession 返回 Promise，不能直接当 session 用
  pending.commit();
}

{
  const session = await terminal.createSession();
  session.update('hello');
  session.commit();

  expectType<(text: string) => void>(session.update);
  expectType<() => void>(session.commit);

  // @ts-expect-error update 必须传入字符串
  session.update();
  // @ts-expect-error update 不接受非字符串
  session.update(1);
  // @ts-expect-error commit 不接受参数
  session.commit('done');
  // @ts-expect-error session 没有多余方法
  session.done();
}

{
  // @ts-expect-error createSession 不接受参数
  terminal.createSession('stdout');
}

{
  const pending = terminal.clearScreen();
  expectType<Promise<void>>(pending);
  await pending;

  // @ts-expect-error clearScreen 不接受参数
  terminal.clearScreen('stdout');
}
