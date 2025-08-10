import { defineField, defineType } from "sanity";

export default defineType({
  name: "saleBanner",
  title: "Sale Banner",
  type: "document",
  fields: [
    defineField({ name: "active", type: "boolean", initialValue: false }),
    defineField({
      name: "title",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({ name: "message", type: "text" }),
    defineField({
      name: "discountPercent",
      type: "number",
      validation: (r) => r.required().min(1).max(90),
      initialValue: 30,
    }),
    defineField({
      name: "couponCode",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({ name: "startsAt", type: "datetime" }),
    defineField({ name: "endsAt", type: "datetime" }),
  ],
});
