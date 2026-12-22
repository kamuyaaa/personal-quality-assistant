// Example business function. Read one JSON value and return one JSON result.
let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', () => {
  const value = JSON.parse(input);
  const valid = Number.isInteger(value) && value >= 0 && value <= 100;
  process.stdout.write(JSON.stringify({ valid }));
});
