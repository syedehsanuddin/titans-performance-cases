// src/test.js

import http from 'k6/http';
import { getAuthToken } from '../src/auth.js';  // Import token generation logic
import { config } from '../src/config.local.js';
import { check, sleep } from 'k6';

export let options = {
    vus: 100,
    duration: '120s',
};

export default function () {
    const token = getAuthToken();
    if (!token) {
        console.error('❌ No token received. Skipping test.');
        return;
    }

    const url = 'https://projectservices-api.t5.dwh.in.gfk.com/api/v1/baseprojects';

    const payload = JSON.stringify({
        "name": "DE_MCC BABY TEETHERS 1w",
        "typeId": "3",
        "panelId": "1",
        "dataTypeId": "1",
        "purposeId": "1",
        "periodicityId": "2",
        "countryId": "15",
        "predecessors": [],
        "productGroups": [{ "productGroupId": "151377" }],
        "isRelevantForReportingEnabled": true,
        "resetCorrectionTypeId": null,
        "isAutoLoad": null,
        "sqcMode": 0,
        "isAutomatedPriceCheck": false
    });

    // Use the username from config file
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'username': config.USERNAME,  // Use the username from config
    };

    let res = http.post(url, payload, { headers });

    check(res, {
        '✅ Status is 201 or 200': (r) => r.status === 201 || r.status === 200,
    });

    sleep(1);
}
