"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeBase64Url = encodeBase64Url;
exports.decodeBase64Url = decodeBase64Url;
const buffer_1 = require("buffer");
function encodeBase64Url(bytes) {
    return bytes.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}
function decodeBase64Url(encoded) {
    const remainder = encoded.length % 4;
    if (remainder) {
        // The wallet codec pads at the JS string length in a UTF-8 byte buffer.
        const padded = buffer_1.Buffer.alloc(encoded.length + 4 - remainder);
        padded.write(encoded);
        padded.fill('=', encoded.length);
        encoded = padded.toString();
    }
    return buffer_1.Buffer.from(encoded.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}
