// API tests against a throwaway in-memory MongoDB: npm test
const test = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.JWT_SECRET = "test-secret-that-is-long-enough-1234567890";
const app = require("../server");

let db, server, base;

async function call(method, path, { body, cookie } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(cookie && { cookie }) },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null, cookie: res.headers.get("set-cookie")?.split(";")[0] };
}

async function signup(name) {
  const res = await call("POST", "/auth/signup", { body: { name, email: `${name}@test.io`, password: "password123" } });
  assert.strictEqual(res.status, 201);
  return { id: res.body._id, cookie: res.cookie };
}

async function follow(from, to) {
  await call("POST", `/profile/${to.id}/follow`, { cookie: from.cookie });
  const { body } = await call("GET", "/follow/requests", { cookie: to.cookie });
  await call("POST", `/follow/requests/${body.data[0]._id}/accept`, { cookie: to.cookie });
}

let asha, ravi;

test.before(async () => {
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api`;
  asha = await signup("asha");
  ravi = await signup("ravi");
});

test.after(async () => {
  server.close();
  await mongoose.disconnect();
  await db.stop();
});

test("protected routes need a session", async () => {
  assert.strictEqual((await call("GET", "/profile")).status, 401);
  assert.strictEqual((await call("GET", "/profile", { cookie: "ingames_token=forged" })).status, 401);
});

test("wrong password is refused and the hash is never returned", async () => {
  const bad = await call("POST", "/auth/login", { body: { email: "asha@test.io", password: "nope-nope" } });
  assert.strictEqual(bad.status, 401);
  const me = await call("GET", "/profile", { cookie: asha.cookie });
  assert.strictEqual(me.body.passwordHash, undefined);
});

test("chat opens only after both follow each other", async () => {
  const start = () => call("POST", "/chats/start", { cookie: asha.cookie, body: { userId: ravi.id } });
  assert.strictEqual((await start()).status, 403);
  await follow(asha, ravi);
  assert.strictEqual((await start()).status, 403);
  await follow(ravi, asha);
  assert.strictEqual((await start()).status, 201);
});

test("blocking removes the bond", async () => {
  await call("POST", `/profile/${ravi.id}/block`, { cookie: asha.cookie });
  const { body } = await call("GET", "/bonds", { cookie: asha.cookie });
  assert.strictEqual(body.data.length, 0);
});

test("blank posts are refused and only our own image URLs are kept", async () => {
  const blank = await call("POST", "/posts", { cookie: asha.cookie, body: { content: "  " } });
  assert.strictEqual(blank.status, 400);
  const post = await call("POST", "/posts", { cookie: asha.cookie, body: { content: "gg", images: ["javascript:x"] } });
  assert.strictEqual(post.status, 201);
  assert.deepStrictEqual(post.body.images, []);
});

test("only the author can edit a post", async () => {
  const post = await call("POST", "/posts", { cookie: asha.cookie, body: { content: "mine" } });
  const edit = await call("PUT", `/posts/${post.body._id}`, { cookie: ravi.cookie, body: { content: "hacked" } });
  assert.strictEqual(edit.status, 403);
});

test("comments and messages live in their own collections", async () => {
  await call("POST", `/profile/${ravi.id}/block`, { cookie: asha.cookie }); // unblock
  await follow(asha, ravi);
  await follow(ravi, asha);

  const post = await call("POST", "/posts", { cookie: asha.cookie, body: { content: "lobby?" } });
  const comment = await call("POST", `/posts/${post.body._id}/comments`, { cookie: ravi.cookie, body: { content: "in" } });
  assert.strictEqual(comment.status, 201);
  const like = await call("POST", `/posts/${post.body._id}/comments/${comment.body._id}/like`, { cookie: asha.cookie });
  assert.strictEqual(like.body.likeCount, 1);
  const feed = await call("GET", "/posts", { cookie: asha.cookie });
  assert.strictEqual(feed.body.data.find((p) => p._id === post.body._id).commentCount, 1);

  const chat = await call("POST", "/chats/start", { cookie: asha.cookie, body: { userId: ravi.id } });
  await call("POST", `/chats/${chat.body._id}/messages`, { cookie: asha.cookie, body: { content: "hey" } });
  const open = await call("GET", `/chats/${chat.body._id}`, { cookie: ravi.cookie });
  assert.strictEqual(open.body.messages[0].content, "hey");
  const list = await call("GET", "/chats", { cookie: ravi.cookie });
  assert.strictEqual(list.body[0].lastMessage.content, "hey");

  await call("POST", `/chats/${chat.body._id}/clear`, { cookie: ravi.cookie });
  const cleared = await call("GET", `/chats/${chat.body._id}`, { cookie: ravi.cookie });
  assert.strictEqual(cleared.body.messages.length, 0);

  await call("DELETE", `/posts/${post.body._id}`, { cookie: asha.cookie });
  assert.strictEqual(await mongoose.connection.collection("comments").countDocuments(), 0);
});

test("the migration moves embedded data once", async () => {
  const { migrate } = require("../migrate-split");
  const id = () => new mongoose.Types.ObjectId();
  await mongoose.connection.collection("posts").insertOne({
    author: id(), content: "old", comments: [{ _id: id(), author: id(), content: "old comment" }],
  });
  assert.strictEqual((await migrate()).comments, 1);
  assert.strictEqual((await migrate()).comments, 0);
  assert.strictEqual(await mongoose.connection.collection("comments").countDocuments({ content: "old comment" }), 1);
});

test("videos are checked by content and can be posted", async () => {
  const upload = async (bytes) => {
    const form = new FormData();
    form.append("video", new Blob([bytes], { type: "video/mp4" }), "clip.mp4");
    const res = await fetch(`${base}/uploads/video`, { method: "POST", headers: { cookie: asha.cookie }, body: form });
    return { status: res.status, body: await res.json() };
  };
  assert.strictEqual((await upload("<script></script>")).status, 400);
  const ok = await upload(new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112, 105, 115, 111, 109]));
  assert.strictEqual(ok.status, 201);
  const post = await call("POST", "/posts", { cookie: asha.cookie, body: { content: "", images: [ok.body.url] } });
  assert.deepStrictEqual(post.body.images, [ok.body.url]);
  require("fs").unlinkSync(require("path").join(__dirname, "..", ok.body.url));
});
