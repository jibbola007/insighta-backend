const express = require('express')
const router = express.Router()

const profileController = require('../controllers/profile.controller')

// GET all profiles
router.get('/', profileController.getProfiles)
router.get('/search', profileController.searchProfiles)

module.exports = router