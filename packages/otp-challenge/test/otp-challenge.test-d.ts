import { expectType } from 'ts-expect';
import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { OtpChallenge } from '../src';
import type {
  ExtractByAction,
  OtpChallengeOptions,
  OtpChallengeView,
  OtpVerifyReason,
  OtpVerifyResult,
} from '../src';

type Payload =
  | { action: 'register'; password: string }
  | { action: 'forget-password'; password: string }
  | { action: 'edit-password' }
  | { action: 'setup-2fa' | 'unset-2fa' };

const cache = new Caching(new CacheMemoryAdapter());

new OtpChallenge<Payload>({ store: cache, pepper: 'x' });
// @ts-expect-error store 必须是 Caching
new OtpChallenge({ store: {}, pepper: 'x' });
// @ts-expect-error 不能传适配器
new OtpChallenge({ store: new CacheMemoryAdapter(), pepper: 'x' });
// @ts-expect-error pepper 必填
new OtpChallenge({ store: cache });
// @ts-expect-error store 必填
new OtpChallenge({ pepper: 'x' });

const options: OtpChallengeOptions = {
  store: cache,
  pepper: 'secret',
  previousPeppers: ['legacy-secret'],
  ttl: '10m',
  cooldown: 90_000,
  maxAttempts: 7,
  codeLength: 6,
  leadingZero: true,
  keyPrefix: 'huoad-otp',
};

// @ts-expect-error leadingZero 须为 boolean
new OtpChallenge({ store: cache, pepper: 'x', leadingZero: 1 });

new OtpChallenge<Payload>({
  store: cache,
  pepper: 'secret',
  previousPeppers: ['a', 'b'] as const,
});
// @ts-expect-error previousPeppers 元素须为 string
new OtpChallenge({ store: cache, pepper: 'x', previousPeppers: [1] });

const otp = new OtpChallenge<Payload>(options);

expectType<{ action: 'register'; password: string }>(
  {} as ExtractByAction<Payload, 'register'>,
);
expectType<{ action: 'setup-2fa' }>({} as ExtractByAction<Payload, 'setup-2fa'>);
expectType<{ action: 'unset-2fa' }>({} as ExtractByAction<Payload, 'unset-2fa'>);
expectType<never>({} as ExtractByAction<Payload, 'nope' & Payload['action']>);

async function createTyping() {
  await otp.create({
    destination: 'a@b.c',
    payload: { action: 'register', password: 'hash' },
    ip: '1.1.1.1',
  });
  await otp.create({
    destination: 'a@b.c',
    ip: null,
    payload: { action: 'edit-password' },
  });
  await otp.create({
    destination: 'a@b.c',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  // @ts-expect-error ip 必填（string | null）
  await otp.create({
    destination: 'a@b.c',
    payload: { action: 'setup-2fa' },
  });
  await otp.create({
    destination: 'a@b.c',
    ip: null,
    // @ts-expect-error register 缺 password
    payload: { action: 'register' },
  });
  await otp.create({
    destination: 'a@b.c',
    ip: null,
    // @ts-expect-error 未知 action
    payload: { action: 'nope' },
  });
  await otp.create({
    destination: 'a@b.c',
    ip: null,
    // @ts-expect-error edit-password 不应有 password
    payload: { action: 'edit-password', password: 'x' },
  });
}

async function getTyping() {
  const view = await otp.view('id');
  expectType<OtpChallengeView<Payload> | null>(view);
  if (view) {
    expectType<'pending' | 'issued'>(view.status);
    expectType<string | null>(view.ip);
    expectType<Payload>(view.payload);
  }
}

async function issueTyping() {
  const issued = await otp.issue('id');
  if (issued.ok) {
    expectType<string>(issued.code);
    expectType<number>(issued.cooldown);
  } else {
    expectType<'challenge_not_found' | 'cooling_down'>(issued.reason);
    expectType<number>(issued.cooldown);
  }
}

async function verifyNarrowing() {
  const registerResult = await otp.verify('id', {
    code: '123456',
    expected: { action: 'register', destination: 'a@b.c' },
  });
  expectType<OtpVerifyResult<{ action: 'register'; password: string }>>(registerResult);
  if (registerResult.ok) {
    expectType<string>(registerResult.destination);
    expectType<string | null>(registerResult.ip);
    expectType<string>(registerResult.payload.password);
    expectType<'register'>(registerResult.payload.action);
    // @ts-expect-error 收窄后无其它 action 字段
    registerResult.payload.notExist;
  } else {
    expectType<OtpVerifyReason>(registerResult.reason);
  }

  const editResult = await otp.verify('id', {
    code: '123456',
    expected: { action: 'edit-password', destination: 'a@b.c', ip: '1.1.1.1' },
  });
  if (editResult.ok) {
    expectType<'edit-password'>(editResult.payload.action);
    // @ts-expect-error edit-password 无 password
    editResult.payload.password;
  }

  const twoFa = await otp.verify('id', {
    code: '123456',
    expected: { action: 'setup-2fa', destination: 'a@b.c' },
  });
  if (twoFa.ok) {
    expectType<'setup-2fa'>(twoFa.payload.action);
  }

  const omitDest = await otp.verify('id', {
    code: '1',
    expected: { action: 'register' },
  });
  expectType<OtpVerifyResult<{ action: 'register'; password: string }>>(omitDest);

  await otp.verify('id', {
    code: '1',
    expected: { action: 'register', destination: 'a@b.c' },
  });

  await otp.verify('id', {
    code: '1',
    // @ts-expect-error 未知 action
    expected: { action: 'nope', destination: 'a@b.c' },
  });
}

async function getters() {
  expectType<number>(otp.cooldown);
  expectType<number>(otp.ttl);
  expectType<boolean>(await otp.isCoolingDown('x'));
  expectType<number>(await otp.cooldownRemaining('x'));
  expectType<number>(await otp.touchCooldown('x'));
  await otp.delete('id');
}

void createTyping;
void getTyping;
void issueTyping;
void verifyNarrowing;
void getters;
