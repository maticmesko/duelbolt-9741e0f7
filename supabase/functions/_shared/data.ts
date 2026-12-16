// Generated from the prototype (Main.dc.html). Same numbers as the game client.
// deno-lint-ignore-file
export const GAME = {
 "QUEST_POOL": [
  {
   "id": "play3",
   "t": "Play 3 games",
   "goal": 3,
   "m": "games",
   "r": 60
  },
  {
   "id": "win1",
   "t": "Win a game",
   "goal": 1,
   "m": "wins",
   "r": 80
  },
  {
   "id": "right15",
   "t": "Answer 15 questions right",
   "goal": 15,
   "m": "correct",
   "r": 70
  },
  {
   "id": "fast5",
   "t": "Answer 5 right in under 2 seconds",
   "goal": 5,
   "m": "fast",
   "r": 90
  },
  {
   "id": "floor1",
   "t": "Play a Floor duel",
   "goal": 1,
   "m": "floor",
   "r": 80
  },
  {
   "id": "tune1",
   "t": "Play a Name That Tune game",
   "goal": 1,
   "m": "tune",
   "r": 80
  },
  {
   "id": "topics2",
   "t": "Play 2 different topics",
   "goal": 2,
   "m": "topics",
   "r": 60
  },
  {
   "id": "perfect",
   "t": "Get every question right in a game",
   "goal": 1,
   "m": "perfect",
   "r": 150
  },
  {
   "id": "b_play2",
   "t": "Play 2 games",
   "goal": 2,
   "m": "games",
   "r": 50,
   "beg": true
  },
  {
   "id": "b_right5",
   "t": "Answer 5 questions right",
   "goal": 5,
   "m": "correct",
   "r": 50,
   "beg": true
  },
  {
   "id": "b_fast3",
   "t": "Answer 3 right in under 5 seconds",
   "goal": 3,
   "m": "fast5",
   "r": 60,
   "beg": true
  },
  {
   "id": "b_topics2",
   "t": "Try 2 different topics",
   "goal": 2,
   "m": "topics",
   "r": 50,
   "beg": true
  }
 ],
 "LEVEL_REWARDS": {
  "3": {
   "kind": "emote",
   "id": "unlucky"
  },
  "4": {
   "kind": "emote",
   "id": "nice"
  },
  "5": {
   "kind": "table",
   "id": "forest"
  },
  "7": {
   "kind": "emote",
   "id": "gotcha"
  },
  "8": {
   "kind": "emote",
   "id": "wow"
  },
  "10": {
   "kind": "table",
   "id": "ocean"
  },
  "12": {
   "kind": "table",
   "id": "galaxy"
  },
  "15": {
   "kind": "table",
   "id": "crimson"
  }
 },
 "PASS_FREE": [
  {
   "coins": 100
  },
  {
   "kind": "emote",
   "id": "close"
  },
  {
   "coins": 150
  },
  {
   "coins": 150
  },
  {
   "coins": 200
  },
  {
   "coins": 200
  },
  {
   "coins": 200
  },
  {
   "kind": "fx",
   "id": "stars"
  },
  {
   "coins": 250
  },
  {
   "kind": "table",
   "id": "aurora"
  }
 ],
 "PASS_STEP": 150,
 "STREAK_MILES": [
  {
   "day": 3,
   "r": {
    "coins": 150
   }
  },
  {
   "day": 7,
   "r": {
    "kind": "fx",
    "id": "fireworks"
   }
  },
  {
   "day": 30,
   "r": {
    "kind": "table",
    "id": "inferno"
   }
  }
 ],
 "LEAGUES": [
  {
   "n": "Bronze",
   "min": 0,
   "lvl": "easy"
  },
  {
   "n": "Silver",
   "min": 100,
   "lvl": "normal"
  },
  {
   "n": "Gold",
   "min": 250,
   "lvl": "normal"
  },
  {
   "n": "Diamond",
   "min": 450,
   "lvl": "hard"
  },
  {
   "n": "Genius",
   "min": 700,
   "lvl": "hard"
  }
 ],
 "CATALOG": {
  "back": [
   {
    "id": "midnight",
    "name": "Midnight",
    "price": 0
   },
   {
    "id": "sunset",
    "name": "Sunset",
    "price": 300,
    "lvl": 3
   },
   {
    "id": "mint",
    "name": "Mint Wave",
    "price": 300
   },
   {
    "id": "neon",
    "name": "Neon Grid",
    "price": 450,
    "lvl": 7
   },
   {
    "id": "gold",
    "name": "Gold Rush",
    "price": 600,
    "lvl": 12
   },
   {
    "id": "ember",
    "name": "Ember",
    "special": "Day-7 streak reward"
   },
   {
    "id": "friend",
    "name": "Friendship",
    "special": "Invite reward"
   },
   {
    "id": "s1",
    "name": "Season 1",
    "special": "Season pass · tier 5",
    "anim": true
   },
   {
    "id": "flow",
    "name": "Aurora Flow",
    "price": 900,
    "anim": true
   },
   {
    "id": "blaze",
    "name": "Blaze",
    "price": 1100,
    "anim": true
   },
   {
    "id": "shine",
    "name": "Gold Shine",
    "price": 1200,
    "anim": true
   },
   {
    "id": "holo",
    "name": "Hologram",
    "special": "Premium pass preview",
    "locked": true
   }
  ],
  "table": [
   {
    "id": "midnight",
    "name": "Midnight",
    "price": 0
   },
   {
    "id": "forest",
    "name": "Forest",
    "price": 400,
    "lvl": 5
   },
   {
    "id": "ocean",
    "name": "Deep Ocean",
    "price": 500,
    "lvl": 10
   },
   {
    "id": "crimson",
    "name": "Crimson",
    "price": 400,
    "lvl": 15
   },
   {
    "id": "inferno",
    "name": "Inferno",
    "special": "Day-30 streak reward",
    "anim": true
   },
   {
    "id": "aurora",
    "name": "Aurora",
    "special": "Season pass · tier 10",
    "anim": true
   },
   {
    "id": "snowfall",
    "name": "Snowfall",
    "price": 1000,
    "anim": true
   },
   {
    "id": "galaxy",
    "name": "Galaxy",
    "price": 1400,
    "anim": true
   },
   {
    "id": "winter",
    "name": "Winter",
    "special": "Free in December"
   },
   {
    "id": "summer",
    "name": "Summer",
    "special": "Free in June"
   },
   {
    "id": "royal",
    "name": "Royal",
    "special": "Premium pass preview",
    "locked": true
   }
  ],
  "emote": [
   {
    "id": "caught",
    "t": "Caught!"
   },
   {
    "id": "haha",
    "t": "Haha"
   },
   {
    "id": "oops",
    "t": "Oops"
   },
   {
    "id": "gg",
    "t": "GG"
   },
   {
    "id": "revenge",
    "t": "Revenge!"
   },
   {
    "id": "rematch",
    "t": "Rematch?"
   },
   {
    "id": "nice",
    "t": "Nice one",
    "price": 150,
    "lvl": 4
   },
   {
    "id": "wow",
    "t": "Wow",
    "price": 150,
    "lvl": 8
   },
   {
    "id": "unlucky",
    "t": "Unlucky",
    "price": 150
   },
   {
    "id": "gotcha",
    "t": "Gotcha",
    "price": 150
   },
   {
    "id": "close",
    "t": "So close",
    "special": "Season pass · tier 2"
   },
   {
    "id": "boss",
    "t": "Boss move",
    "special": "Premium pass preview",
    "locked": true
   }
  ],
  "fx": [
   {
    "id": "confetti",
    "name": "Confetti",
    "price": 0
   },
   {
    "id": "fireworks",
    "name": "Fireworks",
    "price": 800,
    "anim": true
   },
   {
    "id": "goldrain",
    "name": "Gold Rain",
    "price": 1000,
    "anim": true
   },
   {
    "id": "stars",
    "name": "Star Burst",
    "special": "Season pass · tier 8",
    "anim": true
   }
  ]
 },
 "BASE_EMOTES": [
  "caught",
  "haha",
  "oops",
  "gg",
  "revenge",
  "rematch"
 ],
 "BEGINNER_LEVEL": 5,
 "SEASON_EPOCH": 20731,
 "CFG_DEFAULTS": {
  "rules": {
   "rounds": 7,
   "qSec": 10,
   "photoSec": 2,
   "audioSec": 15,
   "minPts": 10,
   "maxPts": 20,
   "lastDouble": true,
   "floorSec": 30,
   "floorPenalty": 3,
   "revealMs": 1000,
   "exitLp": 10,
   "minLive": 30
  },
  "econ": {
   "startCoins": 200,
   "xpBase": 40,
   "xpCorrect": 0,
   "xpWin": 100,
   "coinBase": 10,
   "coinWin": 30,
   "perfectCoins": 50,
   "practicePct": 60,
   "practiceCoinPct": 50,
   "cupCoins": 500,
   "cupXp": 300,
   "questXp": 50,
   "topicDayMult": 2
  },
  "shop": {
   "prices": {},
   "off": {}
  },
  "ads": {
   "enabled": true,
   "freeGames": 3,
   "preSec": 6,
   "postSec": 5,
   "postEvery": 2,
   "rewardSec": 8,
   "rewardCoins": 50,
   "rewardPerDay": 3,
   "banner": true,
   "house": true,
   "net": {
    "on": true,
    "test": true,
    "npa": false,
    "pubId": "ca-pub-0000000000000000",
    "banner": "",
    "inter": "",
    "reward": ""
   },
   "campaigns": []
  },
  "events": {
   "chaos": true,
   "chaosTimer": 5,
   "chaosMult": 2,
   "cup": true,
   "cupDay": 6,
   "cupStart": 20,
   "cupEnd": 23,
   "holidays": true
  },
  "quests": {
   "off": {},
   "rewards": {}
  },
  "leagues": {
   "silver": 100,
   "gold": 250,
   "diamond": 450,
   "twist": 700,
   "win": 25,
   "second": 10,
   "loss": 5,
   "botHalf": true,
   "promote": 150,
   "stay": 50
  },
  "bots": {
   "skillAdj": 0,
   "chat": true,
   "off": {}
  },
  "topics": {
   "off": {},
   "sponsor": {},
   "ofDay": "",
   "custom": []
  },
  "announce": {
   "on": false,
   "text": "",
   "kind": "info"
  },
  "notify": {
   "email": false
  }
 }
};
