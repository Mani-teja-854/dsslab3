import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Axios from 'axios';

const secretKey = 'your_secret_key';

function LastPage() {
  const location = useLocation();
  const { username } = location.state || {}; //get username from loginpage
  const [token, setToken] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (username) {
      fetchToken(username);
    }
  }, [username]);

  const fetchToken = async (username) => {
    try {
      const response = await Axios.get(`http://localhost:3001/get-token/${username}`);//getting token using username
      setToken(response.data.token);
    } catch (error) {
      console.error('Error fetching token:', error);
      setError('Failed to fetch token.');
    }
  };

  return (
    <div>
      <h1>Welcome, {username}</h1>
      {token ? (
        <p>Your token: {token}</p>
      ) : (
        <p>Your token: no token</p>
      )}
    </div>
  );
}

export default LastPage;
