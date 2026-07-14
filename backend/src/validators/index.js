import { z } from 'zod';

export const chatSchema = z.object({
  message: z.string().min(1, 'Message is required').max(5000),
  sessionId: z.string().optional(),
  history: z.array(z.object({ role: z.string(), content: z.string() })).optional(),
});

export const interactionSchema = z.object({
  hcpName: z.string().min(1, 'HCP name is required'),
  hospital: z.string().optional(),
  interactionType: z.enum(['meeting', 'call', 'email', 'conference', 'hospital_visit']),
  date: z.string().optional(),
  time: z.string().optional(),
  attendees: z.array(z.object({ name: z.string(), role: z.string().optional() })).optional(),
  topicsDiscussed: z.array(z.string()).optional(),
  materialsShared: z.array(z.string()).optional(),
  samplesDistributed: z.array(z.string()).optional(),
  sentiment: z.enum(['positive', 'neutral', 'negative']).optional(),
  outcome: z.string().optional(),
  followupActions: z.string().optional(),
});

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: result.error.errors,
      });
    }
    req.body = result.data;
    next();
  };
}
