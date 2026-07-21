require("dotenv").config();
const { faker } = require("@faker-js/faker");
const connectDB = require("./config/db");
const User = require("./models/User");
const Job = require("./models/Job");
const Post = require("./models/Post");
const Conversation = require("./models/Conversation");
const CallSignal = require("./models/CallSignal");
const Status = require("./models/Status");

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
const COMPETITION_TYPES = ["League", "Tournament", "Championship", "Scrim", "Other"];
const PLACEMENTS = ["1st Place", "2nd Place", "3rd Place", "Top 4", "Top 8", "Participant"];
const ACHIEVEMENT_TITLES = [
  "MVP — Regional Qualifier", "1000 Wins Milestone", "Top 500 Leaderboard", "Perfect Season",
  "Community Choice Award", "Fastest Clear Time", "Highest K/D Ratio — Season Finals",
];
const EVENT_TYPES = ["Bootcamp", "Tournament", "Championship", "Scrim", "Other"];
const ELIGIBILITY_OPTIONS = [
  "Open to all skill levels", "Diamond rank and above", "18+ only", "Regional players only",
  "Invite-only", "Open qualifiers — first come, first served",
];

function pickMany(arr, count) {
  return faker.helpers.arrayElements(arr, Math.min(count, arr.length));
}

function randomTime24h() {
  const hour = String(faker.number.int({ min: 0, max: 23 })).padStart(2, "0");
  const minute = faker.helpers.arrayElement(["00", "15", "30", "45"]);
  return `${hour}:${minute}`;
}

async function run() {
  await connectDB();

  console.log("🧹 Clearing existing data...");
  await Promise.all([
    User.deleteMany({}),
    Job.deleteMany({}),
    Post.deleteMany({}),
    Conversation.deleteMany({}),
    CallSignal.deleteMany({}),
    Status.deleteMany({}),
  ]);

  console.log("🎮 Creating 20 gamer profiles...");
  const users = [];
  for (let i = 0; i < 20; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();

    const gameChoices = pickMany(GAME_POOL, faker.number.int({ min: 1, max: 4 }));
    const games = gameChoices.map((game) => ({
      game,
      level: faker.helpers.arrayElement(GAME_LEVELS),
      screenshot: faker.image.urlPicsumPhotos({ width: 800, height: 450 }),
      description: faker.datatype.boolean(0.6) ? faker.lorem.sentence() : undefined,
    }));

    // Headline mirrors the "{Game} · {X} yr" style — primary game + years played.
    const primaryGame = gameChoices[0];
    const yearsPlayed = faker.number.int({ min: 1, max: 10 });
    const headline = `${primaryGame} · ${yearsPlayed} yr`;

    const competitions = Array.from({ length: faker.number.int({ min: 0, max: 3 }) }).map(() => ({
      name: faker.helpers.arrayElement([
        "Regional Qualifier", "Community Cup", "Winter Showdown", "Summer Circuit",
        "Open LAN Series", "Invitational Series",
      ]),
      type: faker.helpers.arrayElement(COMPETITION_TYPES),
      game: faker.helpers.arrayElement(gameChoices),
      placement: faker.helpers.arrayElement(PLACEMENTS),
      date: faker.date.past({ years: 3 }),
      organizer: faker.company.name(),
      description: faker.datatype.boolean(0.5) ? faker.lorem.sentence() : undefined,
    }));

    const achievements = Array.from({ length: faker.number.int({ min: 0, max: 3 }) }).map(() => ({
      title: faker.helpers.arrayElement(ACHIEVEMENT_TITLES),
      date: faker.date.past({ years: 3 }),
      description: faker.datatype.boolean(0.5) ? faker.lorem.sentence() : undefined,
    }));

    const projects = Array.from({ length: faker.number.int({ min: 0, max: 2 }) }).map(() => ({
      title: faker.company.catchPhrase(),
      description: faker.lorem.sentences(2),
      url: faker.internet.url(),
      startDate: faker.date.past({ years: 3 }),
      endDate: faker.date.recent(),
    }));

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
      bannerUrls: Array.from({ length: faker.number.int({ min: 1, max: 3 }) }).map(() =>
        faker.image.urlPicsumPhotos({ width: 1200, height: 300 })
      ),
      avatarFrame: faker.helpers.arrayElement(["none", "none", "gold", "gradient", "spin", "pulse"]),
      email: faker.internet.email({ firstName, lastName }).toLowerCase(),
      phone: faker.phone.number(),
      games,
      competitions,
      achievements,
      skills: pickMany(GAMING_SKILL_POOL, faker.number.int({ min: 4, max: 9 })),
      projects,
      certifications,
      languages,
    });

    users.push(user);
  }

  console.log("📣 Creating 30 'Call Freely' postings...");
  for (let i = 0; i < 30; i++) {
    const poster = faker.helpers.arrayElement(users);
    const timingType = faker.helpers.arrayElement(["immediate", "scheduled"]);

    await Job.create({
      postedBy: poster._id,
      category: "quick-call",
      game: faker.helpers.arrayElement(GAME_POOL),
      gameIcon: faker.image.urlPicsumPhotos({ width: 200, height: 200 }),
      languages: pickMany(LANGUAGES, faker.number.int({ min: 1, max: 2 })),
      description: faker.datatype.boolean(0.6) ? faker.lorem.sentence() : undefined,
      playersNeeded: faker.number.int({ min: 1, max: 5 }),
      gameLink: faker.internet.url(),
      timingType,
      scheduledDay: timingType === "scheduled" ? faker.helpers.arrayElement(["today", "tomorrow", "day-after"]) : undefined,
      scheduledTime: timingType === "scheduled" ? randomTime24h() : undefined,
      postedAt: faker.date.recent({ days: 10 }),
    });
  }

  console.log("🏆 Creating 20 bootcamp/tournament postings...");
  for (let i = 0; i < 20; i++) {
    const poster = faker.helpers.arrayElement(users);
    const venueType = faker.helpers.arrayElement(["Online", "Offline"]);

    await Job.create({
      postedBy: poster._id,
      category: "event",
      game: faker.helpers.arrayElement(GAME_POOL),
      gameIcon: faker.image.urlPicsumPhotos({ width: 200, height: 200 }),
      languages: pickMany(LANGUAGES, faker.number.int({ min: 1, max: 2 })),
      description: faker.lorem.paragraph(),
      eventType: faker.helpers.arrayElement(EVENT_TYPES),
      sponsor: faker.datatype.boolean(0.6) ? faker.company.name() : undefined,
      venueType,
      venueLocation: venueType === "Offline" ? `${faker.location.city()}, ${faker.location.country()}` : "Discord + in-game lobby",
      eligibility: faker.helpers.arrayElement(ELIGIBILITY_OPTIONS),
      eventDate: faker.date.soon({ days: 45 }),
      postedAt: faker.date.recent({ days: 30 }),
    });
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

    await Post.create({
      author: author._id,
      content: faker.lorem.paragraph(),
      images: hasImages
        ? Array.from({ length: faker.number.int({ min: 1, max: 3 }) }).map(() =>
            faker.image.urlPicsumPhotos({ width: 800, height: 500 })
          )
        : [],
      comments,
      likes,
      createdAt: faker.date.recent({ days: 21 }),
    });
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

  console.log("💬 Creating a few sample conversations...");
  const me = users[0];
  const chatPartners = pickMany(users.slice(1), 4);
  for (const partner of chatPartners) {
    const messageCount = faker.number.int({ min: 1, max: 5 });
    const messages = Array.from({ length: messageCount }).map((_, i) => ({
      sender: i % 2 === 0 ? partner._id : me._id,
      content: faker.lorem.sentence(),
      createdAt: faker.date.recent({ days: 5 }),
    }));

    await Conversation.create({
      participants: [me._id, partner._id],
      messages,
    });
  }

  console.log("📸 Creating a few sample statuses...");
  const TEXT_STATUS_BACKGROUNDS = ["#A9713E", "#8F5A2E", "#4A3624", "#6B4226", "#2E7D32", "#1565C0"];
  const statusAuthors = pickMany(users, 8);
  for (const author of statusAuthors) {
    const count = faker.number.int({ min: 1, max: 3 });
    for (let i = 0; i < count; i++) {
      const isText = faker.datatype.boolean(0.4);
      await Status.create({
        user: author._id,
        type: isText ? "text" : "image",
        content: isText
          ? faker.helpers.arrayElement([
              "GG that was a close one 🔥", "Grinding ranked tonight", "New PB!", "Who's up for a scrim?",
              "Taking a break, back later", "Just hit a new rank!",
            ])
          : faker.image.urlPicsumPhotos({ width: 800, height: 1400 }),
        backgroundColor: isText ? faker.helpers.arrayElement(TEXT_STATUS_BACKGROUNDS) : undefined,
        createdAt: faker.date.recent({ days: 1 }),
      });
    }
  }

  console.log("✅ Seed complete.");
  console.log(`   Mock logged-in user id: ${users[0]._id}`);

  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
