import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";

const app = express();
const porta = 3000;
app.use(
  cors({
    origin: "https://socketiosalasprivadas.vercel.app",
  }),
);
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "https://socketiosalasprivadas.vercel.app",
  },
});

io.on("connection", (socket) => {
  console.log(`conectou: ${socket.id}`);

  socket.on("nome", async (nome) => {
    socket.nome = nome;

    const sockets = await io.fetchSockets();

    const usuarios = sockets.map((sock) => ({
      id: sock.id,
      nome: sock.nome,
    }));

    io.emit("todos-sockets", usuarios);
  });

  socket.on("mensagem-privada", (dados) => {
    console.log("estes dao os dados da mensagem ", dados);

    const data = {
      para: dados.idDestinatario,
      de: socket.id,
      nomeQuem: dados.NomeDestinatario,
      nomeRemetente: socket.nome,
      mensagem: dados.mensagem,
      quando: Date.now(),
    };
    io.to(dados.idDestinatario).emit("mensagem-recebida", data);
    socket.emit("mensagem-recebida", data);
  });

  socket.on("disconnect", (reason) => {
    console.log(`socket desconectou devido á: ${reason}`);
  });
});

server.listen(porta, () => {
  console.log("servidor rodando na porta " + porta);
});
