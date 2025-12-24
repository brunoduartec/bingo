// Handlers com DynamoDB (pay-per-use). Tabelas via env:
// GAMES_TABLE, DRAWS_TABLE
const crypto = require("crypto");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  QueryCommand,
  UpdateCommand,
  ScanCommand,
} = require("@aws-sdk/lib-dynamodb");

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const GAMES_TABLE = process.env.GAMES_TABLE;
const DRAWS_TABLE = process.env.DRAWS_TABLE;

exports.createGame = async (event) => {
  const body = safeJson(event.body);
  const name = body?.name || "Jogo";
  const prize = body?.prize || "Prêmio";
  const gameId = `game-${Date.now()}-${crypto.randomUUID().slice(0, 4)}`;
  const now = new Date().toISOString();
  await ddb.send(
    new PutCommand({
      TableName: GAMES_TABLE,
      Item: {
        gameId,
        name,
        prize,
        status: "active",
        winner: null,
        createdAt: now,
        updatedAt: now,
      },
      ConditionExpression: "attribute_not_exists(gameId)",
    })
  );
  return response(201, { gameId, name, prize, status: "active", createdAt: now });
};

exports.updateGame = async (event) => {
  const { id } = event.pathParameters || {};
  const game = await getGameById(id);
  if (!game) return response(404, { message: "Jogo não encontrado" });

  const body = safeJson(event.body) || {};
  const name = body.name;
  const prize = body.prize;
  if (!name && !prize) {
    return response(400, { message: "Nada para atualizar" });
  }

  const now = new Date().toISOString();
  const expr = [];
  const names = {};
  const values = { ":u": now };
  if (name) {
    expr.push("#n = :n");
    names["#n"] = "name";
    values[":n"] = name;
  }
  if (prize) {
    expr.push("#p = :p");
    names["#p"] = "prize";
    values[":p"] = prize;
  }
  expr.push("updatedAt = :u");

  const updated = await ddb.send(
    new UpdateCommand({
      TableName: GAMES_TABLE,
      Key: { gameId: id },
      UpdateExpression: "SET " + expr.join(", "),
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
      ReturnValues: "ALL_NEW",
    })
  );
  const item = updated.Attributes || {};
  return response(200, {
    gameId: item.gameId,
    name: item.name,
    prize: item.prize,
    status: item.status,
    winner: item.winner,
    updatedAt: item.updatedAt,
    createdAt: item.createdAt,
  });
};

exports.recordDraw = async (event) => {
  const { id } = event.pathParameters || {};
  const game = await getGameById(id);
  if (!game) return response(404, { message: "Jogo não encontrado" });

  const body = safeJson(event.body);
  const number = Number(body?.number);
  if (!number || number < 1 || number > 75) {
    return response(400, { message: "Número inválido" });
  }

  const existing = await ddb.send(
    new QueryCommand({
      TableName: DRAWS_TABLE,
      KeyConditionExpression: "gameId = :g",
      FilterExpression: "#n = :n",
      ExpressionAttributeNames: { "#n": "number" },
      ExpressionAttributeValues: { ":g": id, ":n": number },
      Limit: 1,
    })
  );
  if (existing.Items && existing.Items.length > 0) {
    return response(409, { message: "Número duplicado" });
  }

  const count = (await countDraws(id)) + 1;
  const sortKey = `DRAW#${String(count).padStart(3, "0")}`;
  const now = new Date().toISOString();
  await ddb.send(
    new PutCommand({
      TableName: DRAWS_TABLE,
      Item: {
        gameId: id,
        sortKey,
        number,
        createdAt: now,
      },
    })
  );
  await touchGame(id);
  return response(200, { gameId: id, number, total: count });
};

exports.recordWinner = async (event) => {
  const { id } = event.pathParameters || {};
  const game = await getGameById(id);
  if (!game) return response(404, { message: "Jogo não encontrado" });

  const body = safeJson(event.body);
  const winner = body?.winner || "Desconhecido";
  const now = new Date().toISOString();
  await ddb.send(
    new UpdateCommand({
      TableName: GAMES_TABLE,
      Key: { gameId: id },
      UpdateExpression: "SET winner = :w, #s = :s, updatedAt = :u",
      ExpressionAttributeNames: { "#s": "status" },
      ExpressionAttributeValues: { ":w": winner, ":s": "finished", ":u": now },
    })
  );
  return response(200, { gameId: id, winner, status: "finished" });
};

exports.getGame = async (event) => {
  const { id } = event.pathParameters || {};
  const game = await getGameById(id);
  if (!game) return response(404, { message: "Jogo não encontrado" });

  const draws = await fetchDraws(id);
  return response(200, {
    gameId: id,
    status: game.status,
    winner: game.winner || null,
    createdAt: game.createdAt,
    name: game.name || "Jogo",
    prize: game.prize || "Prêmio",
    draws: draws.map((d) => d.number),
  });
};

exports.getDraws = async (event) => {
  const { id } = event.pathParameters || {};
  const game = await getGameById(id);
  if (!game) return response(404, { message: "Jogo não encontrado" });

  const sinceRaw = event.queryStringParameters?.since;
  let draws = await fetchDraws(id);
  if (sinceRaw) {
    const since = Number(sinceRaw);
    if (!isNaN(since) && since >= 0) {
      draws = draws.slice(since);
    }
  }
  return response(200, {
    gameId: id,
    since: sinceRaw ? Number(sinceRaw) : 0,
    draws: draws.map((d) => d.number),
  });
};

exports.listRecent = async () => {
  // Para simplicidade, um scan limitado. Trocar por GSI se necessário.
  const res = await ddb.send(
    new ScanCommand({
      TableName: GAMES_TABLE,
      Limit: 20,
    })
  );
  const items = (res.Items || [])
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((g) => ({
      gameId: g.gameId,
      status: g.status,
      createdAt: g.createdAt,
      name: g.name,
      prize: g.prize,
      winner: g.winner,
    }));
  return response(200, { items });
};

async function getGameById(gameId) {
  if (!gameId) return null;
  const res = await ddb.send(
    new GetCommand({
      TableName: GAMES_TABLE,
      Key: { gameId },
    })
  );
  return res.Item || null;
}

async function fetchDraws(gameId) {
  const res = await ddb.send(
    new QueryCommand({
      TableName: DRAWS_TABLE,
      KeyConditionExpression: "gameId = :g",
      ExpressionAttributeValues: { ":g": gameId },
    })
  );
  return res.Items || [];
}

async function countDraws(gameId) {
  const res = await ddb.send(
    new QueryCommand({
      TableName: DRAWS_TABLE,
      KeyConditionExpression: "gameId = :g",
      ExpressionAttributeValues: { ":g": gameId },
      Select: "COUNT",
    })
  );
  return res.Count || 0;
}

async function touchGame(gameId) {
  const now = new Date().toISOString();
  await ddb.send(
    new UpdateCommand({
      TableName: GAMES_TABLE,
      Key: { gameId },
      UpdateExpression: "SET updatedAt = :u",
      ExpressionAttributeValues: { ":u": now },
    })
  );
}

function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*", // TODO: restringir a domínios do CloudFront
    },
    body: JSON.stringify(body),
  };
}

function safeJson(payload) {
  try {
    return payload ? JSON.parse(payload) : null;
  } catch (err) {
    return null;
  }
}
