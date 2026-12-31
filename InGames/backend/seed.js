require("dotenv").config();
const { faker } = require("@faker-js/faker");
const connectDB = require("./config/db");
const User = require("./models/User");
const Comment = require("./models/Comment");
const Message = require("./models/Message");
const { createAccounts, ACCOUNTS } = require("./utils/demoAccounts");
const bcrypt = require("bcryptjs");
const { addDemoBonds } = require("./utils/demoBonds");
const GameEvent = require("./models/GameEvent");
const JoinRequest = require("./models/JoinRequest");
const Notification = require("./models/Notification");
const FollowRequest = require("./models/FollowRequest");
const Post = require("./models/Post");
const Conversation = require("./models/Conversation");
const CallSignal = require("./models/CallSignal");

// Gaming profile pools.
const GAME_POOL = [
  "PUBG", "Valorant", "League of Legends", "Counter-Strike 2", "Apex Legends",
  "Fortnite", "Overwatch 2", "Dota 2", "Minecraft", "Call of Duty: Warzone",
  "Rocket League", "FIFA 24", "Elden Ring", "Genshin Impact", "Street Fighter 6",
  "Among Us", "Rainbow Six Siege", "World of Warcraft", "Teamfight Tactics", "Chess.com",
];
const GAME_LEVELS = ["Beginner", "Intermediate", "Advanced", "Semi-Pro", "Professional"];
const GAMING_SKILL_POOL = [
  "Aim Precision", "Map Awareness", "Game Sense", "Shot-Calling", "Clutch Plays",
  "Team Coordination", "Speedrunning", "Strategy", "Resource Management", "Multitasking",
  "Reflexes", "Positioning", "Build Crafting", "Combo Execution", "Rotations",
  "Economy Management", "Zone Control", "Warding", "Last-Hitting", "Item Builds",
];
const LANGUAGES = ["English", "Spanish", "French", "German", "Hindi", "Mandarin", "Japanese", "Portuguese"];
const PROFICIENCIES = ["Basic", "Conversational", "Professional", "Full professional", "Native"];

function pickMany(arr, count) {
  return faker.helpers.arrayElements(arr, Math.min(count, arr.length));
}

async function run() {
  await connectDB();

  console.log("🧹 Clearing existing data...");
  await Promise.all([
    User.deleteMany({}),
    GameEvent.deleteMany({}),
    JoinRequest.deleteMany({}),
    Notification.deleteMany({}),
    FollowRequest.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Message.deleteMany({}),
    Conversation.deleteMany({}),
    CallSignal.deleteMany({}),
  ]);

  console.log("🎮 Creating 20 gamer profiles...");
  const users = [];
  const demoHash = await bcrypt.hash("demo1234", 12);
  for (let i = 0; i < 20; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();

    const gameChoices = pickMany(GAME_POOL, faker.number.int({ min: 1, max: 4 }));
    const games = gameChoices.map((game) => ({
      game,
      level: faker.helpers.arrayElement(GAME_LEVELS),
      description: faker.datatype.boolean(0.6) ? faker.lorem.sentence() : undefined,
    }));

    // Headline mirrors the "{Game} · {X} yr" style — primary game + years played.
    const primaryGame = gameChoices[0];
    const yearsPlayed = faker.number.int({ min: 1, max: 10 });
    const headline = `${primaryGame} · ${yearsPlayed} yr`;

    const certifications = Array.from({ length: faker.number.int({ min: 0, max: 2 }) }).map(() => ({
      name: faker.helpers.arrayElement([
        "Tournament Finalist", "Regional Qualifier", "Community Tournament Organizer",
        "Certified Esports Coach", "MVP — Community Cup",
      ]),
      organization: faker.company.name(),
      issueDate: faker.date.past({ years: 4 }),
      credentialId: faker.string.alphanumeric(10).toUpperCase(),
    }));

    const languages = pickMany(LANGUAGES, faker.number.int({ min: 1, max: 3 })).map((name) => ({
      name,
      proficiency: faker.helpers.arrayElement(PROFICIENCIES),
    }));

    const user = await User.create({
      name: `${firstName} ${lastName}`,
      headline,
      location: `${faker.location.city()}, ${faker.location.country()}`,
      about: faker.lorem.paragraphs(2, "\n\n"),
      photoUrl: faker.image.avatarGitHub(),
      bannerUrl: faker.image.urlPicsumPhotos({ width: 1200, height: 300 }),
      email: i === 0 ? "demo@ingames.test" : `user${i}@ingames.test`,
      passwordHash: demoHash,
      phone: faker.phone.number(),
      games,
      skills: pickMany(GAMING_SKILL_POOL, faker.number.int({ min: 4, max: 9 })),
      certifications,
      languages,
    });

    users.push(user);
  }

  console.log("🎯 Creating game events (live quick games + scheduled events)...");
  const EVENT_LEVELS = ["Any level", "Beginner", "Intermediate", "Advanced", "Semi-Pro", "Professional"];
  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  const events = [];

  // The first user is the mock "logged in" user. Give them two events of
  // their own (with join requests waiting) so the host view has something to show.
  const mockUser = users[0];
  const others = users.slice(1);

  async function makeEvent(host, kind) {
    const now = Date.now();
    const base = {
      host: host._id,
      kind,
      game: faker.helpers.arrayElement(GAME_POOL),
      level: faker.helpers.arrayElement(EVENT_LEVELS),
      playersNeeded: faker.number.int({ min: 1, max: 5 }),
      languages: pickMany(LANGUAGES, faker.number.int({ min: 1, max: 2 })),
      description: faker.lorem.sentences(2),
      roomInfo: faker.helpers.maybe(() => `Lobby code: ${faker.string.alphanumeric({ length: 6, casing: "upper" })}`, { probability: 0.7 }),
    };
    if (kind === "live") {
      const timerMinutes = faker.helpers.arrayElement([15, 30, 60, 90, 120]);
      return GameEvent.create({
        ...base,
        title: faker.helpers.maybe(() => `${base.game} quick match`, { probability: 0.5 }),
        timerMinutes,
        startsAt: new Date(now),
        endsAt: new Date(now + timerMinutes * MIN),
      });
    }
    const startsAt = new Date(now + faker.number.int({ min: 2, max: 14 * 24 }) * HOUR);
    return GameEvent.create({
      ...base,
      title: faker.helpers.maybe(() => `${base.game} night`, { probability: 0.6 }),
      startsAt,
      endsAt: new Date(startsAt.getTime() + 3 * HOUR),
    });
  }

  for (let i = 0; i < 6; i++) events.push(await makeEvent(faker.helpers.arrayElement(others), "live"));
  for (let i = 0; i < 18; i++) events.push(await makeEvent(faker.helpers.arrayElement(others), "scheduled"));
  const mineLive = await makeEvent(mockUser, "live");
  const mineScheduled = await makeEvent(mockUser, "scheduled");
  events.push(mineLive, mineScheduled);

  for (const ev of [mineLive, mineScheduled]) {
    const applicants = pickMany(others, 4);
    for (const [i, applicant] of applicants.entries()) {
      await JoinRequest.create({
        event: ev._id,
        user: applicant._id,
        message: faker.helpers.arrayElement([
          "Hey! I main support and I'm free then.",
          "Looking for a chill group — happy to join.",
          "Been grinding ranked all week, would love a spot.",
          "Can I join? I speak the same language as the lobby.",
        ]),
        // leave most pending so the approve/decline flow is easy to try
        status: i === 3 ? "approved" : "pending",
        decidedAt: i === 3 ? new Date() : undefined,
      });
    }
    await Notification.create({ user: mockUser._id, type: "join_request", actor: applicants[0]._id, event: ev._id, eventTitle: ev.title || `${ev.game} event` });
  }

  console.log("📝 Creating 100 posts with comments and likes...");
  for (let i = 0; i < 100; i++) {
    const author = faker.helpers.arrayElement(users);
    const hasImages = faker.datatype.boolean(0.4);

    const comments = pickMany(users, faker.number.int({ min: 0, max: 5 })).map((commenter) => ({
      author: commenter._id,
      content: faker.lorem.sentence(),
    }));

    const likes = pickMany(users, faker.number.int({ min: 0, max: 12 })).map((u) => u._id);

    const post = await Post.create({
      author: author._id,
      content: faker.lorem.paragraph(),
      images: hasImages
        ? Array.from({ length: faker.number.int({ min: 1, max: 3 }) }).map(() =>
            faker.image.urlPicsumPhotos({ width: 800, height: 500 })
          )
        : [],
      likes,
      createdAt: faker.date.recent({ days: 21 }),
    });
    await Comment.insertMany(comments.map((c) => ({ ...c, post: post._id })));
  }

  console.log("🔗 Setting up a random follow graph...");
  for (const user of users) {
    const candidates = users.filter((u) => u._id.toString() !== user._id.toString());
    const toFollow = pickMany(candidates, faker.number.int({ min: 0, max: 6 }));
    user.following = toFollow.map((u) => u._id);
    await user.save();
  }
  // Mirror each `following` into the target's `followers` so both sides agree.
  for (const user of users) {
    for (const followedId of user.following) {
      const followed = users.find((u) => u._id.toString() === followedId.toString());
      if (followed && !followed.followers.some((id) => id.toString() === user._id.toString())) {
        followed.followers.push(user._id);
      }
    }
  }
  await Promise.all(users.map((u) => u.save()));

  console.log("🤝 Creating bonds (mutual follows)...");
  await addDemoBonds(users);
  // Re-read so the objects below include the new follows.
  const fresh = await User.find({}).sort({ createdAt: 1 });
  users.splice(0, users.length, ...fresh);

  // A couple of follow requests waiting for the mock user to accept.
  const myFollowers = new Set(users[0].followers.map(String));
  const followers = pickMany(others.filter((u) => !myFollowers.has(String(u._id))), 2);
  for (const requester of followers) {
    const fr = await FollowRequest.create({ requester: requester._id, recipient: mockUser._id });
    await Notification.create({ user: mockUser._id, type: "follow_request", actor: requester._id, followRequest: fr._id });
  }

  console.log("💬 Creating a few sample conversations...");
  const me = users[0];
  const chatPartners = pickMany(users.slice(1).filter((u) => me.following.some((id) => String(id) === String(u._id))), 6);
  for (const partner of chatPartners) {
    const messageCount = faker.number.int({ min: 1, max: 5 });
    const messages = Array.from({ length: messageCount }).map((_, i) => ({
      sender: i % 2 === 0 ? partner._id : me._id,
      content: faker.lorem.sentence(),
      createdAt: faker.date.recent({ days: 5 }),
    }));

    const convo = await Conversation.create({
      participants: [me._id, partner._id],
      status: "accepted",
    });
    for (const m of messages) await Message.create({ ...m, conversation: convo._id });
  }

  await createAccounts(ACCOUNTS);

  console.log("✅ Seed complete.");
  console.log(`   Logins:\n${ACCOUNTS.map((a) => `     ${a.email} / ${a.password}`).join("\n")}`);

  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
