/* Online account service (Google Apps Script web app, owned by Techmin).
   api: the service address. pub: the PUBLIC key (base64 of the SPKI DER) that matches the service's private signing key.
   The public key is meant to be public; it only lets the tool check what the service has signed. See backend/SETUP.md. */
window.EPCFG = {
  api: "https://script.google.com/macros/s/AKfycbzzCppbKy8WM9_qZWwFoFUHymF0MpqltPJKSbcEAjFwpMp4Gb9zFz0YM5WxgxmPjOrIIg/exec",
  pub: "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEArthrvPu5xnLmrzC5qq/GYKNJDN9oLQB4gQARxNSJkClRGKjVkGEyG6gl/2AOvgyqDh+BEMaHVqkuniNiw84p67LOT0KyDtfTBM9i3hvk3Muqw4G0VmHmo4vvKLHBsnkV277nv8QyLl1gb3BcS7RWKEHpNxkzpOgEItG5EK5LaXfP0c40xn6Nu66C4vuddKb/tqBcJuUPuTeTHn8J+seZ1yREydI4E/4vTnViOJis8zouxSvrg4/zq1OSrFYoiSwt/iwKMNw10g9V352YG/NQIMq/lVACQkINYDKnsVvneFgmOd4h3QTpO2B/GaeAY/8hPYJLGRQUJiYtx18jeQD6pwIDAQAB",
  product: "EPFO_MEMBER_GENERATOR", base: 149, gstPercent: 18
};
