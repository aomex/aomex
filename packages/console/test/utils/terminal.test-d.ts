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
  const pending = terminal.createSession();
  expectType<Promise<Session>>(pending);
  await terminal.createSession({});
  await terminal.createSession({ stdout: process.stdout });

  terminal.createSession({
    // @ts-expect-error stdout 须为输出流
    stdout: 'stdout',
  });
  terminal.createSession({
    // @ts-expect-error 不接受多余键
    extra: true,
  });
}

{
  // @ts-expect-error createSession 不接受字符串参数
  terminal.createSession('stdout');
}

{
  const pending = terminal.clearScreen();
  expectType<Promise<void>>(pending);
  await pending;

  // @ts-expect-error clearScreen 不接受参数
  terminal.clearScreen('stdout');
}

{
  const pending = terminal.selectMany({
    message: '选择索引',
    choices: [
      { label: 'User', disabled: true },
      { label: '+ email_1', value: 'email_1', selected: true },
      { label: '- name_1', value: 'name_1' },
    ],
  });
  expectType<Promise<string[]>>(pending);

  terminal.selectMany({
    message: '选择索引',
    choices: [
      // @ts-expect-error 可选项必须带 value
      { label: '+ email_1' },
    ],
  });

  terminal.selectMany({
    message: '选择索引',
    choices: [
      // @ts-expect-error disabled 行不能带 value
      { label: 'User', disabled: true, value: 'user' },
    ],
  });

  // @ts-expect-error message 必填
  terminal.selectMany({
    choices: [{ label: 'a', value: 'a' }],
  });

  terminal.selectMany({
    message: '选择索引',
    hint: 'hint',
    choices: [{ label: 'a', value: 'a' }],
    // @ts-expect-error 不接受多余键
    extra: true,
  });

  terminal.selectMany({
    message: '选择索引',
    choices: [{ label: 'a', value: 'a' }],
    loop: false,
    min: 1,
    max: 2,
    keys: { toggle: 'x', all: null },
    theme: {
      selected: 'yellow',
      unselected: ['blue', 'bold'],
      disabled: 'magenta',
      hint: 'white',
      error: 'red',
      cursor: '❯',
      checked: '[x]',
      unchecked: '[ ]',
    },
  });

  terminal.selectMany({
    message: '选择索引',
    choices: [{ label: 'a', value: 'a' }],
    theme: {
      // @ts-expect-error checked 须为字符串
      checked: 1,
    },
  });

  terminal.selectMany({
    message: '选择索引',
    choices: [{ label: 'a', value: 'a' }],
    theme: {
      // @ts-expect-error unchecked 须为字符串
      unchecked: true,
    },
  });

  terminal.selectMany({
    message: '选择索引',
    choices: [{ label: 'a', value: 'a' }],
    theme: {
      // @ts-expect-error selected 须为合法样式
      selected: 1,
    },
  });

  terminal.selectMany({
    message: '选择索引',
    choices: [{ label: 'a', value: 'a' }],
    keys: {
      // @ts-expect-error toggle 须为字符串
      toggle: 1,
    },
  });

  terminal.selectMany({
    message: '选择索引',
    choices: [{ label: 'a', value: 'a' }],
    // @ts-expect-error min 须为数字
    min: '1',
  });
}

{
  const pending = terminal.confirmYesNo('确认？');
  expectType<Promise<boolean>>(pending);

  terminal.confirmYesNo('确认？', {
    yes: ['y', '是'],
    no: ['n', '否'],
  });

  terminal.confirmYesNo('确认？', {
    // @ts-expect-error yes 须为字符串数组
    yes: 'y',
  });

  terminal.confirmYesNo('确认？', {
    // @ts-expect-error 不接受多余键
    extra: true,
  });

  // @ts-expect-error message 必须是字符串
  terminal.confirmYesNo(1);
}
