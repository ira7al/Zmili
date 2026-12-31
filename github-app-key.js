function decodePemBody(body) {
  const compact = String(body || "").replace(/\s/g, "");
  if (!compact || !/^[A-Za-z0-9+/]*={0,2}$/.test(compact)) {
    throw new Error("github_app_private_key_format_invalid");
  }
  const padded = compact.padEnd(Math.ceil(compact.length / 4) * 4, "=");
  try {
    const binary = atob(padded);
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch {
    throw new Error("github_app_private_key_format_invalid");
  }
}

function derLength(length) {
  if (length < 128) return Uint8Array.of(length);
  const bytes = [];
  let remaining = length;
  while (remaining > 0) {
    bytes.unshift(remaining & 255);
    remaining >>>= 8;
  }
  return Uint8Array.of(0x80 | bytes.length, ...bytes);
}

function derSequence(tag, value) {
  const length = derLength(value.length);
  const result = new Uint8Array(1 + length.length + value.length);
  result[0] = tag;
  result.set(length, 1);
  result.set(value, 1 + length.length);
  return result;
}

function wrapPkcs1AsPkcs8(pkcs1) {
  const algorithmIdentifier = Uint8Array.of(
    0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48,
    0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00
  );
  const privateKeyOctets = derSequence(0x04, pkcs1);
  const version = Uint8Array.of(0x02, 0x01, 0x00);
  const body = new Uint8Array(version.length + algorithmIdentifier.length + privateKeyOctets.length);
  body.set(version);
  body.set(algorithmIdentifier, version.length);
  body.set(privateKeyOctets, version.length + algorithmIdentifier.length);
  return derSequence(0x30, body);
}

async function importPkcs8Der(der, cryptoImpl) {
  try {
    return await cryptoImpl.subtle.importKey(
      "pkcs8",
      der,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["sign"]
    );
  } catch {
    throw new Error("github_app_private_key_invalid");
  }
}

export async function importGitHubAppPrivateKey(value, cryptoImpl = globalThis.crypto) {
  if (typeof value !== "string" || !value.trim() || !cryptoImpl?.subtle) {
    throw new Error("github_app_private_key_missing_or_invalid");
  }

  let pem = value.trim();
  if (pem.length >= 2 && pem.startsWith('"') && pem.endsWith('"')) {
    try {
      const decoded = JSON.parse(pem);
      pem = typeof decoded === "string" ? decoded : pem.slice(1, -1);
    } catch {
      pem = pem.slice(1, -1);
    }
  }
  // GitHub secrets are sometimes pasted with literal escaped newlines instead of line breaks.
  pem = pem
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\n")
    .replace(/\r\n?/g, "\n")
    .trim();

  const header = /^-----BEGIN (RSA )?PRIVATE KEY-----/.exec(pem);
  if (!header) {
    // Some secret stores keep the DER bytes as a single base64 value rather than PEM.
    const rawDer = decodePemBody(pem);
    try {
      const decodedText = new TextDecoder("utf-8", { fatal: true }).decode(rawDer).trim();
      if (
        decodedText.startsWith("-----BEGIN ") ||
        (decodedText.startsWith('"') && decodedText.endsWith('"'))
      ) {
        return await importGitHubAppPrivateKey(decodedText, cryptoImpl);
      }
    } catch {
      // Binary DER is expected here; continue with the DER import attempts.
    }
    try {
      return await importPkcs8Der(rawDer, cryptoImpl);
    } catch {
      try {
        return await importPkcs8Der(wrapPkcs1AsPkcs8(rawDer), cryptoImpl);
      } catch {
        throw new Error("github_app_private_key_invalid");
      }
    }
  }

  const isPkcs1 = header[1] === "RSA ";
  const footer = isPkcs1 ? "-----END RSA PRIVATE KEY-----" : "-----END PRIVATE KEY-----";
  const footerIndex = pem.lastIndexOf(footer);
  if (footerIndex <= header[0].length) throw new Error("github_app_private_key_format_invalid");

  const trailing = pem.slice(footerIndex + footer.length).trim();
  if (trailing) throw new Error("github_app_private_key_format_invalid");

  const der = decodePemBody(pem.slice(header[0].length, footerIndex));
  const pkcs8 = isPkcs1 ? wrapPkcs1AsPkcs8(der) : der;
  return importPkcs8Der(pkcs8, cryptoImpl);
}
