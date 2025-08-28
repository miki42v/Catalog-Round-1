const fs = require('fs');

function parseBigInt(valStr, base) {
    let result = 0n;
    const bigBase = BigInt(base);
    for (const char of valStr) {
        result = result * bigBase + BigInt(parseInt(char, 36));
    }
    return result;
}

function findSecret(filePath) {
    const data = JSON.parse(fs.readFileSync(filePath));
    const k = data.keys.k;

    const points = Object.keys(data)
        .filter(key => key !== 'keys')
        .map(key => ({
            x: BigInt(key),
            y: parseBigInt(data[key].value, parseInt(data[key].base))
        }))
        .slice(0, k);

    let secret = 0n;
    for (let j = 0; j < k; j++) {
        let num = 1n;
        let den = 1n;

        for (let i = 0; i < k; i++) {
            if (i === j) continue;
            num *= -points[i].x;
            den *= (points[j].x - points[i].x);
        }
        secret += (points[j].y * num) / den;
    }
    
    console.log(secret.toString());
}

const file = process.argv[2];
if (!file) {
    console.log("Usage: node solve.js <path_to_file.json>");
    process.exit(1);
}

try {
    findSecret(file);
} catch (error) {
    console.error(`An error occurred: ${error.message}`);
}