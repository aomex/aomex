import { terminal, type TerminalSelectChoice } from '@aomex/console';
import { getFileValues, pathToFiles } from '@aomex/internal-file-import';
import mongoose, { type Model } from 'mongoose';
import { i18n } from '../i18n';

type IndexKeySpec = Record<string, unknown>;
type IndexOptionsSpec = Record<string, unknown>;
type IndexToCreate = [IndexKeySpec, IndexOptionsSpec?];

type PendingIndex =
  | {
      action: 'create';
      model: Model<unknown>;
      modelName: string;
      name: string;
      spec: IndexToCreate;
      unique: boolean;
    }
  | {
      action: 'drop';
      model: Model<unknown>;
      modelName: string;
      name: string;
      spec: IndexKeySpec;
      unique: boolean;
    };

export interface MongooseIndexSyncOptions {
  /**
   * 模型目录路径
   */
  models: string;
}

/**
 * 交互式同步各模型索引：展示 diff、选择、确认后按任务执行。
 */
export class MongooseIndexSync {
  public constructor(protected readonly options: MongooseIndexSyncOptions) {}

  public async run() {
    this.assertConnected();
    let pending: PendingIndex[] = [];
    const loaded = await terminal.runTasks([
      {
        title: i18n.t('index.load_models'),
        task: async () => {
          await this.loadModels();
        },
      },
      {
        title: i18n.t('index.diff'),
        task: async () => {
          pending = await this.collectPending();
        },
      },
    ]);
    if (loaded.error) throw loaded.error;
    if (!pending.length) {
      terminal.printSuccess(i18n.t('index.no_pending'));
      return;
    }

    this.assertInteractiveTerminal();
    const selected = await terminal.selectMany({
      message: i18n.t('index.select_message'),
      hint: i18n.t('index.select_hint'),
      choices: this.buildChoices(pending),
    });

    if (!selected.length) {
      terminal.printWarning(i18n.t('index.nothing_selected'));
      return;
    }

    const confirmed = await terminal.confirmYesNo(
      i18n.t('index.confirm', { count: selected.length }),
    );
    if (!confirmed) {
      terminal.printWarning(i18n.t('index.cancelled'));
      return;
    }

    const { error } = await terminal.runTasks(
      selected.map((item) => ({
        title:
          item.action === 'drop'
            ? i18n.t('index.drop_task', { model: item.modelName, name: item.name })
            : i18n.t('index.create_task', { model: item.modelName, name: item.name }),
        task: async () => {
          await this.applyIndex(item);
        },
      })),
    );
    if (error) throw error;
  }

  /** 指令依赖项目里已经建立的 mongoose 连接。 */
  protected assertConnected() {
    if (mongoose.connection.readyState !== 1) {
      throw new Error(i18n.t('index.not_connected'));
    }
  }

  protected async loadModels() {
    const files = await pathToFiles(this.options.models);
    await getFileValues(files);
  }

  protected async collectPending() {
    const pending: PendingIndex[] = [];
    const modelNames = Object.keys(mongoose.models).sort();

    for (const modelName of modelNames) {
      const model = mongoose.models[modelName] as Model<unknown>;
      const diff = await model.diffIndexes({ indexOptionsToCreate: true });
      const dbIndexes = await model
        .listIndexes()
        .catch((error: { codeName?: string }) => {
          if (error.codeName === 'NamespaceNotFound') return [];
          throw error;
        });

      for (const name of diff.toDrop as string[]) {
        const dbIndex = dbIndexes.find((item) => item['name'] === name);
        pending.push({
          action: 'drop',
          model,
          modelName,
          name,
          spec: (dbIndex?.['key'] as IndexKeySpec | undefined) ?? {},
          unique: dbIndex?.['unique'] === true,
        });
      }

      for (const spec of diff.toCreate as IndexToCreate[]) {
        pending.push({
          action: 'create',
          model,
          modelName,
          name: this.resolveIndexName(spec),
          spec,
          unique: spec[1]?.['unique'] === true,
        });
      }
    }

    return pending;
  }

  protected buildChoices(pending: PendingIndex[]): TerminalSelectChoice<PendingIndex>[] {
    const rows = pending.map((item) => {
      const action =
        item.action === 'create' ? i18n.t('index.add') : i18n.t('index.drop');
      const keys = this.formatIndexKeys(
        item.action === 'create' ? item.spec[0] : item.spec,
      );
      return {
        item,
        action,
        name: item.name,
        kind: item.unique ? 'unique' : 'index',
        keys,
      };
    });
    const actionWidth = Math.max(0, ...rows.map((row) => this.displayWidth(row.action)));
    const nameWidth = Math.max(0, ...rows.map((row) => this.displayWidth(row.name)));
    const kindWidth = Math.max(0, ...rows.map((row) => this.displayWidth(row.kind)));
    const keysWidth = Math.max(0, ...rows.map((row) => this.displayWidth(row.keys)));

    const choices: TerminalSelectChoice<PendingIndex>[] = [];
    let currentModel = '';

    for (const row of rows) {
      if (row.item.modelName !== currentModel) {
        currentModel = row.item.modelName;
        choices.push({ label: currentModel, disabled: true });
      }
      const columns = [
        this.padDisplay(row.action, actionWidth),
        this.padDisplay(row.name, nameWidth),
        this.padDisplay(row.kind, kindWidth),
        this.padDisplay(row.keys, keysWidth),
      ];
      choices.push({
        label: columns.join('  ').trimEnd(),
        value: row.item,
        selected: false,
      });
    }

    return choices;
  }

  protected async applyIndex(item: PendingIndex) {
    if (item.action === 'drop') {
      await item.model.cleanIndexes({ toDrop: [item.name] });
      return;
    }
    // mongoose 运行时支持 toCreate，官方 CreateIndexesOptions 未声明该字段
    await item.model.createIndexes({ toCreate: [item.spec] } as never);
  }

  protected resolveIndexName(spec: IndexToCreate) {
    const named = spec[1]?.['name'];
    if (typeof named === 'string' && named) return named;
    return Object.entries(spec[0])
      .map(([key, value]) => `${key}_${String(value)}`)
      .join('_');
  }

  /** 把索引键格式化成 `{ userId: 'asc', createdAt: 'desc' }` 这种对象形式。 */
  protected formatIndexKeys(spec: IndexKeySpec) {
    const entries = Object.entries(spec).map(
      ([key, value]) =>
        `${this.formatIndexKey(key)}: '${this.formatIndexDirection(value)}'`,
    );
    return entries.length ? `{ ${entries.join(', ')} }` : '{}';
  }

  protected formatIndexKey(key: string) {
    return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
  }

  protected formatIndexDirection(value: unknown) {
    if (value === 1 || value === '1' || value === 'asc' || value === 'ascending') {
      return 'asc';
    }
    if (value === -1 || value === '-1' || value === 'desc' || value === 'descending') {
      return 'desc';
    }
    return String(value);
  }

  /** 终端显示宽度：ASCII 为 1，其余按 2 计，便于中英混排对齐。 */
  protected displayWidth(text: string) {
    let width = 0;
    for (const char of text) {
      width += (char.codePointAt(0) ?? 0) > 0xff ? 2 : 1;
    }
    return width;
  }

  protected padDisplay(text: string, width: number) {
    return text + ' '.repeat(Math.max(0, width - this.displayWidth(text)));
  }

  protected assertInteractiveTerminal() {
    if (!process.stdin.isTTY) {
      throw new Error(i18n.t('index.not_tty'));
    }
  }
}
