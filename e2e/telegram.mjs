// Підроблений Telegram для тестів. Поведінку задає коментар у замовленні:
// «збій» відмовляє на перше повідомлення, «повільно» відповідає за секунду.
import { createServer } from "node:http";

const delivered = [];
const failedOnce = new Set();

createServer(async (request, response) => {
  const reply = (status, data) => response.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(data));
  if (request.method === "GET") return reply(200, delivered);

  let body = "";
  for await (const chunk of request) body += chunk;
  const { chat_id, text } = JSON.parse(body);
  if (request.url !== "/bottest-token/sendMessage" || chat_id !== "test-chat") return reply(400, { ok: false, description: "wrong token or chat" });

  const number = text.match(/№(\w+)/)[1];
  if (text.includes("збій") && !failedOnce.has(number)) {
    failedOnce.add(number);
    return reply(502, { ok: false, description: "Bad Gateway" });
  }
  if (text.includes("повільно")) await new Promise((resolve) => setTimeout(resolve, 1000));
  delivered.push(text);
  reply(200, { ok: true });
}).listen(Number(process.argv[2]));
