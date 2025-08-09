import { defineField, defineType } from "sanity";

export default defineType({
  name: "product",
  title: "Product",
  type: "document",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({ name: "sku", type: "string" }),
    defineField({
      name: "price",
      type: "number",
      validation: (r) => r.required().min(0),
    }),
    defineField({ name: "compareAtPrice", type: "number" }),
    defineField({
      name: "mainImage",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "images",
      type: "array",
      of: [{ type: "image" }],
      options: { layout: "grid" },
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "categories",
      type: "array",
      of: [{ type: "reference", to: [{ type: "category" }] }],
    }),
    defineField({ name: "inventory", type: "number", initialValue: 0 }),
    defineField({ name: "active", type: "boolean", initialValue: true }),
  ],
  preview: {
    select: { title: "title", media: "mainImage", subtitle: "sku" },
  },
});
