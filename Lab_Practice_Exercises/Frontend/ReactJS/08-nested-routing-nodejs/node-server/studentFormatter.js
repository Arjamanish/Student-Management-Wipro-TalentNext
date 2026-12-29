/**
 * Custom Node.js module demonstrating Buffers and JSON envelope formatting.
 */
export function buildBufferPayload(data) {
  const jsonText = JSON.stringify({
    service: 'StudentHub Node.js HTTP Server',
    count: Array.isArray(data) ? data.length : 1,
    data
  });
  // Demonstrate explicit Node.js Buffer allocation and byteLength
  const buffer = Buffer.from(jsonText, 'utf8');
  return { buffer, byteLength: Buffer.byteLength(buffer) };
}
