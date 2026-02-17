const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion } = require("@whiskeysockets/baileys");
const pino = require("pino");

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session_auth');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        logger: pino({ level: "fatal" }),
        auth: state,
        browser: ["Mac OS", "Safari", "10.15.7"]
    });

    if (!sock.authState.creds.registered) {
        let phoneNumber = "201096422855"; // رقمك متسجل هنا جاهز
        
        setTimeout(async () => {
            try {
                let code = await sock.requestPairingCode(phoneNumber);
                console.log("\n======================================");
                console.log("🔥 كود الربط الخاص بك هو: " + code);
                console.log("======================================\n");
            } catch (err) {
                console.log("❌ فشل طلب الكود، جرب تشغل تاني.");
            }
        }, 3000);
    }

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const from = msg.key.remoteJid;
        const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || "").toLowerCase();

        if (text === 'رمضان') {
            await sock.sendMessage(from, { text: "🌙 أهلاً بك! البوت شغال يا بطل.\n1️⃣ الإمساكية\n2️⃣ الأذكار" });
        }
    });

    sock.ev.on('connection.update', (update) => {
        const { connection } = update;
        if (connection === 'open') console.log('\n✅ مبروك! البوت اتصل بنجاح دلوقتي.');
        if (connection === 'close') startBot();
    });
}
startBot();
