import z from 'zod'
import fs from 'fs'
import path from 'path'
import { config } from 'dotenv'
import ms, { StringValue } from 'ms'

config({
  path: '.env',
})
// Kiểm tra coi thử có file .env hay chưa
if (!fs.existsSync(path.resolve('.env'))) {
  console.log('Không tìm thấy file .env')
  process.exit(1)
}

const durationSchema = z
  .string()
  .refine((v) => ms(v as StringValue) !== undefined, {
    message: 'Thời gian không hợp lệ. Ví dụ hợp lệ: 15m, 1h, 7d',
  })
  .transform((v) => v as StringValue)

const configSchema = z.object({
  DATABASE_URL: z.string(),
  ACCESS_TOKEN_SECRET: z.string(),
  ACCESS_TOKEN_EXPIRES_IN: durationSchema,
  REFRESH_TOKEN_SECRET: z.string(),
  REFRESH_TOKEN_EXPIRES_IN: durationSchema,
  SECRET_API_KEY: z.string(),
  ADMIN_NAME: z.string(),
  ADMIN_EMAIL: z.string(),
  ADMIN_PASSWORD: z.string(),
  ADMIN_PHONE: z.string(),
})

const configServer = configSchema.safeParse(process.env)

if (!configServer.success) {
  console.log('Các giá trị khai báo trong file .env không hợp lệ')
  console.error(configServer.error)
  process.exit(1)
}

const envConfig = configServer.data

export default envConfig
