import fs from 'node:fs/promises';
import path from 'node:path';
import protobuf from 'protobufjs';
import { i18n } from '../i18n/index';
import { emitTypeScript } from './emit';
import {
  resolveGenerateOptions,
  type ProtobufGenerateOptions,
  type ResolvedGenerateOptions,
} from './options';

const listProtoFiles = async (protoRoot: string): Promise<string[]> => {
  const abs = path.resolve(protoRoot);
  const stat = await fs.stat(abs).catch(() => null);
  if (!stat) return [];
  if (stat.isFile()) return abs.endsWith('.proto') ? [abs] : [];

  const out: string[] = [];
  const walk = async (dir: string) => {
    for (const ent of await fs.readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) await walk(full);
      else if (ent.isFile() && ent.name.endsWith('.proto')) out.push(full);
    }
  };
  await walk(abs);
  return out.sort();
};

const makeResolvePath =
  (protoRoot: string): protobuf.Root['resolvePath'] =>
  (origin, target) => {
    if (path.isAbsolute(target)) return target;
    if (origin) return path.resolve(path.dirname(origin), target);
    return path.resolve(protoRoot, target);
  };

export interface GenerateResult {
  files: string[];
}

export const generateProtobuf = async (
  options: ProtobufGenerateOptions = {},
): Promise<GenerateResult> => {
  const resolved = resolveGenerateOptions(options);
  return generateProtobufResolved(resolved);
};

export const generateProtobufResolved = async (
  resolved: ResolvedGenerateOptions,
): Promise<GenerateResult> => {
  const protoRoot = path.resolve(resolved.proto);
  const outRoot = path.resolve(resolved.outDir);
  const protoFiles = await listProtoFiles(protoRoot);

  if (!protoFiles.length) {
    throw new Error(i18n.t('proto_not_found', { path: protoRoot }));
  }

  const resolvePath = makeResolvePath(protoRoot);
  const written: string[] = [];
  const rootIsFile =
    protoFiles.length === 1 && path.resolve(protoFiles[0]!) === protoRoot;

  for (const protoFile of protoFiles) {
    // 每文件独立 Root：只含本文件 + import 闭包，避免把无关 sibling proto 打进 $namespace
    const fileRoot = new protobuf.Root();
    fileRoot.resolvePath = resolvePath;
    await fileRoot.load(protoFile, { keepCase: false });
    fileRoot.resolveAll();

    const code = emitTypeScript({
      protoFile,
      root: fileRoot,
      namespaceJson: fileRoot.toJSON(),
      targets: resolved.targets,
    });
    if (!code) continue;

    const rel = rootIsFile
      ? path.basename(protoFile)
      : path.relative(protoRoot, protoFile);
    const outFile = path.join(outRoot, rel.replace(/\.proto$/i, '.ts'));
    await fs.mkdir(path.dirname(outFile), { recursive: true });
    await fs.writeFile(outFile, code, 'utf8');
    written.push(outFile);
  }

  return { files: written };
};
