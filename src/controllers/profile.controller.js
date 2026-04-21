const prisma = require('../config/db')

/**
 * GET /api/profiles
 * Filtering + Sorting + Pagination
 */
exports.getProfiles = async (req, res) => {
  try {
    const {
      gender,
      age_group,
      country_id,
      min_age,
      max_age,
      min_gender_probability,
      min_country_probability,
      sort_by,
      order = 'asc',
      page = 1,
      limit = 10
    } = req.query

    const take = Math.min(Number(limit) || 10, 50)
    const skip = (Number(page) - 1) * take

    const filters = {}

    // ---------------- FILTERS ----------------
    if (gender) filters.gender = gender
    if (age_group) filters.age_group = age_group
    if (country_id) filters.country_id = country_id

    // Age range
    if (min_age || max_age) {
      filters.age = filters.age || {}
      if (min_age) filters.age.gte = Number(min_age)
      if (max_age) filters.age.lte = Number(max_age)
    }

    // Probabilities
    if (min_gender_probability) {
      filters.gender_probability = {
        gte: Number(min_gender_probability)
      }
    }

    if (min_country_probability) {
      filters.country_probability = {
        gte: Number(min_country_probability)
      }
    }

    // ---------------- SORTING ----------------
    const allowedSortFields = ['age', 'created_at', 'gender_probability']

    let orderBy = { created_at: 'desc' }

    if (sort_by && allowedSortFields.includes(sort_by)) {
      orderBy = {
        [sort_by]: order === 'desc' ? 'desc' : 'asc'
      }
    }

    // ---------------- QUERY ----------------
    const [data, total] = await Promise.all([
      prisma.profile.findMany({
        where: filters,
        orderBy,
        skip,
        take
      }),
      prisma.profile.count({
        where: filters
      })
    ])

    return res.status(200).json({
      status: "success",
      page: Number(page),
      limit: take,
      total,
      data
    })

  } catch (err) {
    console.error(err)
    return res.status(500).json({
      status: "error",
      message: "Server failure"
    })
  }
}


/**
 * GET /api/profiles/search
 * Natural Language Query Parser (RULE-BASED ONLY)
 */
exports.searchProfiles = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query

    if (!q || q.trim() === '') {
      return res.status(400).json({
        status: "error",
        message: "Missing or empty parameter"
      })
    }

    const query = q.toLowerCase()
    const filters = {}

    // ---------------- GENDER ----------------
    if (query.includes("male")) filters.gender = "male"
    if (query.includes("female")) filters.gender = "female"

    // ---------------- AGE GROUP ----------------
    if (query.includes("child")) filters.age_group = "child"
    if (query.includes("teenager")) filters.age_group = "teenager"
    if (query.includes("adult")) filters.age_group = "adult"
    if (query.includes("senior")) filters.age_group = "senior"

    // ---------------- AGE RANGE (FIXED SAFE MERGE) ----------------
    filters.age = filters.age || {}

    if (query.includes("young")) {
      filters.age.gte = 16
      filters.age.lte = 24
    }

    const aboveMatch = query.match(/above (\d+)/)
    if (aboveMatch) {
      filters.age.gte = Number(aboveMatch[1])
    }

    const belowMatch = query.match(/below (\d+)/)
    if (belowMatch) {
      filters.age.lte = Number(belowMatch[1])
    }

    // ---------------- COUNTRY ----------------
    const countries = {
      nigeria: "NG",
      kenya: "KE",
      angola: "AO",
      benin: "BJ",
      ghana: "GH"
    }

    for (const name in countries) {
      if (query.includes(name)) {
        filters.country_id = countries[name]
      }
    }

    // ---------------- NO MATCH HANDLING ----------------
    if (
      Object.keys(filters).length === 0 ||
      (filters.age && Object.keys(filters.age).length === 0)
    ) {
      return res.status(422).json({
        status: "error",
        message: "Unable to interpret query"
      })
    }

    // ---------------- PAGINATION ----------------
    const take = Math.min(Number(limit) || 10, 50)
    const skip = (Number(page) - 1) * take

    // ---------------- DB QUERY ----------------
    const [data, total] = await Promise.all([
      prisma.profile.findMany({
        where: filters,
        skip,
        take,
        orderBy: { created_at: 'desc' }
      }),
      prisma.profile.count({
        where: filters
      })
    ])

    return res.json({
      status: "success",
      page: Number(page),
      limit: take,
      total,
      data
    })

  } catch (err) {
    console.error(err)
    return res.status(500).json({
      status: "error",
      message: "Server failure"
    })
  }
}