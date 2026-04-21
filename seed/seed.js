const axios = require('axios')
const { PrismaClient } = require('@prisma/client')
const { uuidv7 } = require('uuidv7')
const fs = require('fs')

const prisma = new PrismaClient()

async function seed() {
  try {
    console.log("🚀 Starting seed...")

    const file = JSON.parse(
      fs.readFileSync('./seed/profiles.json', 'utf-8')
    )

    const data = file.profiles

    console.log("Total records:", data.length)

   await Promise.all(
  data.map(p =>
    prisma.profile.upsert({
      where: { name: p.name },
      update: {},
      create: {
        id: uuidv7(),
        name: p.name,
        gender: p.gender,
        gender_probability: p.gender_probability,
        age: p.age,
        age_group: p.age_group,
        country_id: p.country_id,
        country_name: p.country_name,
        country_probability: p.country_probability,
      }
    })
  )
)

    console.log("✅ Seeding complete")
  } catch (err) {
    console.error("Seed error:", err)
  } finally {
    await prisma.$disconnect()
  }
}

seed()