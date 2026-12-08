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
const XML_START_ELEMENT = 0x0102;
const UTF8_FLAG = 0x100;
// Res_value dataType values that carry a plain integer.
const TYPE_INT_DEC = 0x10;
const TYPE_INT_HEX = 0x11;
const TYPE_STRING = 0x03;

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
  // The file header (type 0x0003, 8 bytes normally) is followed by the pool
  // chunk. Every offset below is relative to that chunk, not to the file —
  // mixing the two is how this reader previously got counts from the header.
  const fileHeaderSize = axml.readUInt16LE(2);
  const poolStart = fileHeaderSize;
  const type = axml.readUInt16LE(poolStart);
  if (type !== STRING_POOL_TYPE) throw new Error("AndroidManifest string pool missing");
  // Chunk header: type(2) headerSize(2) size(4), then stringCount, styleCount,
  // flags, stringsStart, stylesStart.
  const stringCount = axml.readUInt32LE(poolStart + 8);
  const flags = axml.readUInt32LE(poolStart + 16);
  const stringsStart = axml.readUInt32LE(poolStart + 20);
  const pool = poolStart + stringsStart;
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
 * Read `android:versionCode` from the APK's binary AndroidManifest.xml.
 *
 * The string pool alone cannot answer this: versionCode is an integer
 * attribute stored in the element's typed value, not a string. So this walks
 * the AXML chunks to the `<manifest>` start tag and reads the attribute.
 * Returns undefined when the attribute cannot be found.
 */
export function readManifestVersionCode(apkPath) {
  const zip = readFileSync(apkPath);
  const axml = readZipEntry(zip, "AndroidManifest.xml");
  const strings = readAxmStringPool(axml);

  // File header is 8 bytes (type, headerSize, size); chunks follow.
  let offset = axml.readUInt16LE(2);
  while (offset + 8 <= axml.length) {
    const type = axml.readUInt16LE(offset);
    const chunkSize = axml.readUInt32LE(offset + 4);
    if (chunkSize < 8 || offset + chunkSize > axml.length) break;

    if (type === XML_START_ELEMENT) {
      // ResXMLTree_node header (16 bytes) then ResXMLTree_attrExt:
      // ns(4) name(4) attributeStart(2) attributeSize(2) attributeCount(2) ...
      const nameIndex = axml.readUInt32LE(offset + 20);
      if (strings[nameIndex] === "manifest") {
        const attributeStart = axml.readUInt16LE(offset + 24);
        const attributeSize = axml.readUInt16LE(offset + 26);
        const attributeCount = axml.readUInt16LE(offset + 28);
        // attributeStart is relative to the end of the 16-byte node header.
        let attribute = offset + 16 + attributeStart;

        for (let i = 0; i < attributeCount; i += 1) {
          if (attribute + 20 > axml.length) break;
          const attrName = strings[axml.readUInt32LE(attribute + 4)];
          if (attrName === "versionCode") {
            const rawIndex = axml.readUInt32LE(attribute + 8);
            const dataType = axml[attribute + 15];
            if (dataType === TYPE_INT_DEC || dataType === TYPE_INT_HEX) {
              return axml.readUInt32LE(attribute + 16);
            }
            if (dataType === TYPE_STRING && typeof strings[rawIndex] === "string") {
              const parsed = Number.parseInt(strings[rawIndex], 10);
              return Number.isFinite(parsed) ? parsed : undefined;
            }
            return undefined;
          }
          attribute += attributeSize || 20;
        }
      }
    }

    offset += chunkSize;
  }
  return undefined;
}

/**
 * Throw unless the APK's manifest names this package and version and is not
 * the original all-in-one app. Returns the matched strings on success.
 *
 * `versionCode` is optional but checked when supplied: the release manifest
 * publishes app.json's versionCode, so an APK whose own versionCode differs
 * would leave every installed device convinced it is already up to date.
 */
export function verifyApkIdentity(apkPath, { packageName, versionName, versionCode }) {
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
  if (typeof versionCode === "number" && Number.isFinite(versionCode)) {
    const apkCode = readManifestVersionCode(apkPath);
    if (apkCode === undefined) {
      // Never block a release on an unreadable attribute, but say so: a silent
      // skip here is how a wrong versionCode would reach the bucket unnoticed.
      console.warn(
        "APK versionCode could not be read from the manifest; skipping that check " +
          `(app.json says ${versionCode}).`,
      );
    } else if (apkCode !== versionCode) {
      throw new Error(
        `APK build mismatch: app.json says versionCode ${versionCode}, but the APK's own ` +
          `versionCode is ${apkCode}. Publishing it would leave installed devices on ` +
          `${apkCode} thinking they are up to date, and the release manifest would claim ${versionCode}.`,
      );
    }
  }
  return strings;
}
