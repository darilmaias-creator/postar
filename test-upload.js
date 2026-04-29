const fs = require('fs');
fetch('https://tmpfiles.org/api/v1/upload', {
  method: 'POST',
  body: (() => {
    const fd = new FormData();
    fd.append('file', new Blob(['test']));
    return fd;
  })()
}).then(r=>r.text()).then(console.log).catch(console.error);
