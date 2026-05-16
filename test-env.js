require('dotenv').config({ path: '.env.local' });
const key = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
console.log("Raw key start:", key.substring(0, 30));
console.log("Includes literal '\\n':", key.includes('\\n'));
console.log("Includes actual newline:", key.includes('\n'));
const processed = key.replace(/\\n/g, "\n");
console.log("Processed includes literal '\\n':", processed.includes('\\n'));
console.log("Processed includes actual newline:", processed.includes('\n'));
