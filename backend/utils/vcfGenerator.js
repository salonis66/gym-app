// utils/vcfGenerator.js

function generateVCF({
  businessName,
  description,
  phone,
  email,
  address,
  website
}) {

  return `BEGIN:VCARD
VERSION:3.0
FN:${businessName || ""}
ORG:${businessName || ""}

TEL;TYPE=CELL:${phone || ""}
EMAIL:${email || ""}
ADR:${address || ""}

URL:${website || ""}

END:VCARD`;

}

module.exports = {
  generateVCF,
};