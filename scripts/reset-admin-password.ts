import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const newPassword = 'MBS@Transp0rt2024!'
  const hashedPassword = await bcrypt.hash(newPassword, 10)

  await prisma.user.update({
    where: { email: 'admin@mbs.co.nz' },
    data: { password: hashedPassword }
  })

  console.log('✓ Admin password updated successfully!')
  console.log('\nNew credentials:')
  console.log('Email: admin@mbs.co.nz')
  console.log('Password: MBS@Transp0rt2024!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
