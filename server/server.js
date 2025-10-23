// Compatibility entrypoint for users who run `node server.js` (CommonJS)
// This file dynamically imports the ESM `index.js` so both `node index.js`
// and `node server.js` work in different environments.
(async () => {
  try {
    await import('./index.js');
  } catch (err) {
    // In case of an error, log with a helpful message
    console.error('Failed to start server via server.js:', err);
    process.exit(1);
  }
})();
