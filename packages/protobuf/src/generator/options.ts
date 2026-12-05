export type ProtobufTarget = 'web' | 'websocket';

export interface ProtobufGenerateOptions {
  /**
   * `.proto` 源目录或文件。默认：`./proto`
   */
  proto?: string;
  /**
   * 生成输出目录。默认：`./src/generated/aomex/proto`
   * 相对路径会镜像 `proto` 根下的目录结构。
   */
  outDir?: string;
  /**
   * 生成哪些协议绑定。默认：`['web', 'websocket']`
   */
  targets?: ProtobufTarget[];
  /**
   * Console 指令名。默认：`protobuf`
   */
  commandName?: string;
}

export interface ResolvedGenerateOptions {
  proto: string;
  outDir: string;
  targets: readonly ProtobufTarget[];
  commandName: string;
}

export const resolveGenerateOptions = (
  options: ProtobufGenerateOptions = {},
): ResolvedGenerateOptions => {
  const targets = options.targets ?? ['web', 'websocket'];
  for (const t of targets) {
    if (t !== 'web' && t !== 'websocket') {
      throw new Error(`Unsupported protobuf target: ${String(t)}`);
    }
  }
  return {
    proto: options.proto ?? './proto',
    outDir: options.outDir ?? './src/generated/aomex/proto',
    targets,
    commandName: options.commandName ?? 'protobuf',
  };
};
