// Moves comments and messages stored inside posts and chats into their own
// collections. Run once on existing data: node migrate-split.js (safe to repeat).
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Post = require("./models/Post");
const Comment = require("./models/Comment");
const Conversation = require("./models/Conversation");
const Message = require("./models/Message");

// Works on the raw collections, because the old fields are no longer in the schemas.
async function move(Parent, Child, field, parentKey) {
  let moved = 0;
  for await (const doc of Parent.collection.find({ [field]: { $exists: true } })) {
    const items = doc[field] || [];
    if (items.length) {
      // Upsert by _id, so a run that stopped half way can simply be repeated.
      await Child.collection.bulkWrite(
        items.map((item) => ({
          replaceOne: { filter: { _id: item._id }, replacement: { ...item, [parentKey]: doc._id }, upsert: true },
        }))
      );
    }
    // Only removed once the copies are written.
    await Parent.collection.updateOne({ _id: doc._id }, { $unset: { [field]: "" } });
    moved += items.length;
  }
  return moved;
}

async function migrate() {
  return {
    comments: await move(Post, Comment, "comments", "post"),
    messages: await move(Conversation, Message, "messages", "conversation"),
  };
}

module.exports = { migrate };

if (require.main === module) {
  connectDB()
    .then(migrate)
    .then((r) => console.log(`Moved ${r.comments} comments and ${r.messages} messages.`))
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
