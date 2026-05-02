const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();
const JUDGE0_URL = 'https://ce.judge0.com'; 
const LANGUAGE_IDS = {
  'cpp': 54,
  'java': 62,
  'python': 71
};
const evaluateCode = async (code, language, testCases) => {
  const languageId = LANGUAGE_IDS[language];
  
  for (const tc of testCases) {
    try {
      const res = await axios.post(
        `${JUDGE0_URL}/submissions?wait=true&base64_encoded=true`, 
        {
          source_code: Buffer.from(code).toString('base64'),
          language_id: languageId,
          stdin: Buffer.from(tc.input).toString('base64'),
        },
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      const { status, stdout } = res.data;

      if (status.id === 6) return 'Compilation Error';
      if (status.id >= 7 && status.id <= 12) return 'Runtime Error';

      const actualOutput = Buffer.from(stdout || "", 'base64').toString().trim();
      const expectedOutput = tc.expected.trim();

      if (actualOutput !== expectedOutput) {
        return 'Wrong Answer';
      }

    } catch (err) {
      console.error("Judge0 Error:", err.response?.data || err.message);
      throw new Error("Judge0 API Error: " + (err.response?.data?.message || "Connection failed"));
    }
  }
//   console.log("accept")
  return 'Accepted';
};

module.exports = { evaluateCode };