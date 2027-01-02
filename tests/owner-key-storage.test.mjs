import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

test("homepage clears legacy owner key storage and never persists the key", async () => {
 const response=await worker.fetch(new Request("https://zmili.irahal.online/app"),{},{}),html=await response.text();
 assert.equal(response.status,200);
 assert.match(html,/localStorage\.removeItem\("zk"\)/);
 assert.doesNotMatch(html,/localStorage\.getItem\("zk"\)/);
 assert.doesNotMatch(html,/save\("zk"/);
 assert.match(html,/x-api-key/);
 assert.match(html,/لهذه الجلسة فقط/);
});
