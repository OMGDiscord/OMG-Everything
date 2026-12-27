const Discord = require("discord.js");
require("dotenv").config();
const fs = require('fs');
const path = require('path');
const {
  Client,
  GatewayIntentBits,
  AttachmentBuilder,
  PermissionsBitField,
  ApplicationCommandOptionType,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction
  ]
});

client.setMaxListeners(20);

const GENERAL_CHANNEL_ID = process.env.GENERAL_CHANNEL_ID;
const OMG_BOTS_CHANNEL_ID = process.env.OMG_BOTS_CHANNEL_ID;
const welcomeChannelId = process.env.WELCOME_CHANNEL_ID;
const leaveChannelId = process.env.LEAVE_CHANNEL_ID;
const RectonRolesChannelId = process.env.RECTON_ROLES_CHANNEL_ID;
const SWEAR_EXEMPT_CHANNEL_ID = process.env.SWEAR_EXEMPT_CHANNEL_ID || '1586773356839964743';
const VERIFY_CHANNEL_ID = process.env.VERIFY_CHANNEL_ID || '1586773314704113876';
const RULES_CHANNEL_ID = process.env.RULES_CHANNEL_ID || '1586773323973656618';
const INFO_CHANNEL_ID = process.env.INFO_CHANNEL_ID || '1586773322434093190';
const ROLE_MEMBER_ID = process.env.ROLE_MEMBER_ID || '1586773311319179316';
const VERIFY_BUTTON_ID = 'verify_member_button';

function isFilterExemptChannel(channelId) {
  const exemptChannelIds = ['1586773356839964743'];
  if (process.env.SWEAR_EXEMPT_CHANNEL_ID) {
    exemptChannelIds.push(process.env.SWEAR_EXEMPT_CHANNEL_ID);
  }
  return exemptChannelIds.includes(channelId);
}

client.on('clientReady', () => {
  console.log(`Logged in as ${client.user.tag}`);
  const generalChannel = client.channels.cache.get(GENERAL_CHANNEL_ID);
  const omgbotsChannel = client.channels.cache.get(OMG_BOTS_CHANNEL_ID);

  if (omgbotsChannel?.isTextBased()) {
    omgbotsChannel.send('Hi, I am OMG Everything!\nAnd I am ready now.\nUse /help to see a list of my commands.');
  }
});

const SLASH_COMMANDS = [
  {
    name: 'help',
    description: 'Displays list of commands.',
  },
  {
    name: 'adminhelp',
    description: 'Displays list of Admin commands.',
  },
  {
    name: 'ping',
    description: 'Ping the bot to check if it is online.',
  },
  {
    name: 'userinfo',
    description: 'Displays information about the user or a mentioned user.',
    options: [
      {
        name: 'target',
        type: ApplicationCommandOptionType.User,
        description: 'Select a user to display information about',
        required: false,
      },
    ],
  },
  {
    name: 'joke',
    description: 'Tells a random joke.',
  },
  {
    name: 'hello',
    description: 'Says Hello, World!',
  },
  {
    name: 'meme',
    description: 'Displays a random meme from the meme API.',
  },
  {
    name: 'enderman',
    description: 'Uploads Enderman secret song.',
  },
  {
    name: 'upload',
    description: 'Uploads a secret file.',
  },
  {
    name: 'never-upgrade-to-windows-11',
    description: 'Gives a random reason why to never upgrade to Windows 11.',
  },
  {
    name: 'clear',
    description: 'Deletes 1 to 99 messages from the current channel.',
    defaultMemberPermissions: PermissionsBitField.Flags.Administrator,
    options: [
      {
        name: 'amount',
        type: ApplicationCommandOptionType.Integer,
        description: 'Number of messages to delete (1 - 99)',
        required: true,
        minValue: 1,
        maxValue: 99,
      },
    ],
  },
  {
    name: 'nicknameremove',
    description: 'Removes the nickname from all members.',
    defaultMemberPermissions: PermissionsBitField.Flags.ManageNicknames,
  },
  {
    name: 'setupcolors',
    description: 'Sends or updates the color reaction roles menu.',
    defaultMemberPermissions: PermissionsBitField.Flags.Administrator,
    options: [
      {
        name: 'message_id',
        type: ApplicationCommandOptionType.String,
        description: 'Optional existing message ID to edit instead of sending a new one',
        required: false,
      },
    ],
  },
  {
    name: 'setuposes',
    description: 'Sends or updates the OS reaction roles menu.',
    defaultMemberPermissions: PermissionsBitField.Flags.Administrator,
    options: [
      {
        name: 'message_id',
        type: ApplicationCommandOptionType.String,
        description: 'Optional existing message ID to edit instead of sending a new one',
        required: false,
      },
    ],
  },
  {
    name: 'setupverify',
    description: 'Sends or updates the verification message in the verify channel.',
    defaultMemberPermissions: PermissionsBitField.Flags.Administrator,
    options: [
      {
        name: 'message_id',
        type: ApplicationCommandOptionType.String,
        description: 'Optional existing verification message ID to edit instead of sending a new one',
        required: false,
      },
    ],
  },
  {
    name: 'sendrules',
    description: 'Sends or updates the server rules message in the rules channel.',
    defaultMemberPermissions: PermissionsBitField.Flags.Administrator,
    options: [
      {
        name: 'channel',
        type: ApplicationCommandOptionType.Channel,
        description: 'Optional channel to send the rules in (defaults to #📜rules)',
        required: false,
      },
      {
        name: 'message_id',
        type: ApplicationCommandOptionType.String,
        description: 'Optional existing rules message ID to edit instead of sending a new one',
        required: false,
      },
    ],
  },
  {
    name: 'sendinfo',
    description: 'Sends or updates the server info message in the info channel.',
    defaultMemberPermissions: PermissionsBitField.Flags.Administrator,
    options: [
      {
        name: 'channel',
        type: ApplicationCommandOptionType.Channel,
        description: 'Optional channel to send the info in (defaults to #info)',
        required: false,
      },
      {
        name: 'message_id',
        type: ApplicationCommandOptionType.String,
        description: 'Optional existing info message ID to edit instead of sending a new one',
        required: false,
      },
    ],
  },
];

client.once('clientReady', async () => {
  try {
    // wait for bot to be logged in
    await client.application?.fetch();

    // Clear global commands so there are no duplicates, then register per-guild for instant updates
    await client.application?.commands.set([]);
    const guilds = await client.guilds.fetch();
    for (const oauthGuild of guilds.values()) {
      const guild = await oauthGuild.fetch();
      await guild.commands.set(SLASH_COMMANDS);
      console.log(`Registered ${SLASH_COMMANDS.length} slash commands in guild: ${guild.name} (${guild.id})`);
    }
    console.log('Bot is ready!');
  } catch (error) {
    console.error('Failed to register slash commands:', error);
  }
});

client.on('guildCreate', async (guild) => {
  try {
    await guild.commands.set(SLASH_COMMANDS);
    console.log(`Registered ${SLASH_COMMANDS.length} slash commands in new guild: ${guild.name} (${guild.id})`);
  } catch (error) {
    console.error(`Failed to register slash commands in guild ${guild.id}:`, error);
  }
});

// listen for command interactions
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  try {

  if (interaction.commandName === 'help') {
    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('Bot Commands')
      .setDescription('Here are the available commands for this bot:')
      .addFields(
        { name: '/help', value: 'Displays this list of commands' },
        { name: '/ping', value: 'Pings the bot to check if it is working' },
        { name: '/hello', value: 'Says Hello, World!' },
        { name: '/userinfo', value: 'To see Your or A user Info' },
        { name: '/meme', value: 'Displays a random meme from meme api' },
        { name: '/enderman', value: 'Uploads Enderman secret song' },
        { name: '/upload', value: 'Uploads a secrect File' },
        { name: '/never-upgrade-to-windows-11', value: 'Bad but pepole asked for it' },
        { name: '/joke', value: 'Tells a random joke' },
      );

    return interaction.reply({ embeds: [embed] });
  }

  if (interaction.commandName === 'adminhelp') {
    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('Bot Admin Commands')
      .setDescription('Here are the available admin commands for this bot:')
      .addFields(
        { name: '/adminhelp', value: 'Displays this list of commands' },
        { name: '/clear', value: 'To clear the chat from 1 - 99 messages' },
        { name: '/nicknameremove', value: 'Removes the nickname from all members' },
        { name: '/setupcolors', value: 'Sends or updates the color reaction roles menu' },
        { name: '/setuposes', value: 'Sends or updates the OS reaction roles menu' },
        { name: '/setupverify', value: 'Sends or updates the verification message in #verify-here' },
        { name: '/sendrules', value: 'Sends or updates the server rules in #📜rules' },
        { name: '/sendinfo', value: 'Sends or updates the server info in #info' },
      );

    return interaction.reply({ embeds: [embed] });
  }

  if (interaction.commandName === 'joke') {
    return interaction.reply(getRandomJoke());
  }

  if (interaction.commandName === 'hello') {
    return interaction.reply('Hello, World!');
  }

  if (interaction.commandName === 'ping') {
    const startTime = Date.now();
    await interaction.reply('Pinging...');
    const endTime = Date.now();
    return interaction.editReply(`Pong! Latency is ${endTime - startTime}ms.`);
  }

  if (interaction.commandName === 'userinfo') {
    const user = interaction.options.getUser('target') || interaction.user;
    const avatarURL = user.displayAvatarURL();
    const createdAt = new Date(user.createdAt);

    let response = `Username: ${user.username}\nID: ${user.id}\nAvatar: ${avatarURL}\nAccount created on: ${createdAt}`;

    if (interaction.options.getUser('target')) {
      response = `<@${user.id}>'s information:\n${response}`;
    }

    return interaction.reply(response);
  }

  if (interaction.commandName === 'enderman' || interaction.commandName === 'upload') {
    await interaction.deferReply();
    return interaction.editReply({
      content: 'Here is enderman Secrect Song.',
      files: [path.join(__dirname, 'd.mp3')]
    });
  }

  if (interaction.commandName === 'meme') {
    await interaction.deferReply();
    const axios = require('axios');
    try {
      const response = await axios.get('https://meme-api.com/gimme/memes', { timeout: 8000 });
      const meme = response.data;
      const embed = new EmbedBuilder()
        .setTitle((meme.title || 'Meme').slice(0, 256))
        .setURL(meme.postLink)
        .setColor('Random')
        .setImage(meme.url)
        .setFooter({ text: `👍 ${meme.ups}` });

      return interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Failed to fetch meme:', error);
      return interaction.editReply('Could not fetch a meme right now. Please try again later.');
    }
  }

  if (interaction.commandName === 'never-upgrade-to-windows-11') {
    const randomIndex = Math.floor(Math.random() * WINDOWS_11_REASONS.length);
    return interaction.reply(`Here's a reason not to upgrade to Windows 11: ${WINDOWS_11_REASONS[randomIndex]}`);
  }

  if (interaction.commandName === 'clear') {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: 'You do not have permission to use this command.', flags: MessageFlags.Ephemeral });
    }

    const amount = interaction.options.getInteger('amount', true);
    if (!interaction.channel?.isTextBased() || typeof interaction.channel.bulkDelete !== 'function') {
      return interaction.reply({ content: 'This command can only be used in a server text channel.', flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const deleted = await interaction.channel.bulkDelete(amount, true);
      return interaction.editReply(`Deleted ${deleted.size} message(s).`);
    } catch (error) {
      return interaction.editReply(`Something went wrong: ${error.message}`);
    }
  }

  // Nickname removeable for all pepole
  if (interaction.commandName === 'nicknameremove') {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.ManageNicknames)) {
      return interaction.reply({ content: 'You do not have permission to use this command.', flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply();

    const members = await interaction.guild.members.fetch();
    let removed = 0;
    let failed = 0;

    for (const member of members.values()) {
      if (!member.nickname) continue;

      try {
        await member.setNickname(null, `Nickname reset by ${interaction.user.tag}`);
        removed++;
      } catch (error) {
        failed++;
      }
    }

    return interaction.editReply(`Removed ${removed} nickname(s). Failed for ${failed} member(s).`);
  }

  if (interaction.commandName === 'setupcolors') {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: 'You do not have permission to use this command.', flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const messageId = interaction.options.getString('message_id');
    const result = await sendOrUpdateColorsMessage(messageId);
    return interaction.editReply(result.message);
  }

  if (interaction.commandName === 'setuposes') {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: 'You do not have permission to use this command.', flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const messageId = interaction.options.getString('message_id');
    const result = await sendOrUpdateOsesMessage(messageId);
    return interaction.editReply(result.message);
  }

  if (interaction.commandName === 'setupverify') {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: 'You do not have permission to use this command.', flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const messageId = interaction.options.getString('message_id');
    const result = await sendOrUpdateVerificationMessage(messageId);
    return interaction.editReply(result.message);
  }

  if (interaction.commandName === 'sendrules') {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: 'You do not have permission to use this command.', flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const targetChannel = interaction.options.getChannel('channel');
    const messageId = interaction.options.getString('message_id');
    const result = await sendOrUpdateRulesMessage(targetChannel?.id || RULES_CHANNEL_ID, messageId);
    return interaction.editReply(result.message);
  }

  if (interaction.commandName === 'sendinfo') {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: 'You do not have permission to use this command.', flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const targetChannel = interaction.options.getChannel('channel');
    const messageId = interaction.options.getString('message_id');
    const result = await sendOrUpdateInfoMessage(targetChannel?.id || INFO_CHANNEL_ID, messageId);
    return interaction.editReply(result.message);
  }
  } catch (error) {
    console.error(`Error handling /${interaction.commandName}:`, error);
    const errorMsg = 'Something went wrong while running this command.';
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(errorMsg).catch(() => { });
    } else {
      await interaction.reply({ content: errorMsg, flags: MessageFlags.Ephemeral }).catch(() => { });
    }
  }
});

client.on("messageCreate", (message) => {
  if (message.author.bot) return;

  const lowerCaseMessage = message.content.toLowerCase();

  if (lowerCaseMessage === "hi") {
    message.reply("Hi, Frineda!");
    return;
  }
  if (lowerCaseMessage === "hello") {
    message.reply("Hello, Frineda!");
    return;
  }
  if (lowerCaseMessage === "hey") {
    message.reply("Hey, Frineda!");
    return;
  }
  if (lowerCaseMessage === "harm") {
    message.reply("Harm on you, Frineda!");
    return;
  }
  if (lowerCaseMessage === "nah") {
    message.reply("Okay, as you see.");
    return;
  }
  if (lowerCaseMessage === "how to install cemu on linux") {
    message.reply("https://boisterous-toffee-60cc83.netlify.app/cemu-on-linux");
    return;
  }
  if (lowerCaseMessage === "$help") {
    message.reply("This command moved to `/help` while Discord doesn't register commands. It's working.");
    return;
  }
  if (lowerCaseMessage === "hey it works") {
    message.reply("What works, Frineda?");
    return;
  }
  if (lowerCaseMessage === "it works now") {
    message.reply("What works, Frineda?");
    return;
  }
  if (lowerCaseMessage === "what happened to arab craft minecraft server") {
    message.reply("We had to close it sadly for hardware reasons.");
    return;
  }
  if (lowerCaseMessage === "hi halal") {
    message.reply("SO HALAL MODE.");
    return;
  }
  if (lowerCaseMessage === "hi bitch") {
    message.reply("SO HARAM MODE.");
    return;
  }
});

client.on('guildMemberAdd', member => {
  if (!member.user.bot) {
    const probationKey = `${member.guild.id}:${member.id}`;
    if (!swearProbation.has(probationKey)) {
      swearProbation.set(probationKey, 0);
      saveProbationData(swearProbation);
    }
  }

  // Get the channel by ID
  const channel = member.guild.channels.cache.get(welcomeChannelId);

  if (channel) {
    // Send a welcome message to the channel
    channel.send(`${member} Welcome to the server!`);
  }
});
client.on("guildMemberRemove", (member) => {
  const channel = member.guild.channels.cache.get(leaveChannelId); // Replace 'INSERT_CHANNEL_ID_HERE' with the actual channel ID
  channel.send(`${member.user.tag} left the server.`); // Customized message to be sent in the channel
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return; // Ignore messages from other bots and self
  if (!message.guild) return; // Ignore DMs

  const allowedDomains = ['wiki.archlinux.org', 'wiki.artixlinux.org', 'ubuntu.com', 'fedoraproject.org', 'microsoft.com', 'freebsd.org', 'gentoo.org', 'github.com', 'gitlab.gnome.org', 'bugs.kde.org', 'kde.org', 'gnome.org', 'pop.system76.com', 'linuxmint.com', 'tenor.com', 'ix.io', 'youtube.com', 'klipy.com', 'cdn.discordapp.com'];
  const hasLinkPermission = message.member?.permissions?.has(PermissionsBitField.Flags.Administrator) ?? false;
  const messageContent = message.content.toLowerCase(); // Convert message content to lowercase for case-insensitive matching

  const hasLink = /(http|https):\/\/(\S+)\.(\S+)/gi.test(messageContent);

  const isAllowedLink = allowedDomains.some((domain) => {
    const regex = new RegExp(`${domain.replace('.', '\\.')}`, 'gi');
    return regex.test(messageContent);
  });

  if (hasLink && !hasLinkPermission && !isAllowedLink && message.author.id !== client.user.id) {
    message.reply('Sorry, you are not allowed to post links in this server! Your message has been deleted.')
      .then((replyMessage) => {
        message.delete().catch(console.error);
        setTimeout(() => {
          replyMessage.delete().catch(console.error);
        }, 15000);
      })
      .catch(console.error);
  }
});

// --- UPGRADED SWEAR FILTER ---

// 1. Exact whole-word swears, slurs, & 18+ terms
const exactSwearWords = [
  // Swears & Slurs
  'fuck', 'fk', 'fck', 'fuxk', 'shit', 'sh1t', 'wtf', 'stfu', 'bitch', 'b1tch',
  'ass', 'asshole', 'bastard', 'cunt', 'dick', 'cock', 'pussy', 'twat', 'prick',
  'slut', 'whore', 'skank', 'fag', 'faggot', 'dyke', 'tranny', 'retard',

  // 18+ / NSFW Terms
  'porn', 'porno', 'nsfw', 'esex', 'sex', 'nude', 'nudes', 'hentai', 'xxx',
  'pedo', 'rape', 'rapist', 'incest', 'boobs', 'tits', 'milf', 'horny', 'cum',
  'jizz', 'orgasm', 'erotic', 'fetish', 'stripper', 'hooker', 'prostitute',
  'anal', 'oral', 'threesome', 'gangbang', 'bdsm', 'bondage', 'kink', 'loli', 'shota'
];

// 2. Severe swears, slurs, & 18+ terms checked even if spaced out or hidden in text
const bypassSwearWords = [
  // Severe Swears & Slurs
  'fuck', 'shit', 'bitch', 'nigger', 'nigga', 'faggot', 'cunt', 'motherfucker', 'asshole',

  // 18+ / NSFW Terms
  'porn', 'hentai', 'onlyfans', 'blowjob', 'handjob', 'footjob', 'rimjob',
  'dildo', 'vibrator', 'masturbate', 'masturbation', 'pedophile', 'bestiality',
  'lolicon', 'shotacon', 'camgirl', 'pornhub', 'xvideos', 'xnxx', 'rule34',
  'deepthroat', 'creampie', 'bukkake', 'bigbootylesbianlover', 'bigbootylasbians'
];
function normalizeMessage(text) {
  return text
    .toLowerCase()
    // Replace Cyrillic lookalikes with Latin letters
    .replace(/[\u0441\u03f2]/g, 'c') // Cyrillic 'с' -> Latin 'c' (fixes 'fuсk')
    .replace(/[\u0430]/g, 'a')       // Cyrillic 'а' -> Latin 'a'
    .replace(/[\u0435]/g, 'e')       // Cyrillic 'е' -> Latin 'e'
    .replace(/[\u043e]/g, 'o')       // Cyrillic 'о' -> Latin 'o'
    // Convert common leetspeak symbols
    .replace(/@/g, 'a')
    .replace(/\$|5/g, 's')
    .replace(/1|!/g, 'i')
    .replace(/0/g, 'o')
    // Remove backticks, punctuation, and symbols so 'fu`ck`' becomes 'fuck'
    .replace(/[^a-z0-9\s]/g, '');
}

function containsSwear(text) {
  if (!text) return false;
  const cleanedText = normalizeMessage(text);
  const collapsedText = cleanedText.replace(/\s+/g, '').replace(/(.)\1+/g, '$1');

  const wordsInMessage = cleanedText.split(/\s+/);
  const hasExactSwear = wordsInMessage.some(word => {
    const collapsedWord = word.replace(/(.)\1+/g, '$1');
    return exactSwearWords.includes(word) || exactSwearWords.includes(collapsedWord);
  });

  const hasBypassSwear = bypassSwearWords.some(swear =>
    cleanedText.includes(swear) || collapsedText.includes(swear)
  );

  return hasExactSwear || hasBypassSwear;
}

function hasExcessiveCaps(text, minLength = 8, capsThreshold = 0.7) {
  if (!text) return false;
  const letters = text.replace(/[^a-zA-Z]/g, '');
  if (letters.length < minLength) return false;
  const upperCount = (letters.match(/[A-Z]/g) || []).length;
  return (upperCount / letters.length) >= capsThreshold;
}

const probationFilePath = path.join(__dirname, 'swear_probation.json');

function loadProbationData() {
  try {
    if (fs.existsSync(probationFilePath)) {
      const data = fs.readFileSync(probationFilePath, 'utf8');
      return new Map(Object.entries(JSON.parse(data)));
    }
  } catch (err) {
    console.error('Error loading swear probation data:', err);
  }
  return new Map();
}

function saveProbationData(map) {
  try {
    const obj = Object.fromEntries(map);
    fs.writeFileSync(probationFilePath, JSON.stringify(obj, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving swear probation data:', err);
  }
}

const swearProbation = loadProbationData();

async function getFriendlyRole(guild) {
  if (!guild) return null;
  const envRoleId = process.env.ROLE_FRIENDLY_ID || process.env.FRIENDLY_ROLE_ID;
  if (envRoleId) {
    const cachedRole = guild.roles.cache.get(envRoleId);
    if (cachedRole) return cachedRole;
    try {
      const fetchedRole = await guild.roles.fetch(envRoleId);
      if (fetchedRole) return fetchedRole;
    } catch (_) { }
  }

  let role = guild.roles.cache.find(r =>
    r.name.toLowerCase() === 'friendly' || r.name.toLowerCase() === 'frineda'
  );
  if (!role) {
    role = guild.roles.cache.find(r => r.name.toLowerCase().includes('friendly'));
  }
  if (!role) {
    try {
      const fetchedRoles = await guild.roles.fetch();
      if (fetchedRoles) {
        role = fetchedRoles.find(r =>
          r.name.toLowerCase() === 'friendly' || r.name.toLowerCase() === 'frineda'
        ) || fetchedRoles.find(r => r.name.toLowerCase().includes('friendly'));
      }
    } catch (_) { }
  }
  return role || null;
}

client.on('messageCreate', async message => {
  if (message.author.bot || !message.guild) return;

  const member = message.member || await message.guild.members.fetch(message.author.id).catch(() => null);
  if (!member) return;

  const ownerRoleName = 'Owner';
  const isExempt =
    member.roles.cache.some(role => role.name === ownerRoleName) ||
    member.permissions.has(PermissionsBitField.Flags.Administrator);

  if (isExempt) return;

  const probationKey = `${message.guild.id}:${message.author.id}`;
  const isChannelExempt = isFilterExemptChannel(message.channel.id);

  if (!isChannelExempt) {
    if (containsSwear(message.content)) {
      // Reset clean message counter to 0
      swearProbation.set(probationKey, 0);
      saveProbationData(swearProbation);

      // Remove the Friendly role if the member has it
      const friendlyRole = await getFriendlyRole(message.guild);
      if (friendlyRole && member.roles.cache.has(friendlyRole.id)) {
        await member.roles.remove(friendlyRole, 'Lost Friendly role for swearing').catch(console.error);
      }

      message.reply('Oops! You are not allowed to swear in this server. Your message has been deleted and you have lost your Friendly role. Send 3 messages without swearing to get it back.')
        .then(msg => {
          message.delete().catch(console.error);
          setTimeout(() => {
            msg.delete().catch(console.error);
          }, 15000);
        })
        .catch(console.error);
      return;
    }

    // Check 2: Does the message contain excessive caps?
    if (hasExcessiveCaps(message.content)) {
      // Put user on probation / reset counter to 0
      swearProbation.set(probationKey, 0);
      saveProbationData(swearProbation);

      // Remove the Friendly role if the member has it
      const friendlyRole = await getFriendlyRole(message.guild);
      if (friendlyRole && member.roles.cache.has(friendlyRole.id)) {
        await member.roles.remove(friendlyRole, 'Lost Friendly role for excessive caps').catch(console.error);
      }

      message.reply('Oops! Please avoid using excessive caps. Your message has been deleted and you have lost your Friendly role.')
        .then(msg => {
          message.delete().catch(console.error);
          setTimeout(() => {
            msg.delete().catch(console.error);
          }, 15000);
        })
        .catch(console.error);
      return;
    }
  } else {
    // In exempt channel: do not delete messages or punish for swearing or caps.
    // However, if the message contained swears or caps, do not treat it as clean for Friendly role progression.
    if (containsSwear(message.content) || hasExcessiveCaps(message.content)) {
      return;
    }
  }

  // Handle Friendly role for clean messages (no swear words, no excessive caps)
  const friendlyRole = await getFriendlyRole(message.guild);
  if (!friendlyRole) return;

  const hasFriendly = member.roles.cache.has(friendlyRole.id);

  // If member already has the friendly role, clear any leftover probation
  if (hasFriendly) {
    if (swearProbation.has(probationKey)) {
      swearProbation.delete(probationKey);
      saveProbationData(swearProbation);
    }
    return;
  }

  // Member does NOT have the Friendly role: track clean messages towards getting/restoring it
  const wasProbation = swearProbation.has(probationKey);
  const currentCount = (swearProbation.get(probationKey) || 0) + 1;

  if (currentCount >= 3) {
    try {
      await member.roles.add(friendlyRole, wasProbation ? 'Regained Friendly role after 3 clean messages' : 'Earned Friendly role after 3 clean messages');
      swearProbation.delete(probationKey);
      saveProbationData(swearProbation);

      const replyText = wasProbation
        ? 'You have sent 3 messages without swearing or excessive caps! Your Friendly role has been restored.'
        : 'You have sent 3 messages without swearing or excessive caps! Your Friendly role has been granted.';

      message.reply(replyText)
        .then(msg => {
          setTimeout(() => msg.delete().catch(() => { }), 15000);
        })
        .catch(console.error);
    } catch (err) {
      console.error(`Failed to assign Friendly role (${friendlyRole.name}) to ${member.user?.tag || member.id}:`, err);
      const botMember = message.guild.members.me;
      if (botMember && botMember.roles.highest.position <= friendlyRole.position) {
        console.error(`[ROLE HIERARCHY ERROR] The bot's highest role (${botMember.roles.highest.name}) is lower than or equal to Friendly role (${friendlyRole.name}). Please move the bot's role above "${friendlyRole.name}" in Server Settings > Roles.`);
      }
      // Keep user in swearProbation at 3 so bot remembers them and retries
      swearProbation.set(probationKey, 3);
      saveProbationData(swearProbation);
    }
  } else {
    swearProbation.set(probationKey, currentCount);
    saveProbationData(swearProbation);
  }
});

client.on('guildMemberAdd', (member) => {
  const guild = member.guild;
  const modLogChannel = guild.channels.cache.find(channel => channel.name === 'modlogs');
  if (modLogChannel) {
    modLogChannel.send(`Welcome to the server, ${member}!`);
  }
});

client.on('guildMemberRemove', (member) => {
  const guild = member.guild;
  const modLogChannel = guild.channels.cache.find(channel => channel.name === 'modlogs');
  if (modLogChannel) {
    modLogChannel.send(`${member} has left the server.`);
  }
});

client.on('messageDelete', (message) => {
  // If the message is a partial (uncached/older message), we can't read its author or content
  if (message.partial || !message.author) return;

  const guild = message.guild;
  const modLogChannel = guild.channels.cache.find(channel => channel.name === 'modlogs');
  if (modLogChannel) {
    modLogChannel.send(`A message by ${message.author.tag} was deleted in ${message.channel}: "${message.content}"`);
  }
});
// Channel update listener
client.on('channelUpdate', async (oldChannel, newChannel) => {
  const guild = oldChannel.guild;

  // Fetch audit logs to see who made the change
  const logs = await guild.fetchAuditLogs({ limit: 1, type: 11 }); // 11 = CHANNEL_UPDATE
  const entry = logs.entries.first();

  // If no log entry, stop
  if (!entry) return;

  const executor = entry.executor;

  // 🚫 Ignore DiscordSRV bot
  if (executor?.id === process.env.DISCORD_SRV_BOT_ID) return;

  const modLogChannel = guild.channels.cache.find(
    channel => channel.name === 'modlogs'
  );

  if (modLogChannel) {
    modLogChannel.send(
      `Channel ${oldChannel.name} has been updated to ${newChannel.name}`
    );
  }
});

// Channel create listener
client.on('channelCreate', (channel) => {
  const guild = channel.guild;
  const modLogChannel = guild.channels.cache.find(channel => channel.name === 'modlogs');
  if (modLogChannel) {
    modLogChannel.send(`New channel created: ${channel.name}`);
  }
});

// Channel delete listener
client.on('channelDelete', (channel) => {
  const guild = channel.guild;
  const modLogChannel = guild.channels.cache.find(channel => channel.name === 'modlogs');
  if (modLogChannel) {
    modLogChannel.send(`Channel deleted: ${channel.name}`);
  }
});


// User update listener
client.on('guildMemberUpdate', (oldMember, newMember) => {
  const guild = oldMember.guild;
  const modLogChannel = guild.channels.cache.find(channel => channel.name === 'modlogs');
  if (modLogChannel) {
    modLogChannel.send(`User ${oldMember} has been updated to ${newMember} `);
  }
});

// Edited messages listener
client.on('messageUpdate', async (oldMessage, newMessage) => {
  if (!newMessage.guild) return;

  // fetch if partial (prevents missing content issues)
  if (oldMessage.partial) await oldMessage.fetch().catch(() => { });
  if (newMessage.partial) await newMessage.fetch().catch(() => { });

  const author = newMessage.author || oldMessage.author;
  if (!author) return;

  // 🚫 ignore ONLY DiscordSRV bot
  if (author.id === process.env.DISCORD_SRV_BOT_ID) return;

  // ignore if nothing actually changed (or if old content wasn't cached)
  if (!oldMessage.content || oldMessage.content === newMessage.content) return;

  const modLogChannel = newMessage.guild.channels.cache.find(
    channel => channel.name === 'modlogs'
  );

  if (modLogChannel) {
    modLogChannel.send(
      `A message by ${author.tag} was edited in ${newMessage.channel}: "${oldMessage.content}" → "${newMessage.content}"`
    );
  }
});

// Role add listener
client.on('guildMemberUpdate', (oldMember, newMember) => {
  // Check if roles were added to the member
  const addedRoles = newMember.roles.cache.filter(role => !oldMember.roles.cache.has(role.id));
  if (addedRoles.size > 0) {
    const guild = oldMember.guild;
    const modLogChannel = guild.channels.cache.find(channel => channel.name === 'modlogs');
    if (modLogChannel) {
      modLogChannel.send(`User ${newMember.displayName} has been given the role(s): ${addedRoles.map(role => role.name).join(', ')}`);
    }
  }

  // Check if roles were removed from the member
  const removedRoles = oldMember.roles.cache.filter(role => !newMember.roles.cache.has(role.id));
  if (removedRoles.size > 0) {
    const guild = oldMember.guild;
    const modLogChannel = guild.channels.cache.find(channel => channel.name === 'modlogs');
    if (modLogChannel) {
      modLogChannel.send(`User ${newMember.displayName} has had the role(s): ${removedRoles.map(role => role.name).join(', ')} removed`);
    }
  }
});
// Nickname update listener
client.on('guildMemberUpdate', (oldMember, newMember) => {
  if (oldMember.nickname !== newMember.nickname) { // check if the nickname has changed
    const guild = oldMember.guild;
    const modLogChannel = guild.channels.cache.find(channel => channel.name === 'modlogs');
    if (modLogChannel) {
      modLogChannel.send(`User ${oldMember.displayName}'s nickname has been set to ${newMember.nickname || newMember.user.username}`);
    }
  }
});


const https = require('https');
const crypto = require('crypto');

const uploadsDir = path.join(__dirname, 'uploads');

fs.mkdirSync(uploadsDir, { recursive: true });

client.on('messageCreate', async (message) => {
  if (message.attachments.size === 0) return;

  for (const attachment of message.attachments.values()) {
    // Keep the original filename, but add a unique ID to prevent overwrites.
    const originalName = path.basename(attachment.name || 'attachment');
    const ext = path.extname(originalName);
    const name = path.basename(originalName, ext);
    const uniqueName = `${name}-${crypto.randomUUID()}${ext}`;

    const filePath = path.join(uploadsDir, uniqueName);
    const tempPath = `${filePath}.part`;

    const file = fs.createWriteStream(tempPath, { flags: 'wx' });

    https.get(attachment.url, (response) => {
      if (response.statusCode !== 200) {
        response.resume();
        file.destroy();
        fs.rm(tempPath, { force: true }, () => { });
        console.error(
          `Failed to download ${originalName}: HTTP ${response.statusCode}`
        );
        return;
      }

      response.pipe(file);

      file.on('finish', () => {
        file.close((err) => {
          if (err) {
            console.error(`Failed to close ${uniqueName}:`, err);
            return;
          }

          fs.rename(tempPath, filePath, (renameErr) => {
            if (renameErr) {
              console.error(`Failed to save ${uniqueName}:`, renameErr);
              return;
            }

            console.log(`File ${uniqueName} saved to disk.`);
          });
        });
      });

      response.on('error', (err) => {
        file.destroy();
        fs.rm(tempPath, { force: true }, () => { });
        console.error(`Download failed for ${originalName}:`, err);
      });

      file.on('error', (err) => {
        fs.rm(tempPath, { force: true }, () => { });
        console.error(`File write failed for ${uniqueName}:`, err);
      });
    }).on('error', (err) => {
      file.destroy();
      fs.rm(tempPath, { force: true }, () => { });
      console.error(`Request failed for ${originalName}:`, err);
    });
  }
});


const WINDOWS_11_REASONS = [
      'Not all programs and hardware are compatible with Windows 11.',
      'Windows 10 already works well for most users and is still supported until 2032.',
      'Windows 11 requires higher system requirements, which may not be affordable or feasible for some users.',
      'There may be bugs and issues with the initial release of Windows 11 that still need to be addressed.',
      'Some users prefer the interface and experience of Windows 10 over Windows 11.',
      'Windows 11 may introduce new or unnecessary features that some users do not want or need.',
      'Upgrading to Windows 11 may require reinstalling applications and data, which can be time-consuming and arduous for some users.',
      'Frequent UI changes can disrupt workflow habits.',
      'Start menu layout is less customizable.',
      'Taskbar has reduced functionality compared to Windows 10.',
      'Forced Microsoft account in many setups.',
      'Telemetry and data collection concerns.',
      'More aggressive update policies.',
      'Unexpected restarts after updates.',
      'Learning curve for new interface.',
      'Some legacy apps behave unpredictably.',
      'Driver support may lag for older hardware.',
      'Higher RAM usage in some cases.',
      'More background services running.',
      'Reduced control over system customization.',
      'Registry tweaks often required for basic features.',
      'Context menu requires extra clicks.',
      'File Explorer redesign not preferred by all.',
      'Inconsistent dark mode implementation.',
      'More ads/promotions in system UI.',
      'Widgets panel not useful for many users.',
      'Requires TPM 2.0 on many systems.',
      'Secure Boot requirement limits flexibility.',
      'Virtualization-based security impacts performance.',
      'Gaming performance inconsistencies reported.',
      'Older GPUs may lack optimization.',
      'Forced Edge browser integrations.',
      'Harder to set default apps.',
      'Settings app still incomplete vs Control Panel.',
      'Mixed UI design language.',
      'Reduced drag-and-drop functionality (early versions).',
      'More disk space usage.',
      'Longer update installation times.',
      'More frequent feature updates.',
      'Background indexing more aggressive.',
      'System tray changes confuse users.',
      'Bluetooth bugs reported by users.',
      'Wi-Fi instability in some builds.',
      'Printer compatibility issues.',
      'Audio driver conflicts.',
      'Sleep/hibernate issues on some systems.',
      'Battery drain on laptops.',
      'Touch UI not ideal for all devices.',
      'Multi-monitor bugs reported.',
      'Scaling issues on high-DPI displays.',
      'Window snapping not liked by everyone.',
      'Snap layouts can be intrusive.',
      'Gaming overlays conflicts.',
      'Anti-cheat compatibility issues.',
      'Legacy games may break.',
      'Reduced support for 32-bit apps long-term.',
      'More reliance on cloud services.',
      'File associations reset after updates.',
      'Settings reset unexpectedly.',
      'Network sharing issues.',
      'SMB quirks in some builds.',
      'VPN compatibility problems.',
      'Firewall resets after updates.',
      'Group policy changes affect control.',
      'Enterprise features locked behind editions.',
      'More bloatware preinstalled.',
      'Third-party antivirus conflicts.',
      'Slower boot on older hardware.',
      'Longer shutdown times reported.',
      'SSD wear concerns due to logging.',
      'Indexing affects disk performance.',
      'More services start automatically.',
      'Harder to disable features permanently.',
      'Windows Store dependency increased.',
      'App sandboxing limitations.',
      'Inconsistent notification behavior.',
      'Focus assist not always reliable.',
      'Calendar and mail integration forced.',
      'Search function sometimes slower.',
      'Web search integrated into local search.',
      'Privacy settings scattered.',
      'Updates sometimes re-enable disabled features.',
      'Driver auto-install issues.',
      'GPU scheduling bugs.',
      'Overlays causing stutter.',
      'HDR issues in some games.',
      'Color profile inconsistencies.',
      'Bluetooth audio lag issues.',
      'Microphone permission bugs.',
      'Camera access resets.',
      'Security prompts more frequent.',
      'UAC inconsistencies.',
      'App compatibility mode unreliable.',
      'Virtual machines slower on some setups.',
      'Hyper-V conflicts with other software.',
      'Docker issues reported.',
      'WSL bugs in some versions.',
      'File system bugs occasionally reported.',
      'Explorer crashes in some builds.',
      'Memory leaks reported.',
      'High CPU usage from system processes.',
      'Task Manager redesign not liked by all.',
      'Harder to access advanced tools quickly.',
      'Run dialog usage less common.',
      'Keyboard shortcuts changed or inconsistent.',
      'Accessibility features need adjustment.',
      'Narrator changes not preferred by all.',
      'Voice typing not always accurate.',
      'Language packs issues.',
      'IME bugs for some languages.',
      'Regional settings reset issues.',
      'Time sync bugs reported.',
      'Update rollback sometimes fails.',
      'Recovery tools less straightforward.',
      'Safe mode harder to access.',
      'BIOS/UEFI compatibility issues.',
      'Bootloader quirks in dual-boot setups.',
      'Linux dual-boot complications.',
      'Secure Boot conflicts with custom OS.',
      'Custom kernels unsupported.',
      'Reduced control over updates scheduling.',
      'No easy way to fully disable updates.',
      'Feature updates forced eventually.',
      'More telemetry services running.',
      'Cloud sync forced in many apps.',
      'OneDrive integration intrusive.',
      'Desktop icons may auto-sync unexpectedly.',
      'File conflicts with cloud sync.',
      'Offline usage less prioritized.',
      'Dependency on Microsoft services.',
      'Account lockouts affect system access.',
      'Passwordless login confusion.',
      'PIN login bugs reported.',
      'Windows Hello inconsistencies.',
      'Fingerprint issues on some devices.',
      'Face unlock unreliable in low light.',
      'Security patches occasionally break features.',
      'Patch Tuesday instability complaints.',
      'Rollback windows limited.',
      'Update errors hard to troubleshoot.',
      'Error codes unclear.',
      'Logs difficult to interpret.',
      'Debugging harder for average users.',
      'Power settings reset after updates.',
      'Custom power plans overridden.',
      'Fan curves affected on laptops.',
      'Thermal management issues.',
      'CPU throttling bugs reported.',
      'GPU utilization inconsistencies.',
      'Background apps harder to control.',
      'Startup apps auto-enabled sometimes.',
      'Task Scheduler changes.',
      'Services harder to manage via UI.',
      'Legacy tools deprecated.',
      'Control Panel slowly removed.',
      'Mixed settings between apps.',
      'UI animations consume resources.',
      'Transparency effects reduce performance.',
      'Rounded corners waste screen space.',
      'Compact UI options limited.',
      'Tablet mode changes not ideal.',
      'Gesture support inconsistent.',
      'Pen input bugs reported.',
      'Ink workspace removed/changed.',
      'Clipboard history bugs.',
      'Emoji panel changes not liked by all.',
      'Screenshot tool inconsistencies.',
      'Snipping tool redesign confusion.',
      'File copy speed inconsistencies.',
      'Network transfer slowdowns.',
      'SMB throttling issues.',
      'Drive mapping bugs.',
      'External drive detection issues.',
      'USB device compatibility problems.',
      'Thunderbolt issues on some systems.',
      'Docking station problems.',
      'Sleep resume bugs with peripherals.',
      'Keyboard input lag reported.',
      'Mouse acceleration issues.',
      'Gaming input delay concerns.',
      'Fullscreen optimizations problems.',
      'VSync inconsistencies.',
      'Frame pacing issues.',
      'Overlay conflicts (Discord, etc.).',
      'Driver updates break stability.',
      'Beta features pushed to stable users.',
      'Insider features leaking into release builds.',
      'Inconsistent feature rollout.',
      'A/B testing affects experience.',
      'Documentation sometimes outdated.',
      'Support articles confusing.',
      'Troubleshooter tools ineffective.',
      'System restore unreliable for some users.',
      'Backup tools limited compared to alternatives.',
      'File History changes reduce usability.',
      'Restore points disabled by default.',
      'Disk cleanup replaced by Settings UI.',
      'Advanced cleanup harder to access.',
      'Storage sense auto-deletes files.',
      'Downloads folder cleanup surprises users.',
      'Temp files mismanaged.',
      'Cache buildup issues.',
      'Edge forced updates.',
      'Browser default resets.',
      'PDF handling forced to Edge.',
      'Link handling overridden.',
      'Search results biased toward Edge.',
      'Widgets consume resources in background.',
      'News feed clutter in widgets.',
      'Weather widget inaccuracies.',
      'Taskbar widgets not removable easily (earlier builds).',
      'Start menu recommendations unwanted.',
      'Recent files exposure privacy concern.',
      'App suggestions intrusive.',
      'Preinstalled apps difficult to remove.',
      'Xbox services unnecessary for some users.',
      'Gaming services always running.',
      'Background telemetry network usage.',
      'Bandwidth usage from updates.',
      'Delivery Optimization uses network resources.',
      'Peer-to-peer update sharing concerns.',
      'Firewall prompts confusing.',
      'Network reset needed more often.',
      'Troubleshooting requires online help.',
      'Offline fixes limited.',
      'System feels less “lightweight” overall.'
    ];
client.on('messageCreate', message => {
  if (message.author.bot) return;
  const botMention = `<@${message.client.user.id}>`;
  const botMentionWithNickname = `<@!${message.client.user.id}>`;
  const content = message.content.toLowerCase();
  if (content.startsWith(`${botMention} , are you real?`) || content.startsWith(`${botMentionWithNickname} , are you real?`)) {
    const reasons = [
      'No, I am not real. I am just a bunch of code.',
      'Real as Discord JS can be.',
      'Yes, I am real in code.',
      'I am not human, but I am just a bunch of code.'
    ];
    // Choose a random reason from the array
    const randomIndex = Math.floor(Math.random() * reasons.length);
    const randomReason = reasons[randomIndex];

    // Send the random reason as a message
    message.channel.send(`${randomReason}`);
  }
});
client.on('messageCreate', message => {
  if (message.author.bot) return;
  const botMention = `<@${message.client.user.id}>`;
  const botMentionWithNickname = `<@!${message.client.user.id}>`;
  if (message.content.startsWith(`${botMention} , kys`) || message.content.startsWith(`${botMentionWithNickname} , kys`)) {
    const reasons = [
      'You kill your self.',
      'I am just bunch of code, I CANT DIE, TRUST ME.',
      'YOU DIE, I CANT DIE I AM CODE, TRUST ME.',
      'PLEASE, SWEARING is not allowed.',
      'Please leave/die, so pepole can be happy'
    ];
    // Choose a random reason from the array
    const randomIndex = Math.floor(Math.random() * reasons.length);
    const randomReason = reasons[randomIndex];

    // Send the random reason as a message
    message.channel.send(`${randomReason}`);
  }
});
const JOKES = [
  'Are you a smart fella, or a fart smella!?',
  'SteavenGamerYT.',
  '1 person was in evlator why did he go to the floor level 1? its becouse he is short.',
  'A sandwich with 10 slices of salami.',
  'no ping for me :(',
  'someone wasfasting went to kitchen and slipped on the ground , his slipper flied out,hitten a knife, theapple fallen intohismouth, thenthe knifefallenonpizza so it cut it midflyandwentintohismouth thenacokehitten by a flyerwentintohisthrought andthen called scholarif he ruinedhisfast or itshalalto continue fasting',
  'there was 2 none Muslims in desert city. they found a mosque and they decided to go to visit it to get food and care. so person A said I will say that my name is Ahmed instead of David to get food and care. person B said I will keep my name as it is (John). person A said bro they wont give you a thing and copy my trick. Person B refused and told him that he will keep it as it is. when they entered the mosque they asked for there names. and they gave person B (john) food and water. and when person A asked for food and water, they said "oh good one Ahmed (good joke), we are in Ramadan brother you forgot?"'
];

function getRandomJoke() {
  const randomIndex = Math.floor(Math.random() * JOKES.length);
  return JOKES[randomIndex];
}

client.on('messageCreate', message => {
  if (message.author.bot) return;
  const botMention = `<@${message.client.user.id}>`;
  const botMentionWithNickname = `<@!${message.client.user.id}>`;
  if (
    message.content.startsWith(`${botMention} tell me a joke`) ||
    message.content.startsWith(`${botMentionWithNickname} tell me a joke`)
  ) {
    message.channel.send(getRandomJoke());
  }
});

client.on('messageCreate', message => {
  // 1. Ignore bot messages to prevent infinite loops
  if (message.author.bot) return;

  // 2. Define msgContent (make sure you have this!)
  const msgContent = message.content.toLowerCase();

  // 3. Define the bot mentions IN HERE, where "message" exists
  const botMention = `<@${message.client.user.id}>`;
  const botMentionWithNickname = `<@!${message.client.user.id}>`;

  // 4. Your commands
  if (msgContent.includes(`${botMention} , will this work`) || msgContent.includes(`${botMentionWithNickname} , will this work`)) {
    message.reply('https://tryitands.ee');
  }

  if (msgContent.includes(`${botMention} , will this linux work`) || msgContent.includes(`${botMentionWithNickname} , will this linux work`)) {
    message.channel.send({
      files: ['./linuxitandsee.mp4']
    });
  }

  if (msgContent === 'gofy a phone') {
    message.reply('https://www.youtube.com/shorts/i2--25-N3vs');
  }

  // Any other message code you had goes here...

}); // <-- This is the closing bracket for the messageCreate event

client.on('messageCreate', (message) => {
  // Ignore bots and DMs
  if (message.author.bot || !message.guild) return;

  if (message.content.includes('@someone')) {
    // 1. Block if message contains swears or excessive caps (unless in exempt channel)
    if (!isFilterExemptChannel(message.channel.id) && (containsSwear(message.content) || hasExcessiveCaps(message.content))) return;

    const membersArray = Array.from(message.guild.members.cache.values());

    if (membersArray.length === 0) {
      message.channel.send("No members found in the guild.");
      return;
    }

    // 2. Defang @everyone, @here, and role mentions (<@&id>) in the text
    let content = message.content
      .replace(/@everyone/gi, '@\u200beveryone')
      .replace(/@here/gi, '@\u200bhere')
      .replace(/<@&\d+>/g, '@deleted-role');

    // 3. Replace up to 5 instances of @someone with random members
    for (let i = 0; i < 5; i++) {
      if (content.includes('@someone')) {
        const randomIndex = Math.floor(Math.random() * membersArray.length);
        const randomMember = membersArray[randomIndex];

        const mentionString = `<@${randomMember.user.id}>`;
        content = content.replace('@someone', mentionString);
      } else {
        break;
      }
    }

    // 4. Delete the original message safely
    message.delete().catch(console.error);

    const response = `<@${message.author.id}> said: ${content}`;

    // 5. Send the message with allowedMentions locked down to ONLY user pings
    message.channel.send({
      content: response,
      allowedMentions: {
        parse: ['users'], // ONLY allows user mentions; completely disables @everyone, @here, and roles
      }
    }).catch(console.error);
  }
});

client.on('messageCreate', (message) => {
  // Ignore bots and DMs
  if (message.author.bot || !message.guild) return;

  if (/\bafk\b/i.test(message.content)) {
    // 1. Block if message contains swears or excessive caps (unless in exempt channel)
    if (!isFilterExemptChannel(message.channel.id) && (containsSwear(message.content) || hasExcessiveCaps(message.content))) return;

    // 2. Defang @everyone, @here, and role mentions (<@&id>) in the text
    let content = message.content
      .replace(/\bafk\b/gi, '')
      .replace(/@everyone/gi, '@\u200beveryone')
      .replace(/@here/gi, '@\u200bhere')
      .replace(/<@&\d+>/g, '@deleted-role');

    // 3. Delete the original message safely
    message.delete().catch(console.error);

    const response = `Uh bruh He have went afk, <@${message.author.id}> said: ${content}`;

    // 4. Send the message with allowedMentions locked down to ONLY user pings
    message.channel.send({
      content: response,
      allowedMentions: {
        parse: ['users'], // ONLY allows user mentions; completely disables @everyone, @here, and roles
      }
    }).catch(console.error);
  }
});

client.on('messageCreate', (message) => {
  // Ignore bots and DMs
  if (message.author.bot || !message.guild) return;

  if (/\bbrb\b/i.test(message.content)) {
    // 1. Block if message contains swears or excessive caps (unless in exempt channel)
    if (!isFilterExemptChannel(message.channel.id) && (containsSwear(message.content) || hasExcessiveCaps(message.content))) return;

    // 2. Defang @everyone, @here, and role mentions (<@&id>) in the text
    let content = message.content
      .replace(/\bbrb\b/gi, '')
      .replace(/@everyone/gi, '@\u200beveryone')
      .replace(/@here/gi, '@\u200bhere')
      .replace(/<@&\d+>/g, '@deleted-role');

    // 3. Delete the original message safely
    message.delete().catch(console.error);

    const response = `brb? brb? BRAB BRAB, he dont do brb, because its haram, <@${message.author.id}> said: ${content}`;

    // 4. Send the message with allowedMentions locked down to ONLY user pings
    message.channel.send({
      content: response,
      allowedMentions: {
        parse: ['users'], // ONLY allows user mentions; completely disables @everyone, @here, and roles
      }
    }).catch(console.error);
  }
});

client.on('messageCreate', async (message) => {
  // Ignore bots and DMs
  if (message.author.bot || !message.guild) return;

  const adminPermission = message.member?.permissions?.has(PermissionsBitField.Flags.Administrator) ?? false;

  if (
    message.channel.name === 'general-no-chat' &&
    !adminPermission &&
    message.author.id !== client.user.id
  ) {
    // Block if message contains swears or excessive caps (handled by moderation filter)
    if (containsSwear(message.content) || hasExcessiveCaps(message.content)) return;

    message.delete().catch(console.error);
    const userTag = `<@${message.author.id}>`;

    // Replace @everyone and @here with something that won't trigger the mentions
    const sanitizedContent = message.content
      .replace(/@everyone/gi, '@\u200beveryone')
      .replace(/@here/gi, '@\u200bhere')
      .replace(/<@&\d+>/g, '@deleted-role');

    // Split the message content into chunks of 2000 characters or less
    const messageChunks = sanitizedContent.match(/.{1,2000}/g);

    if (messageChunks) {
      for (const chunk of messageChunks) {
        await message.channel.send({
          content: `${userTag} said: ${chunk}`,
          allowedMentions: {
            parse: ['users'], // ONLY allows user mentions; completely disables @everyone, @here, and roles
          }
        }).catch(console.error);
      }
    }
  }
});


client.on('messageCreate', async (message) => {
  if (
    !message.author.bot && // Ignore bot messages
    message.content.toLowerCase() === 'can we make the bot racist and offensive?'
  ) {
    message.reply('no');
  }
});

// Map emojis to the role IDs from your .env
const colorRoles = {
  '🌲': process.env.ROLE_FOREST_GREEN_ID,
  '🍏': process.env.ROLE_LIME_GREEN_ID,
  '🩸': process.env.ROLE_BLOOD_RED_ID,
  '⚡': process.env.ROLE_PIKACHU_ID,
  '🌸': process.env.ROLE_SHROOM_PINK_ID,
  '🔮': process.env.ROLE_PASTEL_PURPLE_ID,
  '🃏': process.env.ROLE_JOKER_PURPLE_ID,
  '🧀': process.env.ROLE_GAWDY_YELLOW_ID,
  '⚪': process.env.ROLE_BRIGHT_WHITE_ID,
  '⚫': process.env.ROLE_DARK_BLACK_ID,
  '🌺': process.env.ROLE_PROBABLY_MAGENTA_ID,
  '💙': process.env.ROLE_GOOD_BLUE_ID,
  '💎': process.env.ROLE_ROYAL_BLUE_ID,
  '🌊': process.env.ROLE_OCEAN_TEAL_ID,
  '🍊': process.env.ROLE_NEON_BROWN_ID,
  '💩': process.env.ROLE_DISGUSTING_BROWN_ID,
  '🍇': process.env.ROLE_VEXBOLTS_VIOLET_ID,
};

// Map emojis to the OS role IDs from your .env
const osRoles = {
  '🪟': process.env.ROLE_WINDOWS_ID,
  '🐧': process.env.ROLE_OTHER_LINUX_ID,
  '🔼': process.env.ROLE_ARCH_ID,
  '🌀': process.env.ROLE_DEBIAN_ID,
  '🍎': process.env.ROLE_MAC_OS_ID,
  '🕳️': process.env.ROLE_VOID_ID,
  '🎩': process.env.ROLE_FEDORA_ID,
  '🟣': process.env.ROLE_GENTOO_ID,
  '👑': process.env.ROLE_STEAVENLINUX_ID,
  '⛑️': process.env.ROLE_REDHAT_ID,
  '🦎': process.env.ROLE_OPENSUSE_ID,
  '❄️': process.env.ROLE_NIXOS_ID,
  '😈': process.env.ROLE_BSD_ID,
};

async function sendOrUpdateColorsMessage(messageId) {
  const channel =
    client.channels.cache.get(RectonRolesChannelId) ||
    await client.channels.fetch(RectonRolesChannelId).catch(() => null);

  if (!channel || !channel.isTextBased()) {
    return { ok: false, message: 'Could not find the reaction roles channel. Check RECTON_ROLES_CHANNEL_ID in your .env.' };
  }

  const embed = new EmbedBuilder()
    .setTitle('🎨 Choose Your Color')
    .setDescription(
      'React to this message to get a color role!\n\n' +
      '🌲 - Forest Green\n' +
      '🍏 - Lime Green\n' +
      '🩸 - Blood Red\n' +
      '⚡ - Pikachu color\n' +
      '🌸 - Shroom Pink\n' +
      '🔮 - Pastel Purple\n' +
      '🃏 - Joker Purple\n' +
      '🧀 - Gawdy Yellow\n' +
      '⚪ - Bright White\n' +
      '⚫ - Dark Black\n' +
      '🌺 - Probably Magenta\n' +
      '💙 - Good Blue\n' +
      '💎 - Royal Blue\n' +
      '🌊 - Ocean Teal\n' +
      '🍊 - Neon Brown\n' +
      '💩 - Disgusting Brown\n' +
      '🍇 - Vexbolts Violet'
    )
    .setColor('#0099ff');

  let reactionMessage;
  let statusMessage;

  if (messageId) {
    try {
      reactionMessage = await channel.messages.fetch(messageId);
      await reactionMessage.edit({ embeds: [embed] });
      statusMessage = `Color reaction message successfully updated in <#${channel.id}>!`;
    } catch (error) {
      return { ok: false, message: "Could not find a message with that ID. Make sure it's in the reaction roles channel." };
    }
  } else {
    try {
      reactionMessage = await channel.send({ embeds: [embed] });
      statusMessage = `Color reaction message successfully sent to <#${channel.id}>!`;
    } catch (error) {
      console.error('Failed to send color reaction message:', error);
      return { ok: false, message: `Failed to send color reaction message to <#${channel.id}>.` };
    }
  }

  // Add the reactions to the message (it will skip ones that are already there)
  const emojis = ['🌲', '🍏', '🩸', '⚡', '🌸', '🔮', '🃏', '🧀', '⚪', '⚫', '🌺', '💙', '💎', '🌊', '🍊', '💩', '🍇'];
  for (const emoji of emojis) {
    await reactionMessage.react(emoji).catch(() => { });
  }

  return { ok: true, message: statusMessage };
}

async function sendOrUpdateOsesMessage(messageId) {
  const channel =
    client.channels.cache.get(RectonRolesChannelId) ||
    await client.channels.fetch(RectonRolesChannelId).catch(() => null);

  if (!channel || !channel.isTextBased()) {
    return { ok: false, message: 'Could not find the reaction roles channel. Check RECTON_ROLES_CHANNEL_ID in your .env.' };
  }

  const embed = new EmbedBuilder()
    .setTitle('💻 Choose Your OS')
    .setDescription(
      'React to this message to get an OS role!\n\n' +
      '🪟 - Windows\n' +
      '🐧 - Other Linux\n' +
      '🔼 - Arch\n' +
      '🌀 - Debian\n' +
      '🍎 - Mac OS\n' +
      '🕳️ - Void\n' +
      '🎩 - Fedora\n' +
      '🟣 - Gentoo\n' +
      '👑 - SteavenLinux\n' +
      '⛑️ - RedHat\n' +
      '🦎 - OpenSUSE\n' +
      '❄️ - NixOS\n' +
      '😈 - BSD'
    )
    .setColor('#0099ff');

  let reactionMessage;
  let statusMessage;

  if (messageId) {
    try {
      reactionMessage = await channel.messages.fetch(messageId);
      await reactionMessage.edit({ embeds: [embed] });
      statusMessage = `OS reaction message successfully updated in <#${channel.id}>!`;
    } catch (error) {
      return { ok: false, message: "Could not find a message with that ID. Make sure it's in the reaction roles channel." };
    }
  } else {
    try {
      reactionMessage = await channel.send({ embeds: [embed] });
      statusMessage = `OS reaction message successfully sent to <#${channel.id}>!`;
    } catch (error) {
      console.error('Failed to send OS reaction message:', error);
      return { ok: false, message: `Failed to send OS reaction message to <#${channel.id}>.` };
    }
  }

  // Add the reactions to the message (it will skip ones that are already there)
  const emojis = ['🪟', '🐧', '🔼', '🌀', '🍎', '🕳️', '🎩', '🟣', '👑', '⛑️', '🦎', '❄️', '😈'];
  for (const emoji of emojis) {
    await reactionMessage.react(emoji).catch(() => { });
  }

  return { ok: true, message: statusMessage };
}

function buildInfoPayload() {
  const embed = new EmbedBuilder()
    .setTitle('ℹ️ Welcome to Steaven Universe!')
    .setDescription(
      'Welcome to the official **SteavenGamerYT** community — a place for Linux, tech, gaming, Minecraft, and hanging out with fellow tech enthusiasts!'
    )
    .setColor('#0099ff')
    .addFields(
      {
        name: '📌 Getting Started',
        value:
          `• Read the server rules in <#${RULES_CHANNEL_ID}>\n` +
          `• Pick your **Color** & **OS** self-roles in <#${RectonRolesChannelId || '1586773333255655466'}>\n` +
          '• Want to contribute or help out? Check <#1586773331078549664>'
      },
      {
        name: '💬 Community Channels',
        value:
          `• <#${GENERAL_CHANNEL_ID || '1586773355451908100'}> — Main server chat & hangout\n` +
          '• <#1586773360711307298> — Get help with Linux, Windows, macOS & hardware\n' +
          '• <#1586773358152917013> — Minecraft discussions & server chat\n' +
          '• <#1586773362313531644> — Share screenshots, memes, and videos\n' +
          '• <#1586773363290939455> — Run and test bot commands'
      },
      {
        name: '🎬 Content',
        value:
          '• **Uploads & Streams:** <#1586773334950158438> • <#1586773351681097942> • <#1586773350489923664>'
      },
      {
        name: '🤖 Server Bots',
        value:
          '• **OMG Everything** — Moderation, reaction roles, utilities & fun commands (use `/help`)\n' +
          '• **OMG Music** — Music playback in voice channels\n' +
          '• **OMG AI** — AI assistant\n' +
          `• Bot status & logs: <#${OMG_BOTS_CHANNEL_ID || '1586773332253089854'}>`
      },
      {
        name: '🛡️ Friendly Role & Support',
        value:
          '• Keep chat clean (no swearing or excessive caps) to earn and keep the **Friendly** role.\n' +
          '• Need assistance? Reach out to a **Helper**, **Moderator**, or **Admin**.'
      }
    )
    .setFooter({
      text: 'Steaven Universe • Enjoy your stay!'
    });

  return { embeds: [embed] };
}

async function sendOrUpdateInfoMessage(channelId = INFO_CHANNEL_ID, messageId) {
  const channel =
    client.channels.cache.get(channelId) ||
    await client.channels.fetch(channelId).catch(() => null);

  if (!channel || !channel.isTextBased()) {
    return {
      ok: false,
      message: `Could not find the info channel (${channelId}). Check INFO_CHANNEL_ID in your .env.`
    };
  }

  const payload = buildInfoPayload();

  if (messageId) {
    try {
      const existingMessage = await channel.messages.fetch(messageId);
      await existingMessage.edit(payload);
      return { ok: true, message: `Info message successfully updated in <#${channel.id}>!` };
    } catch (error) {
      return {
        ok: false,
        message: 'Could not find a message with that ID in the info channel.'
      };
    }
  }

  try {
    await channel.send(payload);
    return { ok: true, message: `Info message successfully sent to <#${channel.id}>!` };
  } catch (error) {
    console.error('Failed to send info message:', error);
    return {
      ok: false,
      message: `Failed to send info message to <#${channel.id}>. Make sure the bot has permission to send messages there.`
    };
  }
}

function buildRulesPayload() {
  const embed = new EmbedBuilder()
    .setTitle('📜 Steaven Universe — Server Rules')
    .setDescription(
      'Welcome to **Steaven Universe**! Please read and follow these rules to keep the community fun, safe, and welcoming for everyone.'
    )
    .setColor('#5865F2')
    .addFields(
      {
        name: '1. Be Respectful & Friendly',
        value: 'Treat all members and staff with respect. Harassment, bullying, hate speech, racism, discrimination, or personal attacks are strictly prohibited.'
      },
      {
        name: '2. No Swearing or Filter Bypassing',
        value: 'Keep chat clean and family-friendly. Swearing, slurs, or attempting to bypass the filter (leetspeak, spacing, lookalike characters) will delete your message and remove your **Friendly** role until you send 3 clean messages.'
      },
      {
        name: '3. Strictly No NSFW / 18+ Content',
        value: 'Do not post sexually explicit, adult, gore, or suggestive text, images, videos, links, or profile content anywhere in the server.'
      },
      {
        name: '4. No Spam or Excessive Caps',
        value: 'Avoid message flooding, mass pings, and shouting in ALL CAPS. Messages with excessive caps are automatically removed and reset your **Friendly** role.'
      },
      {
        name: '5. No Unauthorized Links or Self-Promotion',
        value: 'Do not post unsolicited ads, server invites, scams, or random links. Only approved technical/media domains (Linux & OS wikis, GitHub, YouTube, etc.) are allowed for regular members.'
      },
      {
        name: '6. Use the Right Channels',
        value: 'Keep topics in their proper channels (e.g., tech questions in `#tech-support`, media in `#media`, bot commands in `#bot-spam`, and self-roles in `#reacton-roles`).'
      },
      {
        name: '7. No Impersonation, Doxxing, or Malware',
        value: 'Never impersonate staff or other users, share private/personal information, or distribute malicious links or files.'
      },
      {
        name: '8. Listen to Staff & Follow Discord ToS',
        value: 'Respect decisions made by Moderators, Admins, and Owners. You must also follow [Discord\'s Terms of Service](https://discord.com/terms) and [Community Guidelines](https://discord.com/guidelines).'
      }
    )
    .setFooter({
      text: 'Breaking the rules may result in a warning, Quarantine, kick, or ban.'
    });

  return { embeds: [embed] };
}

async function sendOrUpdateRulesMessage(channelId = RULES_CHANNEL_ID, messageId) {
  const channel =
    client.channels.cache.get(channelId) ||
    await client.channels.fetch(channelId).catch(() => null);

  if (!channel || !channel.isTextBased()) {
    return {
      ok: false,
      message: `Could not find the rules channel (${channelId}). Check RULES_CHANNEL_ID in your .env.`
    };
  }

  const payload = buildRulesPayload();

  if (messageId) {
    try {
      const existingMessage = await channel.messages.fetch(messageId);
      await existingMessage.edit(payload);
      return { ok: true, message: `Rules message successfully updated in <#${channel.id}>!` };
    } catch (error) {
      return {
        ok: false,
        message: 'Could not find a message with that ID in the rules channel.'
      };
    }
  }

  try {
    await channel.send(payload);
    return { ok: true, message: `Rules message successfully sent to <#${channel.id}>!` };
  } catch (error) {
    console.error('Failed to send rules message:', error);
    return {
      ok: false,
      message: `Failed to send rules message to <#${channel.id}>. Make sure the bot has permission to send messages there.`
    };
  }
}

function buildVerificationPayload() {
  const embed = new EmbedBuilder()
    .setTitle('✅ Server Verification')
    .setDescription(
      'Welcome to the server!\n\n' +
      'Click the **Verify** button below to verify yourself and gain access to the rest of the server.'
    )
    .setColor('#57F287');

  const verifyButton = new ButtonBuilder()
    .setCustomId(VERIFY_BUTTON_ID)
    .setLabel('Verify')
    .setEmoji('✅')
    .setStyle(ButtonStyle.Success);

  const row = new ActionRowBuilder().addComponents(verifyButton);
  return { embeds: [embed], components: [row] };
}

async function sendOrUpdateVerificationMessage(messageId) {
  const channel =
    client.channels.cache.get(VERIFY_CHANNEL_ID) ||
    await client.channels.fetch(VERIFY_CHANNEL_ID).catch(() => null);

  if (!channel || !channel.isTextBased()) {
    return {
      ok: false,
      message: `Could not find the verification channel (${VERIFY_CHANNEL_ID}). Check VERIFY_CHANNEL_ID in your .env.`
    };
  }

  const payload = buildVerificationPayload();

  if (messageId) {
    try {
      const existingMessage = await channel.messages.fetch(messageId);
      await existingMessage.edit(payload);
      return { ok: true, message: `Verification message successfully updated in <#${channel.id}>!` };
    } catch (error) {
      return {
        ok: false,
        message: "Could not find a message with that ID in the verification channel."
      };
    }
  }

  try {
    await channel.send(payload);
    return { ok: true, message: `Verification message successfully sent to <#${channel.id}>!` };
  } catch (error) {
    console.error('Failed to send verification message:', error);
    return {
      ok: false,
      message: `Failed to send verification message to <#${channel.id}>. Make sure the bot has permission to send messages there.`
    };
  }
}

async function getMemberRole(guild) {
  if (!guild) return null;
  if (ROLE_MEMBER_ID) {
    const cachedRole = guild.roles.cache.get(ROLE_MEMBER_ID);
    if (cachedRole) return cachedRole;
    try {
      const fetchedRole = await guild.roles.fetch(ROLE_MEMBER_ID);
      if (fetchedRole) return fetchedRole;
    } catch (_) { }
  }

  let role = guild.roles.cache.find(r => r.name.toLowerCase() === 'member');
  if (!role) {
    try {
      const fetchedRoles = await guild.roles.fetch();
      if (fetchedRoles) {
        role = fetchedRoles.find(r => r.name.toLowerCase() === 'member');
      }
    } catch (_) { }
  }
  return role || null;
}

// Handle verification button clicks
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return;
  if (interaction.customId !== VERIFY_BUTTON_ID) return;
  if (!interaction.guild) return;

  const member =
    interaction.member && interaction.member.roles?.cache
      ? interaction.member
      : await interaction.guild.members.fetch(interaction.user.id).catch(() => null);

  if (!member) {
    return interaction.reply({
      content: 'Could not find your server membership. Please try again.',
      flags: MessageFlags.Ephemeral
    });
  }

  const memberRole = await getMemberRole(interaction.guild);
  if (!memberRole) {
    return interaction.reply({
      content: 'Verification role is not configured properly. Please contact an admin.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (member.roles.cache.has(memberRole.id)) {
    return interaction.reply({
      content: 'You are already verified!',
      flags: MessageFlags.Ephemeral
    });
  }

  try {
    await member.roles.add(memberRole, 'Verified via verification button');
    return interaction.reply({
      content: '✅ You have been verified and given the Member role! Welcome to the server.',
      flags: MessageFlags.Ephemeral
    });
  } catch (error) {
    console.error(`Failed to assign Member role (${memberRole.name}) to ${member.user?.tag || member.id}:`, error);
    const botMember = interaction.guild.members.me;
    if (botMember && botMember.roles.highest.position <= memberRole.position) {
      console.error(`[ROLE HIERARCHY ERROR] The bot's highest role (${botMember.roles.highest.name}) is lower than or equal to Member role (${memberRole.name}). Please move the bot's role above "${memberRole.name}" in Server Settings > Roles.`);
    }
    return interaction.reply({
      content: 'I could not verify you due to a permissions issue. Please contact an admin.',
      flags: MessageFlags.Ephemeral
    });
  }
});

// Give role on reaction add
client.on('messageReactionAdd', async (reaction, user) => {
  if (user.bot) return;
  if (reaction.partial) await reaction.fetch().catch(console.error);
  if (reaction.message.partial) await reaction.message.fetch().catch(console.error);
  if (reaction.message.channel.id !== RectonRolesChannelId) return;

  const emoji = reaction.emoji.name;
  const roleId = colorRoles[emoji] || osRoles[emoji];
  if (!roleId) return;

  const member = await reaction.message.guild.members.fetch(user.id).catch(console.error);
  if (member) {
    await member.roles.add(roleId).catch(console.error);
  }
});

// Remove role on reaction remove
client.on('messageReactionRemove', async (reaction, user) => {
  if (user.bot) return;
  if (reaction.partial) await reaction.fetch().catch(console.error);
  if (reaction.message.partial) await reaction.message.fetch().catch(console.error);
  if (reaction.message.channel.id !== RectonRolesChannelId) return;

  const emoji = reaction.emoji.name;
  const roleId = colorRoles[emoji] || osRoles[emoji];
  if (!roleId) return;

  const member = await reaction.message.guild.members.fetch(user.id).catch(console.error);
  if (member) {
    await member.roles.remove(roleId).catch(console.error);
  }
});

client.login(process.env.TOKEN)
