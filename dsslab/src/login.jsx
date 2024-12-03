import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Axios from 'axios';
import bcrypt from 'bcryptjs';
import './logincss.css';

const secretKey = 'your_secret_key';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const loadLoginData = () => {
    const failedAttempts = localStorage.getItem('failedAttempts');
    const lockoutTime = localStorage.getItem('lockoutTime');

    return {
      failedAttempts: failedAttempts ? parseInt(failedAttempts, 10) : 0,
      lockoutTime: lockoutTime ? new Date(parseInt(lockoutTime, 10)) : null,
    };
  };

  const saveLoginData = (failedAttempts, lockoutTime) => { //storing failedattempts and lockouttime in the browser
    localStorage.setItem('failedAttempts', failedAttempts);
    if (lockoutTime) {
      localStorage.setItem('lockoutTime', lockoutTime.getTime().toString());
    } else {
      localStorage.removeItem('lockoutTime');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await Axios.get(`http://localhost:3000/dssusers?username=eq.${username}`); //getting username from my database in postgresql
      const user = response.data[0];

      if (user) {
        const passwordMatch = await bcrypt.compare(password, user.userpassword); //decryption
        if (passwordMatch) { 
          setSubmitted(true);
          setErrorMessage('');
          saveLoginData(0, null);
          navigate('/last', { state: { status: true, username } }); // sending username to lastpage.jsx to be used for JWT token
        } else {
          handleFailedLogin();
        }
      } else {
        handleFailedLogin();
      }
    } catch (error) {
      console.error('Error during login:', error);
      setErrorMessage('An error occurred. Please try again later.');
    }
  };

  const handleFailedLogin = () => {
    setErrorMessage('Invalid username or password.');
  };

  const goToRegister = () => {
    navigate('/register');
  };

  return (
    <div className="Login">
      <header className="Login-header">
        <h1>Login Page</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username:</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit">Login</button>
        </form>
        {submitted && <p>Login Successful!</p>}
        {errorMessage && <p className="error">{errorMessage}</p>}
        <button onClick={goToRegister}>Go to Register</button>
      </header>
    </div>
  );
}

export default Login;
