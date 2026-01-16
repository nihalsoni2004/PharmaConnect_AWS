// @ts-check
import { initSchema } from '@aws-amplify/datastore';
import { schema } from './schema';

const OrderStatus = {
  "PENDING": "PENDING",
  "COMPLETED": "COMPLETED",
  "CANCELLED": "CANCELLED"
};

const { Agency, Shop, Medicine, Order, Variant, OrderItem } = initSchema(schema);

export {
  Agency,
  Shop,
  Medicine,
  Order,
  OrderStatus,
  Variant,
  OrderItem
};