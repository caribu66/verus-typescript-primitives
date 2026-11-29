import { Buffer } from 'buffer';
import { decodeBase64Url, encodeBase64Url } from '../../utils/base64url';

test.each([
  ['', ''],
  ['66', 'Zg'],
  ['666f', 'Zm8'],
  ['666f6f', 'Zm9v'],
  ['fbffef', '-__v'],
  // Payload of the verus://1/ deeplink from the GenericRequest "face" fixture.
  [
    '0100661af5b8015c64d39ab44c60ead8317f9f5a9b6c4c0102face',
    'AQBmGvW4AVxk05q0TGDq2DF_n1qbbEwBAvrO',
  ],
])('encodes and decodes hex %j', (hex, encoded) => {
  expect(encodeBase64Url(Buffer.from(hex, 'hex'))).toBe(encoded);
  expect(decodeBase64Url(encoded).toString('hex')).toBe(hex);
});

test.each([
  ['Zg==', '66'],
  ['Zg=', '66'],
  ['Zm8=', '666f'],
  ['+//v', 'fbffef'],
  ['éAAAA', '0000'],
])('decodes %j with the wallet codec padding rules', (encoded, hex) => {
  expect(decodeBase64Url(encoded).toString('hex')).toBe(hex);
});
