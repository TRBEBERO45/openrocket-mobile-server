const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

const PORT = process.env.PORT || 3000;
const JAR_PATH = process.env.OPENROCKET_JAR || path.join(__dirname, 'OpenRocket.jar');

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (req.method === 'POST' && req.url === '/api/openrocket/render') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { orkXml } = JSON.parse(body || '{}');
        if (!orkXml) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ ok: false, error: 'orkXml eksik' }));
        }

        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'or-'));
        const orkFile = path.join(tmpDir, 'rocket.ork');
        const outPng = path.join(tmpDir, 'rocket.png');
        fs.writeFileSync(orkFile, orkXml, 'utf8');

        execFile(
          'java',
          ['-Djava.awt.headless=true', '-jar', JAR_PATH, '-i', orkFile, '-o', outPng],
          { timeout: 25000 },
          (err, stdout, stderr) => {
            if (err) {
              res.writeHead(500, { 'Content-Type': 'application/json' });
              return res.end(JSON.stringify({
                ok: false,
                error: err.message,
                stderr
              }));
            }

            const imgBase64 = fs.existsSync(outPng)
              ? fs.readFileSync(outPng).toString('base64')
              : null;

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
              ok: true,
              imageBase64,
              stdout
            }));
          }
        );
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: false, error: 'Bulunamadi' }));
});

server.listen(PORT, () => {
  console.log(`OpenRocket sunucu dinliyor: http://localhost:${PORT}`);
});