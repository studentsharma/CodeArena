const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();
const User = require('../models/User');
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";
const Userregister =  async (req, res) => {
  const { name, email, password, role } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    await User.create({ name, email, password: hashedPassword, role });
    res.status(201).json({ message: "User created" });
  } catch (e) { res.status(400).json({ error: e.message }); }
}

const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user && await bcrypt.compare(password, user.password)) {
    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET);
    res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
}

module.exports = { Userregister, login }