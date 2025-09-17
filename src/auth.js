// src/auth.js

import http from 'k6/http';
import { config } from './config.local.js';

// Function to get authorization token
export function getAuthToken() {
    const payload = {
        client_id: config.CLIENT_ID,
        client_secret: config.CLIENT_SECRET,
        scope: config.SCOPE,
        grant_type: 'client_credentials',
    };

    const headers = {
        'Content-Type': 'application/x-www-form-urlencoded',
    };

    let response = http.post(config.TOKEN_URL, payload, { headers });

    if (response.status === 200) {
        return JSON.parse(response.body).access_token;
    } else {
        console.error('❌ Failed to get token:', response.body);
        return '';
    }
}
