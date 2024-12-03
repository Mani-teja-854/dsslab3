import React, { useState } from 'react';
import bcrypt from 'bcryptjs';
import Axios from 'axios';
import './regcss.css';
import { useNavigate } from 'react-router-dom';

function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mobilenumber, setMobilenumber] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(true);
  const [passwordValid, setPasswordValid] = useState(true);
  const [mobileValid, setMobileValid] = useState(true);
  const [emailValid, setEmailValid] = useState(true);
  const [formError, setFormError] = useState('');

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  const mobileRegex = /^\d{10}$/;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Reset previous errors
    setFormError('');
    setPasswordsMatch(true);
    setPasswordValid(true);
    setMobileValid(true);
    setEmailValid(true);

    // Validate fields
    if (!username || !password || !confirmPassword || !mobilenumber || !email || !age) {
      setFormError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('Passwords do not match');
      setPasswordsMatch(false);
      return;
    }

    if (!passwordRegex.test(password)) {
      setPasswordValid(false);
      setFormError('Password does not meet the criteria');
      return;
    }

    if (!mobileRegex.test(mobilenumber)) {
      setMobileValid(false);
      setFormError('Mobile number must be exactly 10 digits');
      return;
    }

    if (!emailRegex.test(email)) {
      setEmailValid(false);
      setFormError('Email must be a valid Gmail address');
      return;
    }

    try {
      // Check if username already exists in my database
      const existingUserByUsername = await Axios.get(
        `http://localhost:3000/dssusers?username=eq.${username}`
      );
      if (existingUserByUsername.data.length > 0) {
        setFormError('Username already exists');
        return;
      }

      // encrypting the password
      const hashedPassword = await bcrypt.hash(password, 10);
      const userData = {
        username,
        userpassword: hashedPassword,
        mobilenumber,
        email,
        age: parseInt(age, 10),
      };

      // sendin the data to my database in postgresql
      await Axios.post('http://localhost:3000/dssusers', userData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      alert('User registered successfully!');
      setSubmitted(true);
    } catch (error) {
      console.error('Error registering user:', error.response ? error.response.data : error.message);
      setFormError(`Error registering user: ${error.response ? error.response.data : error.message}`);
    }
  };

  return (
    <div className="Register">
      <header className="Register-header">
        <h1>Register</h1>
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
            <p className="password-requirements">
              Password must be at least 8 characters long, include at least one uppercase letter, one lowercase letter, one number, and one symbol.
            </p>
          </div>
          <div className="form-group">
            <label htmlFor="confirm-password">Confirm Password:</label>
            <input
              type="password"
              id="confirm-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="mobilenumber">Mobile Number:</label>
            <input
              type="text"
              id="mobilenumber"
              value={mobilenumber}
              onChange={(e) => setMobilenumber(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="age">Age:</label>
            <input
              type="text"
              id="age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              required
            />
          </div>
          <button type="submit">Register</button>
        </form>
        {formError && <p className="error">{formError}</p>}
        {submitted && passwordsMatch && passwordValid && mobileValid && emailValid && (
          <>
            <p>Registration Successful!</p>
            <button onClick={() => navigate('/')}>Go to Login</button>
          </>
        )}
        {/*alerts if field rules are not satisifed in the reg.jsx page*/}
        {!passwordsMatch && <p className="error">Passwords do not match!</p>}
        {!passwordValid && <p className="error">Password does not meet the criteria!</p>}
        {!mobileValid && <p className="error">Mobile number must be exactly 10 digits!</p>}
        {!emailValid && <p className="error">Email must be a valid Gmail address!</p>}
      </header>
    </div>
  );
}

export default Register;
