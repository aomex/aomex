import { styleText } from 'node:util';
import symbols from 'log-symbols';
import type tableCJS from 'table';
import isUnicodeSupported from 'is-unicode-supported';
import { stripVTControlCharacters } from 'node:util';
import { createRequire } from 'node:module';
import { emitKeypressEvents, type Key } from 'node:readline';
import type { ReadStream, WriteStream } from 'node:tty';
import { i18n } from '../i18n';

const requireCJS = createRequire(import.meta.url);

/**
 * 终端输出实用函数
 */
class Terminal {
  /**
   * 打印文字，同`console.log`
   */
  print(...messages: any[]) {
    console.log(...messages);
  }

  /**
   * 打印黄色警告信息，开头显示小图标 ⚠
   */
  printWarning(...messages: any[]) {
    console.warn(
      symbols.warning,
      ...messages.map((message) => this.style('yellow', String(message))),
    );
  }

  /**
   * 打印红色错误信息，开头显示小图标 ✖️
   */
  printError(...messages: any[]) {
    console.error(
      symbols.error,
      ...messages.map((message) => this.style('red', String(message))),
    );
  }

  /**
   * 打印绿色成功信息，开头显示小图标 ✔
   */
  printSuccess(...messages: any[]) {
    console.log(
      symbols.success,
      ...messages.map((message) => this.style('green', String(message))),
    );
  }

  /**
   * 打印二维数组，呈现形式为表格
   * ```typescript
   * terminal.table([
   *   ['编号', '姓名', '性别'],
   *   [1, '张三', '男'],
   *   [2, '李四', '男'],
   *   [3, '翠花', '女'],
   * ]);
   * ```
   * @link https://www.npmjs.com/package/table
   */
  printTable(data: unknown[][], config?: tableCJS.TableUserConfig) {
    this.print(this.generateTable(data, config));
  }

  /**
   * 使用二维数组生成表格字符串
   * ```typescript
   * const table = terminal.generateTable([
   *   ['编号', '姓名', '性别'],
   *   [1, '张三', '男'],
   *   [2, '李四', '男'],
   *   [3, '翠花', '女'],
   * ]);
   * ```
   * @link https://www.npmjs.com/package/table
   */
  generateTable(data: unknown[][], config?: tableCJS.TableUserConfig): string {
    // CJS包，内容也多，直接import影响了node首次启动时间
    const { table } = requireCJS('table') as typeof tableCJS;
    return table(data, config).replace(/\n$/, '');
  }

  /**
   * 清除终端屏幕文字，鼠标移到第一行开头
   */
  async clearScreen() {
    // ESM 包按需动态导入，避免影响 node 首次启动时间
    const { default: ansi } = await import('ansi-escapes');
    process.stdout.write(ansi.clearScreen);
  }

  /**
   * 持续刷新终端文字。
   *
   * 文字可包含一些内置的占位符：
   * - `%loading%` 加载动画
   * - `%prepare%` 灰色准备小图标 ◼
   * - `%success%` 绿色成功小图标 ✔
   * - `%info%`    蓝色信息小图标 ℹ
   * - `%warning%` 黄色警告小图标 ⚠
   * - `%error%`   红色错误小图标 ✖️
   * - `%skip%`    灰色跳过小图标 ↓
   *
   * ```typescript
   * const session = await terminal.createSession();
   *
   * session.update('%loading% 加载中\n  猜猜我是谁');
   * await sleep(1000);
   * session.update('%success% 成功\n  猜中了');
   * session.commit();
   * ```
   *
   * 默认写到 `process.stdout`，测试可传入其它输出流。
   */
  async createSession(options: TerminalSessionOptions = {}) {
    // ESM 包按需动态导入，避免影响 node 首次启动时间
    const { createLogUpdate } = await import('log-update');
    const supportUnicode = isUnicodeSupported();
    const logSession = createLogUpdate(options.stdout ?? process.stdout);
    const loadingFrames = supportUnicode
      ? ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']
      : ['-', '\\', '|', '/'];
    const skipSymbol = this.style('gray', supportUnicode ? '↓' : '-');
    const prepareSymbol = this.style(['gray', 'dim'], supportUnicode ? '◼' : '.');
    let loadingFrameIndex = 0;
    let cacheText = '';
    let timer: NodeJS.Timeout | undefined;

    const replaceText = () => {
      return cacheText.replaceAll('%loading%', loadingFrames[loadingFrameIndex]!);
    };

    const reset = () => {
      clearInterval(timer);
      timer = undefined;
      loadingFrameIndex = 0;
    };

    let prevText = '';
    return {
      /**
       * 替换当前输出的文字
       */
      update: (text: string) => {
        if (prevText === text) return;
        prevText = text;
        cacheText = text
          .replaceAll('%success%', symbols.success)
          .replaceAll('%error%', symbols.error)
          .replaceAll('%warning%', symbols.warning)
          .replaceAll('%info%', symbols.info)
          .replaceAll('%skip%', skipSymbol)
          .replaceAll('%prepare%', prepareSymbol);

        logSession(replaceText());

        if (text.includes('%loading%')) {
          timer ||= setInterval(() => {
            loadingFrameIndex += 1;
            if (loadingFrameIndex === loadingFrames.length) {
              loadingFrameIndex = 0;
            }
            logSession(replaceText());
          }, 80);
        } else {
          reset();
        }
      },
      /**
       * 持久化已经输出的文字，进入下一个session
       */
      commit: () => {
        reset();
        logSession.done();
      },
    };
  }

  /**
   * 依次或批量执行任务列表
   * ```typescript
   * const { error, context } = await terminal.runTasks([
   *   {
   *     title: 'Task 1',
   *     task: async (ctx, task) => {}
   *   },
   *   {
   *     title: 'Task 2',
   *     task: async (ctx, task) => {}
   *   }
   * ]);
   * ```
   *
   * 默认是依次执行，若要批量执行则设置concurrent=true
   * ```typescript
   * await terminal.runTasks([], { concurrent: true });
   * ```
   */
  async runTasks<Context extends object = {}>(
    tasks: TaskItem<Context>[],
  ): Promise<{ error: Error | null; context: Context }>;
  async runTasks<Context extends object = {}>(
    tasks: TaskItem<Context>[],
    opts: { concurrent: false },
  ): Promise<{ error: Error | null; context: Context }>;
  async runTasks<Context extends object = {}>(
    tasks: TaskItem<Context>[],
    opts: { concurrent: true },
  ): Promise<{ errors: Error[] | null; context: Context }>;
  async runTasks<Context extends object = {}>(
    _tasks: TaskItem<Context>[],
    opts: { concurrent?: boolean } = {},
  ): Promise<
    { context: Context } & ({ error: Error | null } | { errors: Error[] | null })
  > {
    const { concurrent = false } = opts;
    const log = await this.createSession();
    const tasks = _tasks.map((task) => {
      return { ...task, suffix: '', status: 'prepare' as TaskStatus };
    });

    const reRender = () => {
      log.update(
        tasks
          .map((task) => {
            const suffix =
              task.status === 'skip' ? this.style('gray', `[skipped]`) : task.suffix;
            return `%${task.status}% ${task.title}${suffix ? ' ' + suffix : ''}`;
          })
          .join('\n'),
      );
    };
    reRender();
    const timer = setInterval(reRender, 16);

    const handleTask = async (ctx: Context, task: (typeof tasks)[number]) => {
      const skipped: boolean =
        typeof task.skip === 'function' ? await task.skip(ctx) : task.skip === true;
      if (skipped) {
        task.status = 'skip';
        return { error: null };
      }
      try {
        task.status = 'loading';
        let statusChanged = false;
        await task.task(ctx, {
          get status() {
            return task.status;
          },
          set status(status) {
            task.status = status;
            statusChanged = true;
          },
          get title() {
            return task.title;
          },
          set title(t) {
            task.title = t;
          },
          get suffix() {
            return task.suffix;
          },
          set suffix(s) {
            task.suffix = s;
          },
        });
        if (!statusChanged) {
          task.status = 'success';
        }
      } catch (e) {
        task.status = 'error';
        task.suffix = this.style('red', (e as Error).message);
        return { error: e as Error };
      }

      return { error: null };
    };

    try {
      const ctx = {} as Context;
      if (concurrent) {
        const result = await Promise.allSettled(
          tasks.map((task) => handleTask(ctx, task)),
        );
        const errors: Error[] = [];
        for (const item of result) {
          if (item.status === 'fulfilled' && item.value.error !== null) {
            errors.push(item.value.error);
          }
        }
        if (errors.length) return { errors, context: ctx };
      } else {
        for (const task of tasks) {
          const { error } = await handleTask(ctx, task);
          if (error) return { error, context: ctx };
        }
      }
      return { context: ctx, error: null };
    } finally {
      clearInterval(timer);
      reRender();
      log.commit();
    }
  }

  /**
   * 交互式多选列表。
   *
   * - 上下键移动光标
   * - 空格切换当前项（单选 / 多选）
   * - `a` 全选或全不选
   * - Enter 提交当前选中项
   *
   * 选中项默认绿色并显示勾选框，未选中默认灰色空框；`disabled` 行只作分组标题，不可选。
   * 颜色、勾选框、光标、按键、最少/最多选择数与是否循环都可通过选项覆盖。
   *
   * ```typescript
   * const selected = await terminal.selectMany({
   *   message: '选择要同步的索引',
   *   hint: '↑↓ 移动 · 空格 切换 · a 全选 · Enter 提交',
   *   min: 1,
   *   choices: [
   *     { label: 'User', disabled: true },
   *     { label: '+ email_1', value: 'email_1', selected: true },
   *   ],
   * });
   * ```
   */
  async selectMany<T>(options: TerminalSelectManyOptions<T>): Promise<T[]> {
    const stdin = options.stdin ?? (process.stdin as ReadStream);
    const stdout = options.stdout ?? (process.stdout as WriteStream);
    this.assertInteractiveStdin(stdin);

    const rows = options.choices.map((choice) => ({
      ...choice,
      selected: choice.disabled ? false : (choice.selected ?? false),
    }));
    const selectableIndexes = rows
      .map((row, index) => (row.disabled ? -1 : index))
      .filter((index) => index >= 0);

    if (!selectableIndexes.length) return [];

    const theme = this.resolveSelectManyTheme(options.theme);
    const toggleKey = options.keys?.toggle ?? 'space';
    const allKey = options.keys?.all === undefined ? 'a' : options.keys.all;
    const loop = options.loop ?? true;
    const min = options.min ?? 0;
    const max = options.max;
    const cursorPlaceholder = ' '.repeat(theme.cursor.length);
    const boxWidth = Math.max(theme.checked.length, theme.unchecked.length);
    const boxPlaceholder = ' '.repeat(boxWidth);
    const formatBox = (selected: boolean) => {
      const mark = selected ? theme.checked : theme.unchecked;
      return mark + ' '.repeat(boxWidth - mark.length);
    };

    let cursor = selectableIndexes[0]!;
    let errorText = '';
    const session = await this.createSession({ stdout });
    const { default: ansi } = await import('ansi-escapes');
    stdout.write(ansi.cursorHide);

    const selectedCount = () =>
      rows.filter((row) => !row.disabled && row.selected).length;

    const render = () => {
      const lines = [
        options.message,
        ...rows.map((row, index) => {
          if (row.disabled) {
            return this.style(
              theme.disabled,
              `${cursorPlaceholder} ${boxPlaceholder} ${row.label}`,
            );
          }
          const mark = index === cursor ? theme.cursor : cursorPlaceholder;
          const text = `${mark} ${formatBox(row.selected)} ${row.label}`;
          return row.selected
            ? this.style(theme.selected, text)
            : this.style(theme.unselected, text);
        }),
      ];
      if (options.hint) lines.push(this.style(theme.hint, options.hint));
      if (errorText) lines.push(this.style(theme.error, errorText));
      session.update(lines.join('\n'));
    };

    const moveCursor = (step: 1 | -1) => {
      const current = selectableIndexes.indexOf(cursor);
      const raw = current + step;
      if (!loop && (raw < 0 || raw >= selectableIndexes.length)) return;
      const next = (raw + selectableIndexes.length) % selectableIndexes.length;
      cursor = selectableIndexes[next]!;
    };

    try {
      render();
      await this.readInteractiveKeys(stdin, (key) => {
        if (key.name === 'up') {
          moveCursor(-1);
          render();
          return false;
        }
        if (key.name === 'down') {
          moveCursor(1);
          render();
          return false;
        }
        if (this.matchPromptKey(key, toggleKey)) {
          const row = rows[cursor]!;
          if (!row.selected && max !== undefined && selectedCount() >= max) {
            errorText = i18n.t('prompt.max_selected', { max });
            render();
            return false;
          }
          row.selected = !row.selected;
          errorText = '';
          render();
          return false;
        }
        if (allKey !== null && this.matchPromptKey(key, allKey)) {
          const selectAll = rows.some((row) => !row.disabled && !row.selected);
          if (selectAll && max !== undefined && selectableIndexes.length > max) {
            errorText = i18n.t('prompt.max_selected', { max });
            render();
            return false;
          }
          for (const row of rows) {
            if (!row.disabled) row.selected = selectAll;
          }
          errorText = '';
          render();
          return false;
        }
        if (key.name === 'return') {
          const count = selectedCount();
          if (count < min) {
            errorText = i18n.t('prompt.min_selected', { min });
            render();
            return false;
          }
          if (max !== undefined && count > max) {
            errorText = i18n.t('prompt.max_selected', { max });
            render();
            return false;
          }
          return true;
        }
        return false;
      });
      return rows.flatMap((row) => (!row.disabled && row.selected ? [row.value] : []));
    } finally {
      session.commit();
      stdout.write(ansi.cursorShow);
    }
  }

  /**
   * 等待用户按 `y` 或 `n`。
   *
   * - `y` / `Y` 返回 `true`
   * - `n` / `N` 返回 `false`
   *
   * 其它按键会被忽略。
   *
   * ```typescript
   * const ok = await terminal.confirmYesNo('确认同步已选索引？按 y 确认，按 n 取消');
   * ```
   */
  async confirmYesNo(
    message: string,
    options: TerminalConfirmYesNoOptions = {},
  ): Promise<boolean> {
    const stdin = options.stdin ?? (process.stdin as ReadStream);
    const stdout = options.stdout ?? (process.stdout as WriteStream);
    this.assertInteractiveStdin(stdin);

    const yesKeys = options.yes ?? ['y'];
    const noKeys = options.no ?? ['n'];
    const session = await this.createSession({ stdout });
    const { default: ansi } = await import('ansi-escapes');
    stdout.write(ansi.cursorHide);
    session.update(message);

    try {
      let answer = false;
      await this.readInteractiveKeys(stdin, (key) => {
        if (yesKeys.some((item) => this.matchPromptKey(key, item))) {
          answer = true;
          session.update(`${message} ${key.name ?? ''}`);
          return true;
        }
        if (noKeys.some((item) => this.matchPromptKey(key, item))) {
          answer = false;
          session.update(`${message} ${key.name ?? ''}`);
          return true;
        }
        return false;
      });
      return answer;
    } finally {
      session.commit();
      stdout.write(ansi.cursorShow);
    }
  }

  /**
   * 为字符串设置样式：
   * - 文字颜色、背景色
   * - 粗体、斜体
   * - 下划线、删除线、上划线、双下划线
   *
   * ```typescript
   * const errorMsg = terminal.style('red', '一些错误的内容');
   * const warnMsg = terminal.style(['yellow', 'bold'], '严重警告文字');
   * ```
   */
  style(color: Parameters<typeof styleText>[0], string: string): string {
    return styleText(color, string);
  }

  /**
   * 去除ansi字符
   * ```typescript
   * terminal.stripStyle('\u001B[4mUnicorn\u001B[0m'); // Unicorn
   * ```
   */
  stripStyle(string: string) {
    return stripVTControlCharacters(string);
  }

  /** 交互提示必须能进入 raw mode，否则按键无法逐个读取。 */
  private assertInteractiveStdin(stdin: ReadStream) {
    if (typeof stdin.setRawMode !== 'function') {
      throw new Error(i18n.t('prompt.not_tty'));
    }
  }

  private resolveSelectManyTheme(theme: TerminalSelectManyTheme | undefined) {
    return {
      selected: theme?.selected ?? 'green',
      unselected: theme?.unselected ?? 'gray',
      disabled: theme?.disabled ?? 'cyan',
      hint: theme?.hint ?? 'gray',
      error: theme?.error ?? 'red',
      cursor: theme?.cursor ?? '>',
      checked: theme?.checked ?? (isUnicodeSupported() ? '◼' : '[+]'),
      unchecked: theme?.unchecked ?? (isUnicodeSupported() ? '◻' : '[ ]'),
    };
  }

  private matchPromptKey(key: Key, expected: string) {
    const candidates = [key.name, key.sequence].filter(
      (item): item is string => typeof item === 'string' && item.length > 0,
    );
    return candidates.some(
      (item) => item === expected || item.toLowerCase() === expected.toLowerCase(),
    );
  }

  /**
   * 进入 raw mode 后逐键回调；回调返回 `true` 时结束等待。
   * 结束时恢复 raw mode；若进入前 stdin 未在流动，则重新暂停，避免拖住事件循环。
   * Ctrl+C 会恢复终端状态并抛错。
   */
  private readInteractiveKeys(
    stdin: ReadStream,
    onKey: (key: Key) => boolean,
  ): Promise<void> {
    const previousRaw = stdin.isRaw;
    const previousFlowing = stdin.readableFlowing;
    emitKeypressEvents(stdin);
    stdin.setRawMode(true);
    stdin.resume();

    return new Promise((resolve, reject) => {
      let settled = false;
      const cleanup = () => {
        stdin.off('keypress', onKeypress);
        stdin.setRawMode(previousRaw ?? false);
        if (previousFlowing !== true) {
          stdin.pause();
        }
      };

      const onKeypress = (_str: string, key: Key) => {
        if (settled) return;
        if (key.ctrl && key.name === 'c') {
          settled = true;
          cleanup();
          reject(new Error(i18n.t('prompt.interrupted')));
          return;
        }
        try {
          if (onKey(key)) {
            settled = true;
            cleanup();
            resolve();
          }
        } catch (error) {
          settled = true;
          cleanup();
          reject(error);
        }
      };

      stdin.on('keypress', onKeypress);
    });
  }
}

type TaskStatus = 'success' | 'error' | 'skip' | 'warning' | 'loading';
interface TaskItem<Context> {
  title: string;
  skip?: boolean | ((ctx: Context) => boolean | Promise<boolean>);
  task: (
    ctx: Context,
    task: { title: string; suffix: string; status: TaskStatus },
  ) => Promise<any>;
}

/** `terminal.style` 可接受的样式。 */
export type TerminalStyle = Parameters<typeof styleText>[0];

/** 交互提示的输入输出流；测试可注入假 TTY。 */
export interface TerminalPromptIO {
  stdin?: ReadStream;
  stdout?: WriteStream;
}

/** `createSession` 的输出配置。 */
export interface TerminalSessionOptions {
  stdout?: WriteStream;
}

/** 多选列表的展示样式。未传字段沿用默认值。 */
export interface TerminalSelectManyTheme {
  /** 选中项。默认 `green` */
  selected?: TerminalStyle;
  /** 未选中项。默认 `gray` */
  unselected?: TerminalStyle;
  /** 分组标题等不可选项。默认 `cyan` */
  disabled?: TerminalStyle;
  /** 底部操作提示。默认 `gray` */
  hint?: TerminalStyle;
  /** 校验失败提示。默认 `red` */
  error?: TerminalStyle;
  /** 当前行光标。默认 `>` */
  cursor?: string;
  /** 选中复选框。默认 Unicode 为 `◼`，否则 `[+]` */
  checked?: string;
  /** 未选中复选框。默认 Unicode 为 `◻`，否则 `[ ]` */
  unchecked?: string;
}

/** 多选列表的按键。上下键与 Enter 固定。 */
export interface TerminalSelectManyKeys {
  /** 切换当前项。默认 `space` */
  toggle?: string;
  /** 全选或全不选。默认 `a`；`null` 关闭该快捷键 */
  all?: string | null;
}

/** `confirmYesNo` 的确认键与输入输出。 */
export interface TerminalConfirmYesNoOptions extends TerminalPromptIO {
  /** 视为确认的按键。默认 `['y']`，大小写不敏感 */
  yes?: readonly string[];
  /** 视为取消的按键。默认 `['n']`，大小写不敏感 */
  no?: readonly string[];
}

export type TerminalSelectChoice<T> =
  | {
      /** 展示文案 */
      label: string;
      /** 分组标题等不可选项 */
      disabled: true;
      value?: never;
      selected?: never;
    }
  | {
      /** 展示文案 */
      label: string;
      /** 选中后返回的值 */
      value: T;
      /** 初始是否选中。默认 `false` */
      selected?: boolean;
      disabled?: false;
    };

export interface TerminalSelectManyOptions<T> extends TerminalPromptIO {
  /** 列表上方说明 */
  message: string;
  /** 底部操作提示 */
  hint?: string;
  choices: TerminalSelectChoice<T>[];
  /** 展示样式 */
  theme?: TerminalSelectManyTheme;
  /** 切换与全选按键 */
  keys?: TerminalSelectManyKeys;
  /** 光标是否首尾循环。默认 `true` */
  loop?: boolean;
  /** 最少选择数。默认 `0` */
  min?: number;
  /** 最多选择数。默认不限制 */
  max?: number;
}

export const terminal = new Terminal();
