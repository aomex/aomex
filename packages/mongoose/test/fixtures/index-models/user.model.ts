import { defineMongooseModel, field } from '../../../src';

export const UserModel = defineMongooseModel('index_user', {
  schemas: {
    email: field.string(),
    name: field.string().optional(),
  },
  indexes: [{ fields: { email: 'asc' }, unique: true }],
  autoIndex: false,
});
