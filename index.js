const { 
  Client, 
  GatewayIntentBits, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  Events, 
  REST, 
  Routes 
} = require('discord.js');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages
  ]
});

// ---------- SLASH COMMAND DEPLOY ----------
const commands = [
  {
    name: 'verify',
    description: 'Verify yourself to get access to the server',
  },
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log('Refreshing slash commands...');
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );
    console.log('Slash commands registered!');
  } catch (error) {
    console.error(error);
  }
})();

// ---------- BOT READY ----------
client.once(Events.ClientReady, () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

// ---------- INTERACTIONS ----------
client.on(Events.InteractionCreate, async (interaction) => {
  try {
    // --- Slash Command ---
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === 'verify') {
        const embed = new EmbedBuilder()
          .setTitle('Welcome to Steal A Brainrot Rewards | ✨EVENT✨')
          .setDescription(
            'Click the button below to **Verify with RoVer** and gain access to the rest of the server.'
          )
          .setColor(0x00FF00)
          .setTimestamp();

        const verifyButton = new ButtonBuilder()
          .setLabel('Verify with RoVer')
          .setStyle(ButtonStyle.Success)
          .setCustomId('server_verify_button');

        const helpButton = new ButtonBuilder()
          .setLabel('Need Help?')
          .setStyle(ButtonStyle.Link)
          .setURL('https://youtu.be/NBio9CaQqJs?si=ZGPE3axn4dFQKPnN');

        const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

        await interaction.reply({ embeds: [embed], components: [row] });
      }
    }

    // --- Button Clicks ---
    if (interaction.isButton()) {
      const replyEmbed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setDescription(
          `You are not verified with **RoVer!**\n\nYou can verify by going to [**this link**](https://ro-verify-sabtraders.netlify.app/)`
        );

      // Check if interaction is in DM or server
      if (interaction.channel.type === 1) { // DM
        await interaction.reply({ embeds: [replyEmbed] });
      } else {
        await interaction.reply({ embeds: [replyEmbed], ephemeral: true });
      }
    }
  } catch (error) {
    console.error('Error handling interaction:', error);
  }
});

// ---------- DM NEW MEMBERS ----------
client.on(Events.GuildMemberAdd, async (member) => {
  try {
    const dmEmbed = new EmbedBuilder()
      .setColor(0x00FF00)
      .setTitle('Hello!')
      .setDescription(
        'You must have the @Verified role to join this community.\n\nClick on the green button below to verify yourself and get access.'
      );

    const verifyButton = new ButtonBuilder()
      .setLabel('Verify with RoVer')
      .setStyle(ButtonStyle.Success)
      .setCustomId('dm_verify_button');

    const helpButton = new ButtonBuilder()
      .setLabel('Need Help?')
      .setStyle(ButtonStyle.Link)
      .setURL('https://youtu.be/NBio9CaQqJs?si=ZGPE3axn4dFQKPnN');

    const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

    await member.send({ embeds: [dmEmbed], components: [row] });
  } catch (error) {
    console.log(`❗ Could not DM ${member.user.tag}`);
  }
});

client.login(process.env.TOKEN);