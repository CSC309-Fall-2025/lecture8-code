const BASE_URL = 'https://a2-demo.panchen.ca';

const loginForm = document.getElementById('login-form');
const statusMessage = document.getElementById('status-message');
const welcomeMessage = document.getElementById('welcome-message');

function showLoginForm() {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userName');
    document.body.className = 'show-login'; // Show login form
}

function showWelcomeScreen(name) {
    welcomeMessage.textContent = `Welcome back: ${name}`;
    document.body.className = 'logged-in'; // Show welcome screen
}

function validateToken() {
    const savedToken = localStorage.getItem('jwtToken');
    if (!savedToken) {
        showLoginForm();
        return;
    }

    // Using XMLHttpRequest
    const req = new XMLHttpRequest();
    req.onreadystatechange = function() {
        // Must check if request is done
        if (this.readyState === 4) {
            if (this.status === 200) {
                // Success
                const userData = JSON.parse(this.responseText);
                const userName = userData.name;
                localStorage.setItem('userName', userName);
                showWelcomeScreen(userName);
            } else {
                // Token is invalid (401, 403, etc.)
                console.error('Token validation failed:', this.status, this.responseText);
                showLoginForm();
            }
        }
    };
    req.open("GET", `${BASE_URL}/users/me`);
    req.setRequestHeader('Authorization', `Bearer ${savedToken}`); 
    req.send();

    /* Using fetch
    async function validateTokenAsync() {
        try {
            const userResponse = await fetch(`${BASE_URL}/users/me`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${savedToken}` }
            });

            const userData = await userResponse.json();
            if (!userResponse.ok) {
                throw userData; // Token is invalid (401, 403, etc.)
            }

            const userName = userData.name;
            localStorage.setItem('userName', userName);
            showWelcomeScreen(userName);

        } catch (error) {
            console.error('Token validation failed:', error);
            showLoginForm();
        }
    }
    validateTokenAsync();
    */
}

document.addEventListener('DOMContentLoaded', validateToken);

loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    
    const utorid = document.getElementById('utorid').value;
    const password = document.getElementById('password').value;

    statusMessage.textContent = 'Logging in...';
    statusMessage.className = 'status-info';

    // Using XMLHttpRequest
    const reqLogin = new XMLHttpRequest();
    reqLogin.onreadystatechange = function() {
        if (this.readyState === 4) {
            if (this.status === 200) {
                const loginData = JSON.parse(this.responseText);
                const token = loginData.token;
                const reqUser = new XMLHttpRequest();
                reqUser.onreadystatechange = function() {
                    if (this.readyState === 4) {
                        if (this.status === 200) {
                            const userData = JSON.parse(this.responseText);
                            const userName = userData.name;

                            localStorage.setItem('jwtToken', token);
                            localStorage.setItem('userName', userName);
                            showWelcomeScreen(userName);
                        } else {
                            // Get User Failed
                            const error = JSON.parse(this.responseText);
                            const errorMessage = error.message || 'Failed to fetch user data.';
                            statusMessage.textContent = `Error: ${errorMessage}`;
                            statusMessage.className = 'status-error';
                        }
                    }
                };
                reqUser.open("GET", `${BASE_URL}/users/me`);
                reqUser.setRequestHeader('Authorization', `Bearer ${token}`);
                reqUser.send();

            } else {
                // Login Failed
                const error = JSON.parse(this.responseText);
                const errorMessage = error.message || 'Invalid credentials.';
                statusMessage.textContent = `Error: ${errorMessage}`;
                statusMessage.className = 'status-error';
            }
        }
    };
    reqLogin.open("POST", `${BASE_URL}/auth/tokens`);
    reqLogin.setRequestHeader('Content-Type', 'application/json');
    reqLogin.send(JSON.stringify({ utorid, password }));

    /* Using fetch
    async function loginAsync() {
        try {
            const loginResponse = await fetch(`${BASE_URL}/auth/tokens`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ utorid, password })
            });
            const loginData = await loginResponse.json();
            if (!loginResponse.ok) throw loginData;

            const token = loginData.token;

            // Request 2: Get User
            const userResponse = await fetch(`${BASE_URL}/users/me`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const userData = await userResponse.json();
            if (!userResponse.ok) throw userData;

            const userName = userData.name;

            localStorage.setItem('jwtToken', token);
            localStorage.setItem('userName', userName);
            showWelcomeScreen(userName);

        } catch (error) {
            const errorMessage = error.message || 'Invalid credentials.';
            statusMessage.textContent = `Error: ${errorMessage}`;
            statusMessage.className = 'status-error';
        }
    }
    loginAsync();
    */
});