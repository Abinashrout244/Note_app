const net = require("net");

const isPrivateIPv4 = (ip) => {
  const parts = ip.split(".").map(Number);

  if (parts.length !== 4 || parts.some((part) => part < 0 || part > 255)) {
    return true;
  }

  const [a, b] = parts;

  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
};

const isBlockedHost = (hostname) => {
  const host = hostname.toLowerCase().replace(/\.$/, "");

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }

  const ipVersion = net.isIP(host);

  if (ipVersion === 4) {
    return isPrivateIPv4(host);
  }

  if (ipVersion === 6) {
    return (
      host === "::" ||
      host === "::1" ||
      /^fe[89ab]/i.test(host) ||
      /^f[cd]/i.test(host) ||
      /^::ffff:/i.test(host)
    );
  }

  return false;
};

const validateOriginalUrl = (value) => {
  try {
    if (!value.trim || typeof value !== "string") {
      return {
        valid: false,
        message: "URL is not valid?",
      };
    }

    const parsedURL = new URL(value.trim());

    if (!["http:", "https:"].includes(parsedURL.protocol)) {
      return {
        valid: false,
        message: "URL shoud only Http or Https protocol!",
      };
    }

    if (parsedURL.username || parsedURL.password) {
      return {
        valid: false,
        message: "URLs containing credentials are not allowed",
      };
    }

    if (isBlockedHost(parsedURL.hostname)) {
      return {
        valid: false,
        message: "Local and private network URLs are not allowed",
      };
    }

    return {
      valid: true,
      url: parsedURL.toString(),
    };
  } catch (e) {
    console.log(e);
  }
};

module.exports = validateOriginalUrl;
