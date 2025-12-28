
const net = require("net");

async function findFreePort(start = 3000) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(start, () => {
      server.close(() => resolve(start));
    });
    server.on("error", () => resolve(findFreePort(start + 1)));
  });
}

module.exports = { findFreePort };
