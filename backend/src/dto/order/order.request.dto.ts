import { z } from 'zod';

export const CreateOrderRequestSchema = z.object({
  customer_name: z.string().min(1, 'Customer name is required'),
  email: z.string().email('Invalid email address').optional(),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
  company_name: z.string().optional(),
  gst_number: z.string().optional(),
  notes: z.string().optional(),
  delivery_method: z.enum(['STORE_PICKUP']),
  items: z.array(
    z.object({
      product_variant_id: z.string().uuid('Invalid variant ID'),
      quantity: z.number().int().positive('Quantity must be positive'),
    })
  ).min(1, 'Order must contain at least one item'),
});

export type CreateOrderRequestDto = z.infer<typeof CreateOrderRequestSchema>;
