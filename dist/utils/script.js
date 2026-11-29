"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isOPInt = isOPInt;
exports.isPushOnlyChunk = isPushOnlyChunk;
exports.isPushOnly = isPushOnly;
exports.asMinimalOP = asMinimalOP;
exports.compile = compile;
exports.decompile = decompile;
exports.toASM = toASM;
exports.fromASM = fromASM;
exports.isCanonicalPubKey = isCanonicalPubKey;
exports.isDefinedHashType = isDefinedHashType;
const buffer_1 = require("buffer");
const pushdata = require("./pushdata");
const ops_1 = require("./ops");
const reverseops_1 = require("./reverseops");
const string_1 = require("./string");
const OP_INT_BASE = ops_1.OPS.OP_RESERVED; // OP_1 - 1
function isOPInt(value) {
    return ((value === ops_1.OPS.OP_0) ||
        (value >= ops_1.OPS.OP_1 && value <= ops_1.OPS.OP_16) ||
        (value === ops_1.OPS.OP_1NEGATE));
}
function isPushOnlyChunk(value) {
    return buffer_1.Buffer.isBuffer(value) || isOPInt(value);
}
function isPushOnly(value) {
    return value.every(isPushOnlyChunk);
}
function asMinimalOP(buffer) {
    if (buffer.length === 0)
        return ops_1.OPS.OP_0;
    if (buffer.length !== 1)
        return;
    if (buffer[0] >= 1 && buffer[0] <= 16)
        return OP_INT_BASE + buffer[0];
    if (buffer[0] === 0x81)
        return ops_1.OPS.OP_1NEGATE;
}
function compile(chunks) {
    if (buffer_1.Buffer.isBuffer(chunks))
        return chunks;
    const bufferSize = chunks.reduce(function (accum, chunk) {
        if (buffer_1.Buffer.isBuffer(chunk)) {
            // adhere to BIP62.3, minimal push policy
            if (chunk.length === 1 && asMinimalOP(chunk) !== undefined) {
                return accum + 1;
            }
            return accum + pushdata.encodingLength(chunk.length) + chunk.length;
        }
        else {
            // opcode
            return accum + 1;
        }
    }, 0.0);
    var buffer = buffer_1.Buffer.alloc(bufferSize);
    var offset = 0;
    chunks.forEach(function (chunk) {
        // data chunk
        if (buffer_1.Buffer.isBuffer(chunk)) {
            // adhere to BIP62.3, minimal push policy
            var opcode = asMinimalOP(chunk);
            if (opcode !== undefined) {
                buffer.writeUInt8(opcode, offset);
                offset += 1;
                return;
            }
            offset += pushdata.encode(buffer, chunk.length, offset);
            chunk.copy(buffer, offset);
            offset += chunk.length;
            // opcode
        }
        else {
            buffer.writeUInt8(chunk, offset);
            offset += 1;
        }
    });
    if (offset !== buffer.length)
        throw new Error('Could not decode chunks');
    return buffer;
}
function decompile(buffer) {
    if (Array.isArray(buffer))
        return buffer;
    var chunks = [];
    var i = 0;
    while (i < buffer.length) {
        var opcode = buffer[i];
        // data chunk
        if ((opcode > ops_1.OPS.OP_0) && (opcode <= ops_1.OPS.OP_PUSHDATA4)) {
            var d = pushdata.decode(buffer, i);
            // did reading a pushDataInt fail? empty script
            if (d === null)
                return [];
            i += d.size;
            // attempt to read too much data? empty script
            if (i + d.number > buffer.length)
                return [];
            var data = buffer_1.Buffer.from(buffer.subarray(i, i + d.number));
            i += d.number;
            // decompile minimally
            var op = asMinimalOP(data);
            if (op !== undefined) {
                chunks.push(op);
            }
            else {
                chunks.push(data);
            }
        }
        else {
            chunks.push(opcode);
            i += 1;
        }
    }
    return chunks;
}
function toASM(chunks) {
    if (buffer_1.Buffer.isBuffer(chunks)) {
        chunks = decompile(chunks);
    }
    return chunks.map(function (chunk) {
        // data?
        if (buffer_1.Buffer.isBuffer(chunk)) {
            var op = asMinimalOP(chunk);
            if (op === undefined)
                return chunk.toString('hex');
            chunk = op;
        }
        // opcode!
        return reverseops_1.default[chunk];
    }).join(' ');
}
function fromASM(asm) {
    return compile(asm.split(' ').map(function (chunkStr) {
        // opcode?
        if (ops_1.OPS[chunkStr] !== undefined)
            return ops_1.OPS[chunkStr];
        if (!(0, string_1.isHexString)(chunkStr))
            throw new Error("Expected hex in fromASM");
        // data!
        return buffer_1.Buffer.from(chunkStr, 'hex');
    }));
}
function isCanonicalPubKey(buffer) {
    if (!buffer_1.Buffer.isBuffer(buffer))
        return false;
    if (buffer.length < 33)
        return false;
    switch (buffer[0]) {
        case 0x02:
        case 0x03:
            return buffer.length === 33;
        case 0x04:
            return buffer.length === 65;
    }
    return false;
}
function isDefinedHashType(hashType) {
    var hashTypeMod = hashType & ~0xc0;
    return hashTypeMod > 0x00 && hashTypeMod < 0x04;
}
