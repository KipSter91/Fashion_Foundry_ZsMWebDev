import { defineType, defineField } from "sanity";

export default defineType({
  name: "order",
  title: "Order",
  type: "document",
  fields: [
    defineField({
      name: "userId",
      title: "User ID",
      type: "string",
      description: "Clerk user ID who placed the order",
    }),
    defineField({
      name: "stripeSessionId",
      title: "Stripe Session ID",
      type: "string",
      description: "Stripe checkout session ID",
    }),
    defineField({
      name: "paymentIntentId",
      title: "Payment Intent ID",
      type: "string",
      description: "Stripe payment intent ID",
    }),
    defineField({
      name: "status",
      title: "Order Status",
      type: "string",
      options: {
        list: [
          { title: "Pending", value: "pending" },
          { title: "Completed", value: "completed" },
          { title: "Cancelled", value: "cancelled" },
          { title: "Refunded", value: "refunded" },
        ],
      },
      initialValue: "pending",
    }),
    defineField({
      name: "total",
      title: "Total Amount",
      type: "number",
      description: "Total order amount in cents",
    }),
    defineField({
      name: "currency",
      title: "Currency",
      type: "string",
      initialValue: "eur",
    }),
    defineField({
      name: "customerEmail",
      title: "Customer Email",
      type: "string",
    }),
    defineField({
      name: "customerName",
      title: "Customer Name",
      type: "string",
    }),
    defineField({
      name: "couponCode",
      title: "Coupon Code",
      type: "string",
      description: "Coupon code used at checkout, if any",
    }),
    defineField({
      name: "couponValid",
      title: "Coupon Valid",
      type: "boolean",
      initialValue: false,
      description: "Whether the coupon was validated and applied",
    }),
    defineField({
      name: "discountPercent",
      title: "Discount Percent",
      type: "number",
      description: "Percent off applied if coupon was valid",
    }),
    defineField({
      name: "items",
      title: "Order Items",
      type: "array",
      of: [
        {
          type: "object",
          name: "orderItem",
          title: "Order Item",
          fields: [
            {
              name: "productId",
              title: "Product Document ID",
              type: "string",
              description: "Sanity _id of the product (if available)",
            },
            {
              name: "sku",
              title: "SKU",
              type: "string",
            },
            {
              name: "displaySku",
              title: "Display SKU",
              type: "string",
              description: "Original human-readable SKU value (if different)",
            },
            {
              name: "title",
              title: "Product Title",
              type: "string",
            },
            {
              name: "price",
              title: "Price",
              type: "number",
              description: "Price in cents",
            },
            {
              name: "quantity",
              title: "Quantity",
              type: "number",
            },
            {
              name: "imageUrl",
              title: "Product Image URL",
              type: "string",
            },
          ],
        },
      ],
    }),
    defineField({
      name: "createdAt",
      title: "Created At",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
    }),
  ],
  preview: {
    select: {
      title: "customerEmail",
      subtitle: "total",
    },
    prepare(selection: { title?: string; subtitle?: number }) {
      const { title, subtitle } = selection;
      return {
        title: `Order from ${title || "Unknown"}`,
        subtitle: `€${((subtitle || 0) / 100).toFixed(2)}`,
      };
    },
  },
  orderings: [
    {
      title: "Created at, newest first",
      name: "createdAtDesc",
      by: [{ field: "createdAt", direction: "desc" }],
    },
  ],
});
