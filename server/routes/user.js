const express = require('express');
const router = express.Router();

const { Userregister, login } = require('../controllers/user');

router.post('/auth/register', Userregister);
router.post('/auth/login', login);

module.exports = router;