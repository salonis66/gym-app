const QRCode = require("qrcode");

async function generateQRCode(url) {
  return await QRCode.toBuffer(url);
}

module.exports = {
  generateQRCode,
};