const { spawnSync } = require('child_process');
const path = require('path');

const nodeMajor = parseInt(process.versions.node.split('.')[0], 10);
const env = { ...process.env };

if (nodeMajor >= 17) {
  const shimPath = path.resolve(__dirname, 'node24-shim.js').replace(/\\/g, '/');
  const extraOpts = `--openssl-legacy-provider -r "${shimPath}"`;
  env.NODE_OPTIONS = env.NODE_OPTIONS ? `${env.NODE_OPTIONS} ${extraOpts}` : extraOpts;
}

const ngCli = require.resolve('@angular/cli/bin/ng');
const result = spawnSync(process.execPath, [ngCli, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env
});

process.exit(result.status === null ? 1 : result.status);
