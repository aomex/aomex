import { expectType } from 'ts-expect';
import type {
  DurationInput,
  DurationRounding,
  DurationString,
  DurationUnit,
} from '../src/duration';
import { parseDuration } from '../src/duration';

expectType<DurationInput>(1000);
expectType<DurationInput>('1 day');
expectType<DurationInput>('30m');
expectType<DurationInput>('1.5 hours');
expectType<DurationInput>('2 months');
expectType<DurationString>('1 week');
expectType<DurationUnit>('day');
expectType<DurationRounding>('ceil');
expectType<DurationRounding>('floor');
expectType<DurationRounding>('round');
expectType<DurationRounding>(false);

parseDuration('1 day');
parseDuration(60_000);
parseDuration('500ms');

{
  const required = parseDuration('1 day');
  expectType<number>(required);

  const optionalArg = parseDuration();
  expectType<number | undefined>(optionalArg);

  const fromUndefined = parseDuration(undefined);
  expectType<number | undefined>(fromUndefined);

  const maybe: DurationInput | undefined = undefined;
  const fromMaybe = parseDuration(maybe);
  expectType<number | undefined>(fromMaybe);

  const definite: DurationInput = '1 minute';
  const fromDefinite = parseDuration(definite);
  expectType<number>(fromDefinite);

  const exact = parseDuration('1.5ms', false);
  expectType<number>(exact);
  const up = parseDuration(1.5, 'ceil');
  expectType<number>(up);
  const down = parseDuration('1.5 hours', 'floor');
  expectType<number>(down);
  const nearest = parseDuration('1.5ms', 'round');
  expectType<number>(nearest);
  expectType<number | undefined>(parseDuration(undefined, 'round'));

  const mode: DurationRounding = 'ceil';
  expectType<number>(parseDuration(definite, mode));
  expectType<number | undefined>(parseDuration(maybe, mode));
  expectType<number | undefined>(parseDuration(undefined, 'floor'));
  expectType<number | undefined>(parseDuration(undefined, false));
}

// @ts-expect-error 没有 nearest
parseDuration(1000, 'nearest');
// @ts-expect-error true 不是取整方式
parseDuration(1000, true);
// @ts-expect-error 方向名用 ceil / floor
parseDuration('1ms', 'up');
// @ts-expect-error 不允许 null
parseDuration(1000, null);
// @ts-expect-error 0 不是 false
parseDuration(1000, 0);

// @ts-expect-error 非法单位
parseDuration('1 lightyear');
// @ts-expect-error 缺少单位
parseDuration('1');
// @ts-expect-error 纯字符串非法
parseDuration('abc');
// @ts-expect-error 不允许 boolean
parseDuration(true);
// @ts-expect-error 不允许 null
parseDuration(null);

const unit: DurationUnit = 'month';
expectType<'month'>(unit);
// @ts-expect-error 非法单位字面量
const badUnit: DurationUnit = 'fortnight';
void badUnit;
// @ts-expect-error 取整方式只有 ceil、floor、round、false
const badRounding: DurationRounding = 'nearest';
void badRounding;
