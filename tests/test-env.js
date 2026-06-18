const { loadEnvConfig } = require('@next/env');
loadEnvConfig(process.cwd());
console.log(process.env.FIREBASE_ADMIN_PRIVATE_KEY.includes('\\n') ? 'Contains literal \\n' : 'Contains actual newline');
