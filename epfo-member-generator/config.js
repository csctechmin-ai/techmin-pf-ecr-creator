/* Online account service (Google Apps Script web app). Leave api empty until the service is deployed:
   with an empty address the tool works as before and Generate EPFO TXT is not locked. See backend/SETUP.md. */
/* pub: the PUBLIC key (base64 of the SPKI DER) that matches the service's SIGN_PRIVATE_KEY. Without it the paid feature stays locked. */
window.EPCFG = { api: "", pub: "", product: "EPFO_MEMBER_GENERATOR", base: 149, gstPercent: 18 };
