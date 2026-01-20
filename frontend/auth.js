// Auth functionality for login/register

const loginForm = document.getElementById('login-form-element');
const registerForm = document.getElementById('register-form-element');
const showRegisterBtn = document.getElementById('show-register');
const showLoginBtn = document.getElementById('show-login');
const loginFormDiv = document.getElementById('login-form');
const registerFormDiv = document.getElementById('register-form');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');

// Form switching
showRegisterBtn.addEventListener('click', () => {
  loginFormDiv.classList.add('hidden');
  registerFormDiv.classList.remove('hidden');
  clearError();
});

showLoginBtn.addEventListener('click', () => {
  registerFormDiv.classList.add('hidden');
  loginFormDiv.classList.remove('hidden');
  clearError();
});

// Utility functions
function showLoading() {
  loading.classList.remove('hidden');
}

function hideLoading() {
  loading.classList.add('hidden');
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
}

function clearError() {
  errorMessage.classList.add('hidden');
}

function saveToken(token) {
  localStorage.setItem('lifecoach_token', token);
}

function redirectToDashboard() {
  window.location.href = 'dashboard.html';
}

// Login
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();
  showLoading();

  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      saveToken(data.token);
      redirectToDashboard();
    } else {
      showError(data.error || 'Login failed');
    }
  } catch (error) {
    console.error('Login error:', error);
    showError('Network error. Please try again.');
  }

  hideLoading();
});

// Register
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();
  showLoading();

  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;

  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      saveToken(data.token);
      redirectToDashboard();
    } else {
      showError(data.error || 'Registration failed');
    }
  } catch (error) {
    console.error('Registration error:', error);
    showError('Network error. Please try again.');
  }

  hideLoading();
});

// Check if already logged in
const token = localStorage.getItem('lifecoach_token');
if (token) {
  // Redirect to dashboard if already logged in
  redirectToDashboard();
}