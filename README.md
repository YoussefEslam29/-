# صُنّاع السعادة

Menu site for a home kitchen in Alexandria. It writes the order into WhatsApp.

    npm install
    npm run dev          # http://localhost:3000, on sample data
    npm test             # rules
    npm run test:e2e     # browser tests, needs Google Chrome
    npm run staff        # make a dashboard account, then sign in at /admin
    npm run backup       # save the menu to backups/, once a month

Settings go in `.env.local`; the names are in `.env.example`. Plans are in `Plans/`.
