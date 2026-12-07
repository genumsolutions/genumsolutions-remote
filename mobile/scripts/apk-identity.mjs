// =====================================================================
// apk-identity.mjs — verify an APK really is THIS app before publishing.
//
// 2026-12-07 incident: `genum-solutions-remote-5.1.0.apk` in the public
// bucket was actually the ORIGINAL `com.genumsolutions.app` build (v5.0.1).
// Android therefore treated it as an update of the original app, kept the
// original icon, and refused to install it as a separate app. `upload-release`
// trusted app.json and never looked inside the file it was uploading.
//
// This module reads `AndroidManifest.xml` straight out of the APK (a ZIP) and
// parses its binary XML string pool, so the guard works on CI and on a plain
// Node install without the Android SDK.
// =====================================================================
import { readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

const EOCD_SIG = 0x06054b50;
const CENTRAL_SIG = 0x02014b50;
const LOCAL_SIG = 0x04034b50;
const STRING_POOL_TYPE = 0x0001;
const UTF8_FLAG = 0x100;

/** Locate the end-of-central-directory record (last 66 KiB are enough). */
function findEocd(buf) {
  const start = Math.max(0, buf.length - 66 * 1024);
  for (let i = buf.length - 22; i >= start; i -= 1) {
    if (buf.readUInt32LE(i) === EOCD_SIG) return i;
  }
  return -1;
}

/** Extract one entry from the ZIP central directory by exact name. */
function readZipEntry(buf, wantedName) {
  const eocd = findEocd(buf);
  if (eocd < 0) throw new Error("Not a ZIP/APK: end-of-central-directory not found");

  const entryCount = buf.readUInt16LE(eocd + 10);
  let pointer = buf.readUInt32LE(eocd + 16);

  for (let i = 0; i < entryCount; i += 1) {
    if (pointer + 46 > buf.length || buf.readUInt32LE(pointer) !== CENTRAL_SIG) break;
    const method = buf.readUInt16LE(pointer + 10);
    const compressedSize = buf.readUInt32LE(pointer + 20);
    const nameLength = buf.readUInt16LE(pointer + 28);
    const extraLength = buf.readUInt16LE(pointer + 30);
    const commentLength = buf.readUInt16LE(pointer + 32);
    const localOffset = buf.readUInt32LE(pointer + 42);
    const name = buf.toString("utf8", pointer + 46, pointer + 46 + nameLength);

    if (name === wantedName) {
      if (buf.readUInt32LE(localOffset) !== LOCAL_SIG) {
        throw new Error(`Bad local header for ${wantedName}`);
      }
      const localNameLength = buf.readUInt16LE(localOffset + 26);
      const localExtraLength = buf.readUInt16LE(localOffset + 28);
      const dataStart = localOffset + 30 + localNameLength + localExtraLength;
      const raw = buf.subarray(dataStart, dataStart + compressedSize);
      if (method === 0) return raw;
      if (method === 8) return inflateRawSync(raw);
      throw new Error(`Unsupported ZIP compression method ${method} for ${wantedName}`);
    }

    pointer += 46 + nameLength + extraLength + commentLength;
  }
  throw new Error(`${wantedName} not found in APK`);
}

/** Decode the AXML string pool (the only part we need for identity checks). */
function readAxmStringPool(axml) {
  const type = axml.readUInt16LE(8);
  if (type !== STRING_POOL_TYPE) throw new Error("AndroidManifest string pool missing");
  // Chunk header: type(2) headerSize(2) size(4), then stringCount, styleCount,
  // flags, stringsStart, stylesStart — all relative to the chunk start (0).
  const stringCount = axml.readUInt32LE(8);
  const flags = axml.readUInt32LE(16);
  const stringsStart = axml.readUInt32LE(20);
  const pool = 8 + stringsStart;
  const utf8 = (flags & UTF8_FLAG) !== 0;

  const strings = [];
  let offset = pool;
  for (let i = 0; i < stringCount; i += 1) {
    try {
      if (utf8) {
        // UTF-16 length (unused) then UTF-8 byte length; each is 1 or 2 bytes.
        let length = axml[offset];
        offset += 1;
        if (length & 0x80) {
          length = ((length & 0x7f) << 8) | axml[offset];
          offset += 1;
        } else {
          // fall through
        }
        let byteLength = axml[offset];
        offset += 1;
        if (byteLength & 0x80) {
          byteLength = ((byteLength & 0x7f) << 8) | axml[offset];
          offset += 1;
        }
        strings.push(axml.toString("utf8", offset, offset + byteLength));
        offset += byteLength + 1; // trailing NUL
      } else {
        let length = axml.readUInt16LE(offset);
        offset += 2;
        if (length & 0x8000) {
          length = ((length & 0x7fff) << 16) | axml.readUInt16LE(offset);
          offset += 2;
        }
        strings.push(axml.toString("utf16le", offset, offset + length * 2));
        offset += length * 2 + 2; // trailing NUL
      }
    } catch {
      break; // a truncated/odd pool still yields the strings read so far
    }
  }
  return strings;
}

/** All strings in the APK's AndroidManifest.xml. */
export function readManifestStrings(apkPath) {
  const zip = readFileSync(apkPath);
  return readAxmStringPool(readZipEntry(zip, "AndroidManifest.xml"));
}

/**
 * Throw unless the APK's manifest names this package and version and is not
 * the original all-in-one app. Returns the matched strings on success.
 */
export function verifyApkIdentity(apkPath, { packageName, versionName }) {
  if (!packageName) throw new Error("app.json is missing expo.android.package");
  if (!versionName) throw new Error("app.json is missing expo.version");

  const strings = readManifestStrings(apkPath);
  const hasPackage = strings.includes(packageName);
  const hasVersion = strings.includes(versionName);
  const legacyPackage = "com.genumsolutions.app";
  const isLegacy =
    packageName !== legacyPackage &&
    strings.some((s) => s === legacyPackage || s.startsWith(`${legacyPackage}.`));

  if (!hasPackage || isLegacy) {
    throw new Error(
      `APK identity mismatch: expected package "${packageName}" but the APK manifest ` +
        (isLegacy ? `is the original "${legacyPackage}" app.` : "does not contain that package.") +
        `\nRefusing to publish an APK that would install as a different app.`,
    );
  }
  if (!hasVersion) {
    throw new Error(
      `APK version mismatch: app.json says ${versionName}, but that versionName is not in the APK manifest.`,
    );
  }
  return strings;
}
