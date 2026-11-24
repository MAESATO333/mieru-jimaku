// src/app.src.html にライブラリ(PeerJS, qrcode-generator)を埋め込み、../index.html を作る
// 使い方: cd src && npm i && node build.js
const fs=require('fs'), path=require('path');
let src=fs.readFileSync(path.join(__dirname,'app.src.html'),'utf8');
const pj=fs.readFileSync(require.resolve('peerjs/dist/peerjs.min.js'),'utf8').replace(/\/\/# sourceMappingURL=.*$/m,'');
const qr=fs.readFileSync(require.resolve('qrcode-generator/qrcode.js'),'utf8');
for(const [n,s] of [['peerjs',pj],['qrcode',qr]]) if(/<\/script/i.test(s)) throw new Error(n+' contains </script');
src=src.replace('/*__PEERJS__*/',()=>pj).replace('/*__QRCODE__*/',()=>qr);
fs.writeFileSync(path.join(__dirname,'..','index.html'),src);
console.log('index.html', src.length, 'bytes');
