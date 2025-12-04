
import envConfig from 'src/shared/config'
import { HashingService } from 'src/shared/services/hashing.service'
import { PrismaService } from 'src/shared/services/prisma.service'
import { RoleName } from 'src/shared/constants/role.constants'
const prisma = new PrismaService()
const hashingService = new HashingService()

const main = async () => {
  const roleCount = await prisma.role.count()
  if (roleCount > 0) {
    throw new Error('Roles already exist in the database. Aborting initial script.')
  }
  const role = await prisma.role.createMany({
    data: [
      {
        name: RoleName.Admin,
        description: 'Administrator with full access',
      },
      {
        name: RoleName.Client,
        description: 'Client user with limited access',
      },
      {
        name: RoleName.Seller,
        description: 'Seller with permissions to manage products and orders',
      },
    ],
  })

  const adminRole = await prisma.role.findFirstOrThrow({
    where: { name: RoleName.Admin },
  })

  const hashedPassword = await hashingService.hash(envConfig.ADMIN_PASSWORD)

  const adminUser = await prisma.user.create({
    data: {
      email: envConfig.ADMIN_EMAIL,
      password: hashedPassword,
      name: envConfig.ADMIN_NAME,
      phoneNumber: envConfig.ADMIN_PHONE,
      roleId: adminRole.id,
    },
  })

  return {
    createdRoleCount: role.count,
    adminUser,
  }
}

main().then(({ adminUser, createdRoleCount }) => {
  console.log(`Created ${createdRoleCount} roles`)
  console.log(`Created admin user with email: ${adminUser.email}`)
}).catch((error) => {
  console.error('Error during initial script execution:', error)
})
