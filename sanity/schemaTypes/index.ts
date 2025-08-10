import { type SchemaTypeDefinition } from "sanity";
import product from "./product";
import category from "./category";
import order from "./order";
import saleBanner from "./saleBanner";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [product, category, order, saleBanner],
};
