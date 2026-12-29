import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import argon2 from 'argon2';

if (!process.stdin.isTTY || !process.stdout.isTTY) {
  throw new Error('Das Passwort muss interaktiv in einem Terminal eingegeben werden.');
}
let muted = false;
const output = new Writable({
  write(chunk, encoding, callback) {
    if (!muted) process.stdout.write(chunk, encoding);
    callback();
  },
});
const readline = createInterface({ input: process.stdin, output, terminal: true });
const askPassword = (prompt) => new Promise(resolve => {
  readline.question(prompt, value => {
    muted = false;
    process.stdout.write('\n');
    resolve(value);
  });
  muted = true;
});

try {
  const password = await askPassword('Neues Admin-Passwort: ');
  const confirmation = await askPassword('Passwort wiederholen: ');
  if (password.length < 12 || password.length > 1024 || password !== confirmation) {
    throw new Error('Passwörter müssen übereinstimmen und 12 bis 1024 Zeichen lang sein.');
  }
  console.log('ADMIN_PASSWORD_HASH=' + await argon2.hash(password, { type: argon2.argon2id }));
} finally {
  readline.close();
}
