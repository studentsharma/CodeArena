const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const Userrouter = require('./routes/user')
const Generalrouter = require('./routes/General')

const connectDB = require('./db/connectDB')

const app = express();
app.use(express.json());
app.use(cors());

connectDB();

app.use("/api", Userrouter);
app.use("/api", Generalrouter);


const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
