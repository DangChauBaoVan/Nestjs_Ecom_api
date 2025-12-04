import { Injectable, OnModuleInit } from '@nestjs/common'
import { PrismaClient } from 'generated/prisma'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import envConfig from 'src/shared/config'

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    const pool = new Pool({ connectionString: envConfig.DATABASE_URL })
    const adapter = new PrismaPg(pool)

    super({ adapter,log: ['info'], }) // 👈 cái Prisma v7 đang bắt bạn phải có
  }

  async onModuleInit() {
    await this.$connect()
  }
}
