<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Multiplayer Guess Number Socket API

### Connection

- **Protocol:** Socket.IO (WebSocket transport preferred, fallback to polling).
- **URL:** `http://localhost:3000/multiplayer-guess-number`
- **Auth:** none yet (provide `userId` inside payloads).
- Create a Socket.IO request in Postman/Insomnia or connect via `socket.io-client`:
  ```ts
  const socket = io('http://localhost:3000/multiplayer-guess-number');
  socket.on('connect', () => console.log('connected', socket.id));
  ```

### Server Events

> Rooms are created via REST: `POST /multiplayer-guess-number/create-room`. All subsequent communication happens over the socket.

| Event       | Direction     | Payload                                           | Description                                   |
| ----------- | ------------- | ------------------------------------------------- | --------------------------------------------- |
| `joinRoom`  | client→server | `{ roomId, userId }`                              | Adds a player to a room.                      |
| `roomUpdated` | server→client | Updated `Room` object                           | Broadcast after join/leave-like changes.      |
| `startGame` | client→server | `{ roomId, userId }` (owner only)                 | Locks the room, generates the secret number.  |
| `gameStarted` | server→client | `{ roomId, state }` (`state` = `RoomGuessesPlay`) | Notifies players that guessing can begin.     |
| `guess`     | client→server | `{ roomId, userId, guess }`                       | Sends one guess (enforced turn order).        |
| `guessResult` | server→client | `{ roomId, userId, result, guess }`             | Broadcast after each guess (bot included).    |
| `roomError` | server→client | `{ message, type, context }`                      | Structured error for the client that failed.  |
| `exception` | server→client | `{ message, statusCode }`                         | Fallback Nest/WsException payload.            |

### Typical Flow (two human players + optional bot)

1. **Player A** creates a room via REST: `POST /multiplayer-guess-number/create-room` and receives the `roomId`.
2. **Player A** keeps a Socket.IO connection open and immediately emits `joinRoom`.
3. **Player B** connects and emits `joinRoom` with the same `roomId`.
4. The owner emits `startGame`.
5. Players alternately send `guess`. The server responds with:
   - `result: "greater"` — the secret number is higher.
   - `result: "less"` — the secret number is lower.
   - `result: "equal"` — winner detected, room marked `finished`.
6. If the room was created with `playWithBot=true`, the bot acts as an extra player. After each human guess the server calls `botStep`, and the resulting `guessResult` is also broadcast to everyone.

### Listening for Errors

Errors are not broadcast globally. Add listeners on each client to capture validation/logic failures:

```ts
socket.on('roomError', (error) => {
  console.error('Room error', error.message, error.context);
});

socket.on('exception', (error) => {
  console.error('Socket exception', error.message);
});
```

You commonly see:

- `Room is not started`
- `You are not in the room`
- `It is not your turn`

### Quick Postman Setup

1. New request → **Socket.IO**.
2. URL `http://localhost:3000/multiplayer-guess-number`.
3. Before working in Socket.IO, create a room via REST: `POST /multiplayer-guess-number/create-room` and save the returned `roomId`.
4. Connect, then emit:
   - `joinRoom` for each player (owner first).
   - `startGame`, `guess`, etc.
5. Enable **Listen** for `roomUpdated`, `gameStarted`, `guessResult`, `roomError`, and `exception` to observe server pushes.

With this checklist you can reproduce the full multiplayer loop locally and share the exact steps with teammates or stakeholders.

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
