import bufferutils from '../../utils/bufferutils';

test('BufferReader decodes a byte view at its original offset without copying it', () => {
  const bytes = Uint8Array.of(0xff, 0xfd, 0x00, 0x01, 0xff);
  const reader = new bufferutils.BufferReader(bytes.subarray(1, 4));
  bytes[2] = 0x02;
  expect(reader.readCompactSize()).toBe(258);
  expect(reader.buffer.length).toBe(3);
});
