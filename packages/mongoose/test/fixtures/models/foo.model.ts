import { defineMongooseModel, field } from '../../../src';

export const FooModel = defineMongooseModel('foo', {
  schemas: {
    abc: field.string().optional(),
    bar: field.string().optional(),
  },
  indexes: [{ fields: { abc: -1 } }],
  timestamps: false,
  autoIndex: false,
});
