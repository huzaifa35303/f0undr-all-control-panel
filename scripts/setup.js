import { randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'

const email = process.argv[2]?.trim()
if (!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]+$/i.test(email || '')) throw Error('Provide an owner email with npm run setup -- email@example.org')
const password = randomBytes(24).toString('base64url')
writeFileSync('.env.local','ADMIN_EMAIL='+email+'\nADMIN_PASSWORD='+password+'\n',{ flag:'wx',mode:0o600 })
console.log('Store this local owner password in your password manager:',password)
