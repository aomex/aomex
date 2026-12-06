import { type TypeEqual, expectType } from 'ts-expect';
import { sleep } from '../src';

sleep(10);
sleep('500ms');
sleep('1 second');
sleep(10, { signal: AbortSignal.abort() });
sleep(10, { ref: false });
sleep(10, { signal: new AbortController().signal, ref: true });

// @ts-expect-error
sleep();
// @ts-expect-error 无单位的数字字符串不是 DurationInput
sleep('');
// @ts-expect-error
sleep('10');
// @ts-expect-error
sleep(10, { signal: 1 });
// @ts-expect-error
sleep(10, { ref: 'no' });

const promise = sleep(1);
expectType<TypeEqual<Promise<void>, typeof promise>>(true);

const withOptions = sleep(1, { ref: false });
expectType<TypeEqual<Promise<void>, typeof withOptions>>(true);
