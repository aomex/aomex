import { defineMongooseModel, field } from '../../../src';

export const PostModel = defineMongooseModel('index_post', {
  schemas: {
    slug: field.string(),
  },
  indexes: [
    { fields: { slug: 'asc' } },
    { fields: { slug: 'desc' }, name: 'post_slug_desc' },
  ],
  autoIndex: false,
});
