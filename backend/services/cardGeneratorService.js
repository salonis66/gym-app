const fs = require("fs-extra");
const path = require("path");
const Handlebars = require("handlebars");

const {
  uploadFileToGithub,
} = require("./githubService");

const {
  generateQRCode,
} = require("./qrService");

const {
  generateVCF,
} = require("../utils/vcfGenerator");

const slugify = require("../utils/slugify");

/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

/**
 * Sanitise an Instagram value that may be:
 *   - a full URL  → "https://instagram.com/username"
 *   - a @handle   → "@username"
 *   - a bare name → "username"
 *
 * Returns a clean https://instagram.com/<username> URL,
 * or an empty string if input is falsy.
 */
function sanitizeInstagramUrl(value) {

  if (!value) return "";

  const trimmed = value.trim();

  // Already a full URL — return as-is (after basic cleanup)
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  // Strip leading @ if present, then build the canonical URL
  const username = trimmed.replace(/^@/, "").trim();

  if (!username) return "";

  return `https://instagram.com/${username}`;
}

/**
 * Sanitise a WhatsApp value that may be:
 *   - a full wa.me URL  → "https://wa.me/919999999999"
 *   - a phone number    → "919999999999" or "+91 99999 99999"
 *
 * Returns a clean https://wa.me/<digits> URL,
 * or an empty string if input is falsy.
 */
function sanitizeWhatsAppUrl(value) {

  if (!value) return "";

  const trimmed = value.trim();

  // Already a full URL — return as-is
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  // Strip everything except digits
  const digits = trimmed.replace(/\D/g, "");

  if (!digits) return "";

  return `https://wa.me/${digits}`;
}

/**
 * Ensure any full-URL social field is trimmed.
 * Returns the value unchanged if it looks like a URL, empty string otherwise.
 */
function sanitizeUrl(value) {

  if (!value) return "";

  const trimmed = value.trim();

  return trimmed;
}

/*
|--------------------------------------------------------------------------
| SANITISE ALL SOCIAL FIELDS
|--------------------------------------------------------------------------
*/
function sanitizeSocialLinks(social = {}) {

  return {
    // ── WhatsApp ── build whatsappUrl so the template can use it directly
    whatsapp:    social.whatsapp || "",
    whatsappUrl: sanitizeWhatsAppUrl(social.whatsapp),

    // ── Instagram ── fix username → full URL (Task 3)
    instagram: sanitizeInstagramUrl(social.instagram),

    // ── Other platforms ── just trim
    facebook:   sanitizeUrl(social.facebook),
    youtube:    sanitizeUrl(social.youtube),
    linkedin:   sanitizeUrl(social.linkedin),
    telegram:   sanitizeUrl(social.telegram),
    twitter:    sanitizeUrl(social.twitter),
    googleMaps: sanitizeUrl(social.googleMaps),
    website:    sanitizeUrl(social.website),
  };

}

/*
|--------------------------------------------------------------------------
| MAIN GENERATOR
|--------------------------------------------------------------------------
*/
async function generateDigitalCard(user, cardData) {

  const gymFolder = slugify(user);

  /*
    PUBLIC URL — computed FIRST so it can be injected
    into the template as {{cardUrl}} for OG meta tags.
  */
//   const publicUrl =
//     `${process.env.GITHUB_BASE_URL}/${gymFolder}/`;

  const publicUrl =
    `https://www.gymgurus.in/${gymFolder}/`;

  /*
    Inject card URL and sanitised social links into cardData
    before handing it to the template.
  */
  cardData.cardUrl = publicUrl;
  cardData.social  = sanitizeSocialLinks(cardData.social);

  /*
    TEMPLATE
  */
  const templatePath = path.join(
    __dirname,
    "../templates/gym-template.hbs"
  );

  const templateContent =
    await fs.readFile(templatePath, "utf8");

  const template =
    Handlebars.compile(templateContent);

  /*
    GENERATE HTML
  */
  const html = template(cardData);

  /*
    CSS
  */
  const styleCss = await fs.readFile(
    path.join(__dirname, "../templates/style.css"),
    "utf8"
  );

  /*
    JS
  */
  const appJs = await fs.readFile(
    path.join(__dirname, "../templates/app.js"),
    "utf8"
  );

  /*
    UPLOAD HTML
  */
  await uploadFileToGithub({
    filePath: `${gymFolder}/index.html`,
    content:  html,
    message:  "Generate HTML",
  });

  /*
    UPLOAD CSS
  */
  await uploadFileToGithub({
    filePath: `${gymFolder}/style.css`,
    content:  styleCss,
    message:  "Generate CSS",
  });

  /*
    UPLOAD JS
  */
  await uploadFileToGithub({
    filePath: `${gymFolder}/app.js`,
    content:  appJs,
    message:  "Generate JS",
  });

  /*
    QR CODE
  */
  const qrBuffer = await generateQRCode(publicUrl);

  await uploadFileToGithub({
    filePath: `${gymFolder}/qr.png`,
    content:  qrBuffer,
    message:  "Upload QR",
  });

  /*
    CONTACT VCF
  */
  const vcfContent = generateVCF({
    businessName: cardData.businessName,
    description:  cardData.description,
    phone:        `+91${cardData.contact?.phone || ""}`,
    email:        cardData.contact?.email,
    address:      cardData.contact?.address,
    website:      publicUrl,
  });

  await uploadFileToGithub({
    filePath: `${gymFolder}/contact.vcf`,
    content:  vcfContent,
    message:  "Upload VCF",
  });

  return publicUrl;

}

module.exports = {
  generateDigitalCard,
};