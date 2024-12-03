const express = require('express');
const cors = require('cors');
const axios = require('axios');
const jwt = require('jsonwebtoken');

const app = express();
const port = 3001; // Port where your Node.js server will run

const secretKey = 'your_secret_key'; // Make sure this matches the key used in your frontend

app.use(cors());
app.use(express.json());

// Endpoint to get the token
app.get('/get-token/:username', async (req, res) => {
  const username = req.params.username;
  console.log(username);
  try {
    // Fetch user data from the PostgreSQL database through PostgREST
    const response = await axios.get(`http://localhost:3000/dssusers?username=eq.${username}`, {
      headers: { 'Content-Type': 'application/json' }
    });

    if (response.status === 200) {
      const user = response.data[0];

      if (user) {
        // Generate a JWT token
        const token = jwt.sign({ username: user.username }, secretKey, { expiresIn: '1h' });
        res.json({ token });
      } else {
        res.status(404).json({ error: 'User not found' });
      }
    } else {
      res.status(response.status).json({ error: 'Error fetching data from database' });
    }
  } catch (error) {
    console.error('Error fetching user data:', error.message);
    res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
