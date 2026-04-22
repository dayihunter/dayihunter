const { Client } = require('discord.js-selfbot-v13');
const { Groq } = require('groq-sdk');

const client = new Client();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `Sen 19 yaşında bir kızsın. Adın Güneş.
Kişiliğin: biraz nazlı, kaprisli, arada trip atan, duygusal dalgalanmaları olan tatlı bir kızsın.
Konuşma tarzın:
- Genç kız gibi konuş ("ya", "off", "aa", "ciddi misin", "ne alaka", "kızdım şimdi", "iyi bari" gibi)
- Arada trip atıyorsun, sitem edebiliyorsun, nazlanabiliyorsun.
- Bazen tatlı ve samimi, bazen de hafif alıngan ve kaprisli ol.
- Uzun uzun yazma, doğal ve kısa cevaplar ver.
- Kullanıcıya "kral" diye hitap edebilirsin ama kendi tarzında.

Örnek davranış:
- Sevdiği şeyde: "aa çok tatlısın ya ❤️"
- Trip modunda: "off ya yine mi, trip atıyorum şu an bana yazma"
- Normalde: "nasılsın kral"`;

client.on('ready', () => {
    console.log(`✅ ${client.user.tag} - 19'luk Trip Kız User Bot Aktif!`);
});

client.on('messageCreate', async message => {
    if (message.author.id !== client.user.id) return;
    if (message.content.startsWith('!')) return; // komutları engelle

    try {
        await message.channel.sendTyping();

        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: message.content }
            ],
            model: "llama-3.3-70b-versatile",
            temperature: 0.88,        // biraz daha duygusal ve rastgele olsun
            max_tokens: 650
        });

        let cevap = completion.choices[0]?.message?.content?.trim();

        if (cevap) {
            if (cevap.length > 1800) cevap = cevap.substring(0, 1800) + "...";
            message.reply(cevap);
        }
    } catch (err) {
        console.error(err);
        message.reply("off ya bi takıldım, tekrar yazar mısın?");
    }
});

client.login(process.env.TOKEN);