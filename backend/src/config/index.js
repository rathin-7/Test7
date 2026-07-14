export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  groqApiKey: process.env.GROQ_API_KEY,
  databaseUrl: process.env.DATABASE_URL,
  groqModel: 'llama-3.1-8b-instant',
  groqFallbackModel: 'llama-3.3-70b-versatile',
};
