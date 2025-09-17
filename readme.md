# Performance Testing – Bulk BP & Retailer Separation

## Overview
Scripts for performance testing:
- Bulk BP Creation
- Heavy Retailer Separation Requests  
Run manually as needed to simulate load.

## Configuration
- `src/config.example.js` → Template with placeholders.  
- Create `src/config.local.js` with your real credentials (gitignored):


## Usage
```bash
npm install
k6 run tests/BPBulk.js
k6 run tests/retailerBulk.js
```
Ensure `src/config.local.js` exists before running.

## Notes
- `config.local.js` is ignored in Git to keep credentials safe.