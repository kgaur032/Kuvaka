const fs = require('fs');
const parse = require('csv-parse');

function parseCsvFile(path) {
  return new Promise((resolve, reject) => {
    const records = [];
    fs.createReadStream(path)
      .pipe(parse({
        columns: true,
        skip_empty_lines: true,
        trim: true
      }))
      .on('data', (row) => records.push(row))
      .on('end', () => resolve(records))
      .on('error', (err) => reject(err));
  });
}

module.exports = { parseCsvFile };
