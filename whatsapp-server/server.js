
import express from "express";
import cors from "cors";
import QRCode from "qrcode";
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from "@whiskeysockets/baileys";

import fs from "fs";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const API_SECRET = process.env.API_SECRET;

let status = "desconectado";
let qrCode = null;
let socket = null;
let iniciando = false;

app.get("/", (req, res) => {
  res.send("Servidor Gonçalves WhatsApp funcionando!");
});

// Protege os dados de conexão e o QR Code
app.use("/api", (req, res, next) => {
  if (!API_SECRET) {
    return res.status(503).json({
      erro: "Configure API_SECRET no servidor."
    });
  }

  if (req.headers.authorization !== `Bearer ${API_SECRET}`) {
    return res.status(401).json({
      erro: "Acesso não autorizado."
    });
  }

  next();
});

// Consulta o estado da conexão
app.get("/api/status", (req, res) => {
  res.json({
    status,
    qrCode
  });
});

// Inicializa a conexão
async function conectarWhatsApp() {
  if (iniciando) return;

  iniciando = true;

  try {
    const pasta = process.env.AUTH_DIR || "./auth";

    fs.mkdirSync(pasta, { recursive: true });

    const { state, saveCreds } =
      await useMultiFileAuthState(pasta);

    socket = makeWASocket({
      auth: state,
      printQRInTerminal: false,
      browser: ["Goncalves Controle", "Chrome", "1.0.0"]
    });

    socket.ev.on("creds.update", saveCreds);

    socket.ev.on("connection.update", async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        qrCode = await QRCode.toDataURL(qr);
        status = "aguardando_qr";
        console.log("Novo QR Code gerado.");
      }

      if (connection === "open") {
        status = "conectado";
        qrCode = null;
        console.log("WhatsApp conectado!");
      }

      if (connection === "close") {
        status = "desconectado";
        qrCode = null;

        const codigo =
          lastDisconnect?.error?.output?.statusCode;

        if (codigo !== DisconnectReason.loggedOut) {
          setTimeout(() => {
            iniciando = false;
            conectarWhatsApp();
          }, 5000);
        } else {
          console.log("WhatsApp desconectado. Faça uma nova conexão.");
          iniciando = false;
        }
      }
    });

  } catch (erro) {
    console.error("Erro ao conectar:", erro);
    status = "erro";
    iniciando = false;
  }
}

app.listen(PORT, () => {
  console.log(`Servidor iniciado na porta ${PORT}`);
  conectarWhatsApp();
});
