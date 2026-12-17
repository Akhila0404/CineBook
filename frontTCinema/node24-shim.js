// Compatibility shim for Angular 7 / webpack-dev-server on Node.js 24+,
// where process.binding('http_parser') was removed.
const origBinding = process.binding;
process.binding = function (name) {
  if (name === 'http_parser') {
    try {
      return origBinding.call(process, name);
    } catch (e) {
      const http = require('http');
      function HTTPParser() {}
      HTTPParser.methods = http.METHODS || ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS'];
      HTTPParser.kOnHeaders = 0;
      HTTPParser.kOnHeadersComplete = 1;
      HTTPParser.kOnBody = 2;
      HTTPParser.kOnMessageComplete = 3;
      return {
        HTTPParser,
        methods: HTTPParser.methods
      };
    }
  }
  return origBinding.apply(process, arguments);
};
