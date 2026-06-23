const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api/auth';
const testEmail = `test_${Date.now()}@example.com`;
const testPassword = 'Password123!';

async function testAuth() {
    console.log('--- Testing Authentication Flow ---');
    
    try {
        // 1. Register
        console.log(`\n1. Registering user: ${testEmail}...`);
        const regRes = await axios.post(`${BASE_URL}/register`, {
            email: testEmail,
            password: testPassword
        });
        console.log('Registration Success:', regRes.data.message);

        // 2. Login
        console.log(`\n2. Logging in with: ${testEmail}...`);
        const loginRes = await axios.post(`${BASE_URL}/login`, {
            email: testEmail,
            password: testPassword
        });
        console.log('Login Success:', loginRes.data.message);
        
        // 3. Login with wrong password
        console.log(`\n3. Logging in with wrong password...`);
        try {
            await axios.post(`${BASE_URL}/login`, {
                email: testEmail,
                password: 'wrongpassword'
            });
        } catch (error) {
            console.log('Expected Error (Wrong Password):', error.response?.data?.error || error.message);
        }

        console.log('\n--- Auth Flow Test Completed Successfully ---');
    } catch (error) {
        console.error('\nTest Failed:', error.response?.data || error.message);
    }
}

testAuth();
