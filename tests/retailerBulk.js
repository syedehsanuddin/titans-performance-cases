import http from 'k6/http';
import { getAuthToken } from '../src/auth.js';  // Import token generation logic
import { config } from '../src/config.local.js';
import { check } from 'k6';

export let options = {
    scenarios: {
        fixed_requests: {
            executor: 'per-vu-iterations',
            vus: 1,  // Single virtual user
            iterations: 10,  // Exactly 5 POST requests
        },
    },
    teardownTimeout: '180s', // Increase timeout to 120 seconds (adjust as needed)

};

let iterationCount = options.scenarios.fixed_requests.iterations;
let i = 0;  // Counter to track iterations

export let headers;  // Define headers outside the main function

export default function () {
    const token = getAuthToken();
    if (!token) {
        console.error('❌ No token received. Skipping test.');
        return;
    }

    const url = 'https://projectservices-api.t5.dwh.in.gfk.com/api/v1/baseprojects';

    const payload = JSON.stringify({
        "name": "DE_MCC TS BABY HYGIENE 1w",
        "typeId": "3",
        "panelId": "2",
        "dataTypeId": "1",
        "purposeId": "1",
        "periodicityId": "2",
        "countryId": "15",
        "predecessors": [],
        "productGroups": [
            "151017", "151019", "151021", "151023", "151024", "151025", "151026", "151027",
            "151028", "151029", "151030", "151031", "151032", "151039", "151040", "151041",
            "151042", "151043", "151044", "151045", "151048", "151049", "151051", "151052",
            "151055", "151056", "151058", "151059", "151061", "151062", "151063", "151064",
            "151073", "151075", "151083", "151084", "151085", "151130", "151135", "151136",
            "151137", "151138", "151139", "151140", "151141", "151142", "151143", "151144",
            "151145", "151148", "151149", "151150", "151151", "151157", "151167", "151168",
            "151169", "151170", "151171", "151273", "151275", "151276", "151277", "151339",
            "151340", "151341", "151342", "151343", "151344", "151345", "151346", "151347",
            "151348", "151349", "151350", "151351", "151352"
        ].map(id => ({ "productGroupId": id })), 
        "isRelevantForReportingEnabled": true,
        "resetCorrectionTypeId": null,
        "isAutoLoad": null,
        "sqcMode": 0,
        "isAutomatedPriceCheck": null
    });

    headers = {  // Define headers here, accessible globally
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'username': config.USERNAME,
    };

    let res = http.post(url, payload, { headers });

    check(res, {
        '✅ Status is 201 or 200': (r) => r.status === 201 || r.status === 200,
    });

    // Extract "id" from response
    let responseBody = res.json();  // Parse response JSON
    let id = responseBody.id;  // Get the "id" field
    let qcProjectId = responseBody.qcProjects && responseBody.qcProjects.id ? responseBody.qcProjects.id : null;

    let idVariableName = `id${__ITER + 1}`;  // Dynamically create variable name (id1, id2, etc.)
    global[idVariableName] = id;  // Dynamically assign the ID to the variable (id1, id2, etc.)
    // console.log("-------------------"+global.id1);
    // console.log("-------------------"+global.id2);
    
    console.log(`📌 ${idVariableName}: ${id}`);
    console.log(`📌 QC Project ID: ${qcProjectId}`);

    // Now, send the second API request with only the current iteration's ID
    const secondUrl = 'https://projectservicessecurity-api.t5.dwh.in.gfk.com/api/projectuser';

    const secondPayload = JSON.stringify({
        "projectTypeId": 1,
        "UserIds": [
            413790, 305410, 3241060, 2973590, 4101, 3964, 1908040, 2716830, 3207590, 2977940,
            2795140, 2746830, 2120170, 2309150, 4099, 3266620, 3152490, 16190, 1710530, 2168750,
            3226260, 2938170, 3008100, 2553400, 1786640, 989560, 3013050, 2846620, 2740730, 2783970,
            3178440, 1699480, 405, 3204530, 3072140, 2852060, 2711060, 2728570, 2685990, 3057690,
            2120150, 2721420, 1567000, 2637340, 3245790, 2978200, 2729890, 3125390, 2884050, 2995440,
            2797660, 950180, 2087930, 1740740, 2228430, 1239720, 2971230, 18566, 203, 1806640, 780,
            2925960, 109
        ],
        "projectIds": [id]  // Only the current iteration's ID
    });

    let secondRes = http.post(secondUrl, secondPayload, { headers });

    check(secondRes, {
        '✅ Status is 2017 for BP Security request': (r) => r.status === 207,
    });

    console.log(`📌 BP Security Response: ${idVariableName}: ${secondRes.status}`);

    // QC Security
    const thirdPayload = JSON.stringify({
        "projectTypeId": 2,
        "UserIds": [
            413790, 305410, 3241060, 2973590, 4101, 3964, 1908040, 2716830, 3207590, 2977940,
            2795140, 2746830, 2120170, 2309150, 4099, 3266620, 3152490, 16190, 1710530, 2168750,
            3226260, 2938170, 3008100, 2553400, 1786640, 989560, 3013050, 2846620, 2740730, 2783970,
            3178440, 1699480, 405, 3204530, 3072140, 2852060, 2711060, 2728570, 2685990, 3057690,
            2120150, 2721420, 1567000, 2637340, 3245790, 2978200, 2729890, 3125390, 2884050, 2995440,
            2797660, 950180, 2087930, 1740740, 2228430, 1239720, 2971230, 18566, 203, 1806640, 780,
            2925960, 109
        ],
        "projectIds": [qcProjectId]  // Only the current iteration's ID
    });

    let thirdRes = http.post(secondUrl, thirdPayload, { headers });

    check(thirdRes, {
        '✅ Status is 207 for QC Security request': (r) => r.status === 207,
    });

    console.log(`📌 QC Security Response: ${idVariableName}: ${thirdRes.status}`);


    i++;

    // console.log("i = "+i);
    // console.log("iteratoin = "+iterationCount);

// If this is the last iteration, trigger the Retailer Separation API call
if (i === iterationCount) {
    console.log("🚀 All iterations completed. Triggering Retailer Separation API...");
    
    const thirdUrl = 'https://projectservices-api.t5.dwh.in.gfk.com/api/v1/retailerseperation';

    // console.log(global.id1);
    // console.log(global.id2);

    const fourthPayload = JSON.stringify({
        "fromPeriodId": 0,
        "toPeriodId": 0,
        "resetCorrection": true,
        "extrapolation": true,
        "retailerSeperations": [
            { "sourceBPId": global.id1 },
            { "sourceBPId": global.id2 },
            { "sourceBPId": global.id3 },
            { "sourceBPId": global.id4 },
            { "sourceBPId": global.id5 },
            { "sourceBPId": global.id6 },
            { "sourceBPId": global.id7 },
            { "sourceBPId": global.id8 },
            { "sourceBPId": global.id9 },
            { "sourceBPId": global.id10 }
            // { "sourceBPId": global.id11 },
            // { "sourceBPId": global.id12 },
            // { "sourceBPId": global.id13 },
            // { "sourceBPId": global.id14 },
            // { "sourceBPId": global.id15 },
            // { "sourceBPId": global.id16 },
            // { "sourceBPId": global.id17 },
            // { "sourceBPId": global.id18 },
            // { "sourceBPId": global.id19 },
            // { "sourceBPId": global.id20 }
        ]
    });

    let fourthRes = http.post(thirdUrl, fourthPayload, { headers });

    let responseBody = fourthRes.json();  // Parse response JSON
    let RetailerID = responseBody.jiraId;  // Get the "jiraId" field

    check(fourthRes, {
        '✅ Status is 201 for RS request': (r) => r.status === 201,
    });

    console.log(`📌 RS Request ID: ${RetailerID}`)

}

}



