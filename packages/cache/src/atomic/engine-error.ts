import { i18n } from '../i18n';

const ENGINE_ERROR =
  /aomex:(atomic_flow_bad_px|atomic_flow_bad_rank|atomic_flow_bad_number|atomic_flow_bad_argv|atomic_flow_no_return|not_integer):([\s\S]*)$/;

/**
 * 把 Redis 脚本错误翻成与内存、文件适配器相同的文案。
 * 不是本引擎的错误时返回 `undefined`。
 */
export function translateAtomicEngineError(message: string): Error | undefined {
  const matched = ENGINE_ERROR.exec(message);
  if (matched) {
    const value = matched[2] ?? '';
    switch (matched[1]) {
      case 'atomic_flow_bad_px':
        return new Error(i18n.t('atomic_flow_bad_px', { px: value }));
      case 'atomic_flow_bad_rank':
        return new Error(i18n.t('atomic_flow_bad_rank', { rank: value }));
      case 'atomic_flow_bad_number':
        return new Error(i18n.t('atomic_flow_bad_number', { value }));
      case 'atomic_flow_bad_argv':
        return new Error(i18n.t('atomic_flow_bad_argv', { argv: value }));
      case 'atomic_flow_no_return':
        return new Error(i18n.t('atomic_flow_no_return'));
      case 'not_integer':
        return new Error(i18n.t('not_integer'));
      default:
        return undefined;
    }
  }
  if (message.includes('WRONGTYPE')) return new Error(i18n.t('wrong_type'));
  if (
    message.includes('not an integer or out of range') ||
    message.includes('increment or decrement would overflow')
  ) {
    return new Error(i18n.t('not_integer'));
  }
  return undefined;
}
